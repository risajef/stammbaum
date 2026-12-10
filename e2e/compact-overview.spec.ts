import { expect, test } from '@playwright/test'

test('öffnet einen grossen Baum kompakt und zeigt bedienbare Personenkarten beim Hineinzoomen', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showOpenFilePicker', { value: undefined, configurable: true })
  })
  const persons = Array.from({ length: 1200 }, (_, index) => (
    `  - { id: p${index}, firstName: Person, lastName: 'Nr. ${index}' }`
  )).join('\n')
  await page.goto('/')
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Öffnen', exact: true }).click()
  await (await chooser).setFiles({
    name: 'large-tree.yaml',
    mimeType: 'application/yaml',
    buffer: Buffer.from(`schemaVersion: 1\npersons:\n${persons}\nrelationships: []\n`),
  })

  const compact = page.getByRole('img', { name: 'Kompakte Gesamtansicht' })
  await expect(compact).toBeVisible({ timeout: 8000 })
  await expect(page.locator('.person-node')).toHaveCount(0)
  await page.locator('.flow-surface').dblclick()
  await expect(compact).toHaveCount(0)
  const card = page.locator('.person-node:visible').filter({ hasText: 'Person' })
  await expect.poll(() => card.count()).toBeGreaterThan(0)
  await expect.poll(() => card.count()).toBeLessThan(200)
  const centerCard = page.locator('.person-node').filter({ visible: true })
  const selected = await centerCard.evaluateAll((elements) => {
    const surface = document.querySelector('.flow-surface')!.getBoundingClientRect()
    const centerX = surface.x + surface.width / 2
    const centerY = surface.y + surface.height / 2
    return elements.findIndex((element) => {
      const card = element.getBoundingClientRect()
      return card.left <= centerX && card.right >= centerX && card.top <= centerY && card.bottom >= centerY
    })
  })
  expect(selected).toBeGreaterThanOrEqual(0)
  await centerCard.nth(selected).click()
  await expect(page.getByRole('heading', { name: 'Person bearbeiten' })).toBeVisible({ timeout: 15000 })
  await page.getByRole('button', { name: 'Gesamten Baum zeigen' }).click()
  await expect(compact).toBeVisible()
  await expect(page.locator('.person-node')).toHaveCount(0)
})

test.describe('Darstellung eines grossen verbundenen Baums', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'showOpenFilePicker', { value: undefined, configurable: true })
    })
    const children = Array.from({ length: 40 }, (_, index) => (
      `  - { id: child-${index}, firstName: 'Kind ${index}', lastName: Beispiel, originPlace: Basel }`
    )).join('\n')
    const filler = Array.from({ length: 1000 }, (_, index) => (
      `  - { id: p${index}, firstName: Person, lastName: 'Nr. ${index}', originPlace: Zürich }`
    )).join('\n')
    const edges = Array.from({ length: 40 }, (_, index) => (
      `  - { id: edge-${index}, type: parent-child, fromId: parent, toId: child-${index}, status: explicit }`
    )).join('\n')
    await page.goto('/')
    const chooser = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Öffnen', exact: true }).click()
    await (await chooser).setFiles({
      name: 'large-connected-tree.yaml',
      mimeType: 'application/yaml',
      buffer: Buffer.from(
        `schemaVersion: 1\npersons:\n  - { id: parent, firstName: Vater, lastName: Beispiel, originPlace: Bern }\n${children}\n${filler}\nrelationships:\n${edges}\n`,
      ),
    })
    await expect(page.getByRole('img', { name: 'Kompakte Gesamtansicht' })).toBeVisible({ timeout: 15000 })
  })

  test('übernimmt die Ortsfärbung und zeichnet bei einer Farbänderung neu', async ({ page }) => {
    const canvas = page.getByRole('img', { name: 'Kompakte Gesamtansicht' })
    const currentImage = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL())
    const byGender = await currentImage()
    const colorMode = page.getByLabel('Färbe nach')
    await colorMode.selectOption({ label: 'Ortschaft' })
    await expect.poll(async () => (await currentImage()) !== byGender).toBe(true)
    await colorMode.selectOption({ label: 'Geschlecht' })
    await expect.poll(async () => (await currentImage()) === byGender).toBe(true)
  })

  test('hebt Kanten der gewählten Person auch mit einem Ende ausserhalb des Ausschnitts hervor', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: 'Personensuche' })
    const focus = async (name: string) => {
      await search.fill(name)
      await page.getByRole('button', { name: 'Nächster Treffer' }).click()
      await expect(page.locator('.person-node').filter({ hasText: name.replace(' Beispiel', '') })).not.toHaveCount(0)
    }

    await focus('Vater Beispiel')
    await expect.poll(() => page.locator('.person-node').filter({ hasText: 'Kind' }).count()).toBeLessThan(40)
    await expect(page.locator('.react-flow__edge')).toHaveCount(40)
    await expect.poll(() => page.locator('.react-flow__edge-path').evaluateAll((paths) =>
      paths.filter((path) => parseFloat(getComputedStyle(path).strokeWidth) > 3).length,
    )).toBe(40)

    const offscreen = await page.locator('.person-node').evaluateAll((elements) => {
      const rendered = new Set(elements.map((element) => element.closest('[data-id]')?.getAttribute('data-id')))
      return Array.from({ length: 40 }, (_, index) => index).find((index) => !rendered.has('child-' + index))
    })
    expect(offscreen).toBeDefined()
    await focus(`Kind ${offscreen} Beispiel`)
    await expect(page.locator('.person-node').filter({ hasText: 'Vater' })).toHaveCount(0)
    const selectedEdge = page.getByTestId('rf__edge-edge-' + offscreen).locator('path.react-flow__edge-path')
    const width = (selector: typeof selectedEdge) => selector.evaluate((path) => parseFloat(getComputedStyle(path).strokeWidth))
    await expect.poll(() => width(selectedEdge)).toBe(4)
    await expect.poll(() => page.locator('.react-flow__edge-path').evaluateAll((paths) =>
      paths.filter((path) => parseFloat(getComputedStyle(path).strokeWidth) > 3).length,
    )).toBe(1)

    await page.locator('.react-flow__pane').click({ position: { x: 12, y: 12 } })
    await expect.poll(() => width(selectedEdge)).toBe(2.2)

    await focus('Vater Beispiel')
    const canvas = page.getByRole('img', { name: 'Kompakte Gesamtansicht' })
    for (let step = 0; step < 5 && !await canvas.isVisible(); step++) {
      await page.getByRole('button', { name: 'Zoom Out' }).click()
    }
    await expect(canvas).toBeVisible()
    const hasHighlightedEdge = () => canvas.evaluate((element: HTMLCanvasElement) => {
      const pixels = element.getContext('2d')!.getImageData(0, 0, element.width, element.height).data
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] === 168 && pixels[i + 1] === 77 && pixels[i + 2] === 57 && pixels[i + 3] === 255) return true
      }
      return false
    })
    await expect.poll(hasHighlightedEdge).toBe(true)
  })
})
