import { expect, test } from '@playwright/test'

test('marks all paths of a repeated ancestor and keeps the width of older branches with gaps', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showOpenFilePicker', { configurable: true, value: undefined })
  })
  const persons = [
    { id: 'child', firstName: 'Kind', gender: null },
    { id: 'father', firstName: 'Vater', gender: 'man' },
    { id: 'mother', firstName: 'Mutter', gender: 'woman' },
    { id: 'grandmother', firstName: 'Grossmutter', gender: 'woman' },
    { id: 'older', firstName: 'Urgrossvater', gender: 'man' },
  ].map((person) => ({
    ...person, lastName: 'Test', birthYear: null, deathYear: null, position: null,
  }))
  const relationships = [
    ['father', 'child'], ['mother', 'child'],
    ['grandmother', 'father'], ['grandmother', 'mother'], ['older', 'grandmother'],
  ].map(([fromId, toId]) => ({
    id: `${fromId}-${toId}`, type: 'parent-child', fromId, toId, status: 'explicit', sourceUrl: null,
  }))

  await page.goto('/')
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Öffnen' }).click(),
  ])
  await chooser.setFiles({
    name: 'vorfahren.yaml',
    mimeType: 'application/yaml',
    buffer: Buffer.from(JSON.stringify({ schemaVersion: 1, persons, relationships })),
  })
  await page.locator('.person-node').filter({ hasText: 'Kind Test' }).click()
  await page.getByRole('button', { name: 'Direkte Vorfahren', exact: true }).click()

  const root = page.getByText('«Kind Test»')
  const grandmother = page.getByRole('button', { name: 'Grossmutter Test (mehrfach im Stammbaum)' })
  await expect(grandmother).toHaveCount(2)
  await grandmother.first().click()
  await expect(root).toHaveClass(/ancestor-completeness-anchor--lineage/)
  const bothOccurrences = await grandmother.evaluateAll((slots) => slots.map((slot) => ({
    background: getComputedStyle(slot).backgroundColor,
    accent: getComputedStyle(slot, '::after').backgroundColor,
    selection: getComputedStyle(slot).boxShadow,
  })))
  for (const slot of bothOccurrences) {
    expect(slot.background).not.toBe(slot.accent)
    expect(slot.accent).toBe('rgb(253, 230, 138)')
    expect(slot.selection).toContain('rgb(23, 32, 51)')
  }

  const tracks = page.getByRole('group', { name: 'Belegte und freie Vorfahrenplätze' })
  const olderTrack = tracks.nth(2)
  const proportions = await olderTrack.evaluate((track) => {
    const trackWidth = track.getBoundingClientRect().width
    return {
      bands: [...track.querySelectorAll('.ancestor-completeness-band')].map((band) =>
        band.getBoundingClientRect().width / trackWidth,
      ),
      occupied: [...track.querySelectorAll('button')].map((slot) =>
        slot.getBoundingClientRect().width / trackWidth,
      ),
    }
  })
  expect(proportions.bands).toHaveLength(2)
  expect(proportions.occupied).toHaveLength(2)
  proportions.bands.forEach((width) => expect(width).toBeCloseTo(0.25, 2))
  proportions.occupied.forEach((width) => expect(width).toBeCloseTo(0.125, 2))
})
