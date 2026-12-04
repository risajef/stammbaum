import { expect, test, type Page } from '@playwright/test'

import { generationBranches } from '../tests/fixtures/generation-branches'

const children = Array.from({ length: 80 }, (_, index) => ({
  id: `child-${index}`,
  firstName: `Kind ${index}`,
  gender: index === 40 ? 'man' : null,
  originPlace: index === 0 ? 'Siblingen' : 'Schaffhausen',
}))

const persons = [
  { id: 'anna', firstName: 'Anna', gender: 'woman', originPlace: 'Siblingen' },
  { id: 'hans', firstName: 'Hans', gender: 'man', originPlace: 'Siblingen' },
  { id: 'partner', firstName: 'Partnerin', gender: 'woman', originPlace: 'Schaffhausen' },
  ...children,
].map((person) => ({
  ...person, lastName: 'Weber', birthYear: null, deathYear: null, position: null,
}))

const relationships = [
  { id: 'marriage', type: 'marriage', fromId: 'anna', toId: 'hans' },
  { id: 'dense-marriage', type: 'marriage', fromId: 'partner', toId: 'child-40' },
  ...children.flatMap((child) => ['anna', 'hans'].map((parent) => ({
    id: `${parent}-${child.id}`, type: 'parent-child', fromId: parent, toId: child.id,
  }))),
].map((relationship) => ({ ...relationship, status: 'explicit', sourceUrl: null }))

const person = (page: Page, name: string) =>
  page.locator('.person-node').filter({ has: page.getByText(name, { exact: true }) })

const openGenerationView = async (page: Page) => {
  await page.getByRole('button', { name: 'Generationen', exact: true }).click({ timeout: 5000 })
  await expect(page.getByRole('button', { name: 'Generationen', exact: true })).toHaveAttribute('aria-pressed', 'true')
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showOpenFilePicker', { configurable: true, value: undefined })
  })
  await page.goto('/')
})

const openTreeFile = async (page: Page, contents: string) => {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Öffnen' }).click(),
  ])
  await chooser.setFiles({
    name: 'generationen.yaml',
    mimeType: 'application/yaml',
    buffer: Buffer.from(contents),
  })
  await expect(page.getByText('Geöffnet: generationen.yaml')).toBeVisible()
}

const openDenseTree = (page: Page) => openTreeFile(page, JSON.stringify({ schemaVersion: 1, persons, relationships }))

test('ordnet dichte und dünne Generationen auf einer fensterbreiten Arbeitsfläche an', async ({ page }) => {
  await openDenseTree(page)
  await openGenerationView(page)
  await expect(page.getByRole('complementary', { name: 'Detailinspektor' })).toHaveCount(0)
  const canvas = page.locator('.flow-surface')
  await expect(canvas).toBeVisible()
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBe(1280)

  const parent = await person(page, 'Anna Weber').boundingBox()
  const child = await person(page, 'Kind 0 Weber').boundingBox()
  const last = await person(page, 'Kind 79 Weber').boundingBox()
  if (!parent || !child || !last) throw new Error('Generationsknoten fehlen.')
  expect(parent.width).toBeGreaterThan(child.width * 4)
  expect(child.y).toBeGreaterThan(parent.y)
  expect((child.y - parent.y - parent.height) / child.height).toBeCloseTo(0.5, 2)
  expect(child.y).toBeCloseTo(last.y)
  const left = Math.min(child.x, last.x)
  const right = Math.max(child.x + child.width, last.x + last.width)
  expect(left).toBeGreaterThanOrEqual(0)
  expect(right).toBeLessThanOrEqual(1280)
  expect(right - left).toBeGreaterThan(1200)

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBe(390)
  await expect.poll(async () => (await person(page, 'Kind 0 Weber').boundingBox())?.width).toBeLessThan(6)
})

test('zeigt gefilterte Personen einmal und zeichnet ihre Ehe- und Eltern-Kind-Beziehungen', async ({ page }) => {
  await openDenseTree(page)
  await openGenerationView(page)
  const place = page.getByRole('combobox', { name: 'Ortschaft' })
  await place.selectOption('Siblingen')
  await expect(page.locator('.person-node')).toHaveCount(3)
  await expect(person(page, 'Kind 0 Weber')).toHaveCount(1)
  await expect(page.locator('.relationship-edge--marriage')).toHaveCount(1)
  await expect(page.locator('.relationship-edge--parent-child')).toHaveCount(2)

  await place.selectOption('Schaffhausen')
  await page.getByRole('checkbox', { name: 'Leafs ausblenden' }).check()
  await expect(page.getByText('Keine Treffer in der Ansicht')).toBeVisible()
  await expect(page.locator('.person-node, .relationship-edge')).toHaveCount(0)
})

