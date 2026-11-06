import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('loads built assets and round trips a tree under the publication subpath', async ({ page }) => {
  const assets: Array<{ path: string; status: number }> = []
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    if (/\.(js|css)$/.test(path)) assets.push({ path, status: response.status() })
  })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showSaveFilePicker', { value: undefined })
    Object.defineProperty(window, 'showOpenFilePicker', { value: undefined })
  })
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Stammbaum', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Person anlegen' }).click()
  await page.getByLabel('Vorname', { exact: true }).fill('Production')
  await page.getByLabel('Nachname', { exact: true }).fill('Roundtrip')
  await page.getByRole('button', { name: 'Person speichern' }).click()
  await expect(page.locator('.person-node')).toContainText('Production')

  const downloadEvent = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Speichern', exact: true }).click()
  const download = await downloadEvent
  const file = await download.path()
  expect(file).not.toBeNull()
  expect(await readFile(file!, 'utf8')).toContain('firstName: Production')

  await page.reload()
  const chooserEvent = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Öffnen', exact: true }).click()
  await (await chooserEvent).setFiles(file!)
  await expect(page.locator('.person-node')).toContainText('Production')
  expect(assets.some(({ path }) => path.endsWith('.js'))).toBe(true)
  expect(assets.some(({ path }) => path.endsWith('.css'))).toBe(true)
  expect(assets.filter(({ path, status }) =>
    (status !== 304 && (status < 200 || status >= 300)) || !path.startsWith('/assets/apps/stammbaum/'),
  )).toEqual([])
})
