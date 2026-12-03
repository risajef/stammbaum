import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createBrowserFilePort } from './file-port'
import type { BrowserFileEnvironment } from './file-port'

const urlApi = {
  createObjectURL: vi.fn(() => 'blob:stammbaum'),
  revokeObjectURL: vi.fn(),
}

const environment = (): BrowserFileEnvironment => ({
  document,
  urlApi,
})

const selectFile = (contents: string, name: string) => {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  Object.defineProperty(input, 'files', { value: [new File([contents], name)] })
  input.dispatchEvent(new Event('change'))
}

describe('browser file port', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('opens and saves through the direct file picker APIs', async () => {
    const fileHandle = {
      name: 'family.yaml',
      getFile: vi.fn().mockResolvedValue(new File(['tree'], 'family.yaml')),
    }
    const writable = {
      write: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
    }
    const directEnvironment = {
      ...environment(),
      showOpenFilePicker: vi.fn().mockResolvedValue([fileHandle]),
      showSaveFilePicker: vi.fn().mockResolvedValue({
        ...fileHandle,
        createWritable: vi.fn().mockResolvedValue(writable),
      }),
    } as unknown as BrowserFileEnvironment

    const port = createBrowserFilePort(directEnvironment)

    const opened = await port.open()
    expect(opened).toMatchObject({ name: 'family.yaml', contents: 'tree' })
    expect(opened.source).toMatchObject({ name: 'family.yaml', handle: fileHandle })
    const savedSource = await port.save('serialized-tree', 'family.yaml')
    expect(savedSource).toMatchObject({ name: 'family.yaml', handle: expect.anything() })

    expect(directEnvironment.showSaveFilePicker).toHaveBeenCalledWith({
      suggestedName: 'family.yaml',
    })
    expect(writable.write).toHaveBeenCalledWith('serialized-tree')
    expect(writable.close).toHaveBeenCalledOnce()
  })

  it('refreshes the retained native handle without opening the picker again', async () => {
    let contents = 'before refresh'
    const handle = {
      getFile: vi.fn(async () => new File([contents], 'family.yaml')),
    }
    const showOpenFilePicker = vi.fn().mockResolvedValue([handle])
    const port = createBrowserFilePort({
      ...environment(),
      showOpenFilePicker,
    } as unknown as BrowserFileEnvironment)

    const opened = await port.open()
    contents = 'after refresh'

    await expect(port.refresh(opened.source)).resolves.toMatchObject({
      name: 'family.yaml',
      contents: 'after refresh',
    })
    expect(showOpenFilePicker).toHaveBeenCalledOnce()
    expect(handle.getFile).toHaveBeenCalledTimes(2)
  })

  it('refreshes upload-based files by asking for the same filename again', async () => {
    const port = createBrowserFilePort(environment())
    const initialOpen = port.open()
    selectFile('before refresh', 'family.yaml')
    const opened = await initialOpen

    const refresh = port.refresh(opened.source)
    selectFile('after refresh', 'family.yaml')

    await expect(refresh).resolves.toMatchObject({
      name: 'family.yaml',
      contents: 'after refresh',
    })
  })

  it('rejects a different filename in the upload refresh picker', async () => {
    const port = createBrowserFilePort(environment())
    const initialOpen = port.open()
    selectFile('current contents', 'family.yaml')
    const opened = await initialOpen

    const refresh = port.refresh(opened.source)
    selectFile('other contents', 'other.yaml')

    await expect(refresh).rejects.toThrow(/family\.yaml/)
  })

  it('calls the native save picker with the browser window as receiver', async () => {
    const writable = {
      write: vi.fn().mockResolvedValue(undefined),
      close: vi.fn().mockResolvedValue(undefined),
    }
    const showSaveFilePicker = vi.fn(function (this: Window) {
      if (this !== window) {
        throw new TypeError("Failed to execute 'showSaveFilePicker' on 'Window': Illegal invocation")
      }

      return Promise.resolve({
        createWritable: vi.fn().mockResolvedValue(writable),
      })
    })
    Object.defineProperty(window, 'showSaveFilePicker', {
      configurable: true,
      value: showSaveFilePicker,
    })

    const port = createBrowserFilePort()

    await port.save('serialized-tree', 'family.yaml')

    expect(showSaveFilePicker).toHaveBeenCalledOnce()
    expect(writable.write).toHaveBeenCalledWith('serialized-tree')
    expect(writable.close).toHaveBeenCalledOnce()
    delete (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker
  })

  it('opens through upload and saves through download when picker APIs are unavailable', async () => {
    const port = createBrowserFilePort(environment())
    const openPromise = port.open()
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    const file = new File(['fallback-tree'], 'fallback.yaml')
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))

    await expect(openPromise).resolves.toMatchObject({
      name: 'fallback.yaml',
      contents: 'fallback-tree',
      source: { name: 'fallback.yaml' },
    })

    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    await expect(port.save('fallback-content', 'fallback.yaml')).resolves.toEqual({
      name: 'fallback.yaml',
    })

    expect(urlApi.createObjectURL).toHaveBeenCalledOnce()
    expect(click).toHaveBeenCalledOnce()
    expect(urlApi.revokeObjectURL).toHaveBeenCalledWith('blob:stammbaum')
  })

})