test('lässt Personen auswählen und schützt ihre Position beim Ziehen', async ({ page }) => {
  await openDenseTree(page)
  await openGenerationView(page)
  await expect(page.getByRole('button', { name: 'Person anlegen' })).toBeDisabled()
  const anna = person(page, 'Anna Weber')
  await anna.click()
  await expect(anna).toHaveClass(/person-node--selected/)

  const before = await anna.boundingBox()
  if (!before) throw new Error('Der ausgewählte Knoten fehlt.')
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2)
  await page.mouse.down()
  await page.mouse.move(before.x + before.width / 2 + 60, before.y + before.height / 2 + 30, { steps: 8 })
  await page.mouse.up()
  expect(await anna.boundingBox()).toEqual(before)
  await expect(page.getByText('Geöffnet: generationen.yaml')).toBeVisible()
})

test('zoomt am Mauszeiger bis zur lesbaren Karte und setzt auf Fensterbreite zurück', async ({ page }) => {
  await openDenseTree(page)
  await openGenerationView(page)
  const child = person(page, 'Kind 40 Weber')
  const neighbor = person(page, 'Kind 41 Weber')
  const before = await child.boundingBox()
  const neighborBefore = await neighbor.boundingBox()
  if (!before || !neighborBefore) throw new Error('Die dichte Generationszeile fehlt.')
  const x = Math.round(before.x + before.width / 2)
  const y = Math.round(before.y + before.height / 2)

  await page.mouse.move(x, y)
  for (let step = 0; step < 7; step += 1) {
    await page.mouse.wheel(0, -300)
  }
  await expect.poll(async () => (await child.boundingBox())?.width).toBeGreaterThan(148)

  const zoomed = await child.boundingBox()
  const neighborZoomed = await neighbor.boundingBox()
  if (!zoomed || !neighborZoomed) throw new Error('Die vergrösserte Generationszeile fehlt.')
  const zoom = zoomed.width / before.width
  const anchoredX = x + (before.x + before.width / 2 - x) * zoom
  const anchoredY = y + (before.y + before.height / 2 - y) * zoom
  expect(Math.abs(zoomed.x + zoomed.width / 2 - anchoredX)).toBeLessThan(2)
  expect(Math.abs(zoomed.y + zoomed.height / 2 - anchoredY)).toBeLessThan(2)
  expect((neighborZoomed.x - zoomed.x) / zoomed.width)
    .toBeCloseTo((neighborBefore.x - before.x) / before.width, 2)

  const canvas = await page.locator('.flow-surface').boundingBox()
  if (!canvas) throw new Error('Die Arbeitsfläche fehlt.')
  const panX = Math.round(canvas.x + canvas.width / 2)
  const panY = Math.round(canvas.y + canvas.height * 0.8)
  await page.mouse.move(panX, panY)
  await page.mouse.down()
  await page.mouse.move(panX + 80, panY, { steps: 8 })
  await page.mouse.up()
  await expect.poll(async () => (await child.boundingBox())?.x).toBeCloseTo(zoomed.x + 80, 1)

  await page.getByRole('button', { name: 'Ganze Breite' }).click()
  await expect.poll(async () => (await child.boundingBox())?.width).toBeCloseTo(before.width, 1)
  await expect.poll(async () => (await child.boundingBox())?.x).toBeCloseTo(before.x, 1)
})

test('fokussiert einen Suchtreffer aus einer dichten Generation in lesbarer Grösse', async ({ page }) => {
  await openDenseTree(page)
  await openGenerationView(page)
  const child = person(page, 'Kind 40 Weber')
  await page.getByRole('searchbox', { name: 'Personensuche' }).fill('Kind 40')
  await page.getByRole('button', { name: 'Nächster Treffer' }).click()

  await expect(child).toHaveClass(/person-node--selected/)
  await expect.poll(async () => (await child.boundingBox())?.width).toBeGreaterThan(147)
  const canvas = await page.locator('.flow-surface').boundingBox()
  const focused = await child.boundingBox()
  if (!canvas || !focused) throw new Error('Der Suchtreffer fehlt.')
  expect(Math.abs(focused.x + focused.width / 2 - (canvas.x + canvas.width / 2))).toBeLessThan(2)
  expect(Math.abs(focused.y + focused.height / 2 - (canvas.y + canvas.height / 2))).toBeLessThan(2)
})

test('hält Kanten, Pfeile, Ehesymbole und Rahmen beim tiefen Zoom proportional', async ({ page }) => {
  await openDenseTree(page)
  await openGenerationView(page)
  const child = person(page, 'Kind 40 Weber')
  const childBefore = await child.boundingBox()
  if (!childBefore) throw new Error('Die dichte Generationszeile fehlt.')
  await page.mouse.move(childBefore.x + childBefore.width / 2, childBefore.y + childBefore.height / 2)
  for (let step = 0; step < 7; step += 1) await page.mouse.wheel(0, -300)
  await expect.poll(async () => (await child.boundingBox())?.width).toBeGreaterThan(148)

  const measurements = await child.evaluate((card) => {
    const edge = (id: string) => document.querySelector(`[data-testid="rf__edge-${id}"]`)!
    const path = edge('anna-child-40').querySelector<SVGPathElement>('.react-flow__edge-path')!
    const matrix = path.getScreenCTM()!
    const stroke = Number.parseFloat(getComputedStyle(path).strokeWidth)
    const markerId = path.getAttribute('marker-end')!.match(/#([^'")]+)/)![1]
    const marker = document.getElementById(markerId)!
    const markerWidth = Number(marker.getAttribute('markerWidth'))
    const arrowSize = markerWidth * (marker.getAttribute('markerUnits') === 'strokeWidth' ? stroke : 1)
    const tip = path.getPointAtLength(path.getTotalLength()).matrixTransform(matrix)
    const label = edge('dense-marriage').querySelector<SVGGraphicsElement>('.react-flow__edge-textbg')!
    const { width, top } = card.getBoundingClientRect()
    return {
      strokeRatio: stroke * matrix.a / width,
      arrowRatio: arrowSize * matrix.a / width,
      tipDistance: Math.abs(tip.y - top),
      labelRatio: label.getBoundingClientRect().width / width,
      labelFrameRatio: Number.parseFloat(getComputedStyle(label).strokeWidth) * label.getScreenCTM()!.a / width,
      cardFrameRatio: Number.parseFloat(getComputedStyle(card).borderTopWidth) / (card as HTMLElement).offsetWidth,
    }
  })
  expect(measurements.strokeRatio).toBeLessThan(0.025)
  expect(measurements.arrowRatio).toBeLessThan(0.23)
  expect(measurements.tipDistance).toBeLessThan(2)
  expect(measurements.labelRatio).toBeLessThan(0.2)
  expect(measurements.labelFrameRatio).toBeLessThan(0.013)
  expect(measurements.cardFrameRatio).toBeCloseTo(3 / 148, 3)
})

test('zeichnet die Elternkurven von drei unabhängigen Zweigen kreuzungsfrei', async ({ page }) => {
  await openTreeFile(page, JSON.stringify(generationBranches))
  await openGenerationView(page)
  const links = generationBranches.relationships.filter(({ type, toId }) => type === 'parent-child' && toId.length === 1)
  for (const { id } of links) {
    await expect(page.getByTestId(`rf__edge-${id}`).locator('.react-flow__edge-path')).toBeAttached()
  }

  const drawing = await page.locator('.generation-tree-view').evaluate((container, links) => {
    const paths = links.map(({ id, toId }) => {
      const path = container.querySelector<SVGPathElement>(`[data-testid="rf__edge-${id}"] .react-flow__edge-path`)!
      const length = path.getTotalLength()
      return { toId, path, length, start: path.getPointAtLength(0), end: path.getPointAtLength(length) }
    }).sort((first, second) => first.start.x - second.start.x)

    // Compare the drawn curves at the same vertical position, allowing shared child endpoints.
    const xAt = ({ path, length, start, end }: typeof paths[number], fraction: number) => {
      const y = start.y + (end.y - start.y) * fraction
      let lower = 0
      let upper = length
      for (let step = 0; step < 18; step += 1) {
        const middle = (lower + upper) / 2
        if (path.getPointAtLength(middle).y < y) lower = middle
        else upper = middle
      }
      return path.getPointAtLength((lower + upper) / 2).x
    }

    let reversedSamples = 0
    for (let step = 1; step < 20; step += 1) {
      const xs = paths.map((path) => xAt(path, step / 20))
      for (let index = 1; index < xs.length; index += 1) {
        if (xs[index] < xs[index - 1] - 0.01) reversedSamples += 1
      }
    }
    return { reversedSamples, childrenFromLeft: paths.map(({ toId }) => toId) }
  }, links)
  expect(drawing).toEqual({ reversedSamples: 0, childrenFromLeft: ['a', 'a', 'b', 'b', 'c', 'c'] })
})

test('hält den Zeilenabstand beim Zoom auf der halben Höhe der kleineren Karte', async ({ page }) => {
  await openTreeFile(page, JSON.stringify(generationBranches))
  await openGenerationView(page)
  const upper = page.getByTestId('rf__node-amm').locator('.person-node')
  const lower = page.getByTestId('rf__node-am').locator('.person-node')
  const measure = async () => {
    const [first, second] = await Promise.all([upper.boundingBox(), lower.boundingBox()])
    if (!first || !second) throw new Error('Generationskarten fehlen.')
    return { first, second, gap: second.y - (first.y + first.height) }
  }

  const overview = await measure()
  expect(overview.first.height).toBeLessThan(overview.second.height)
  expect(overview.gap / overview.first.height).toBeCloseTo(0.5, 2)

  await page.mouse.move(overview.first.x + overview.first.width / 2, overview.first.y + overview.first.height / 2)
  for (let step = 0; step < 4; step += 1) await page.mouse.wheel(0, -300)
  await expect.poll(async () => (await measure()).first.height).toBeGreaterThan(overview.first.height * 2)
  const zoomed = await measure()
  expect(zoomed.gap / zoomed.first.height).toBeCloseTo(0.5, 2)
})
