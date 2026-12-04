import { expect, test, type Page } from '@playwright/test'

const persons = [
  { id: 'anna', firstName: 'Anna', originPlace: 'Siblingen', gender: 'woman' },
  { id: 'hans', firstName: 'Hans', originPlace: 'Siblingen', gender: 'man' },
  { id: 'mia', firstName: 'Mia', originPlace: 'Schaffhausen' },
].map((person) => ({
  lastName: 'Weber', birthYear: null, deathYear: null, gender: null, position: null, ...person,
}))

const relationships = [
  { id: 'marriage', fromId: 'anna', toId: 'hans', type: 'marriage' },
  { id: 'anna-mia', fromId: 'anna', toId: 'mia', type: 'parent-child' },
  { id: 'hans-mia', fromId: 'hans', toId: 'mia', type: 'parent-child' },
].map((relationship) => ({ ...relationship, status: 'explicit', sourceUrl: null }))

const statisticsButton = (page: Page) => page.getByRole('button', { name: 'Statistik', exact: true })

const openReport = async (page: Page) => {
  await expect(statisticsButton(page)).toBeEnabled()
  const [report] = await Promise.all([page.waitForEvent('popup'), statisticsButton(page).click()])
  await expect(report.getByRole('heading', { name: 'Familienstatistik', exact: true })).toBeVisible()
  return report
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showOpenFilePicker', { configurable: true, value: undefined })
  })
  await page.goto('/')
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Öffnen' }).click(),
  ])
  await chooser.setFiles({
    name: 'familie.yaml',
    mimeType: 'application/yaml',
    buffer: Buffer.from(JSON.stringify({ schemaVersion: 1, persons, relationships })),
  })
  await expect(page.locator('.person-node')).toHaveCount(3)
})

test('öffnet die Statistik für die Filteransicht und übernimmt beim nächsten Aufruf ungespeicherte Änderungen', async ({ page }) => {
  const place = page.getByRole('combobox', { name: 'Ortschaft' })
  await place.selectOption('Siblingen')
  await expect(page.locator('.person-node')).toHaveCount(2)

  const filteredReport = await openReport(page)
  await expect(filteredReport.getByText('Personen in der Ansicht').locator('..')).toHaveText('2Personen in der Ansicht')
  await expect(filteredReport.getByText('Mia', { exact: true })).toHaveCount(0)
  await expect(filteredReport.getByText(/Durchschnitt 0 Kinder · Median 0 Kinder/)).toBeVisible()
  await expect(filteredReport.getByRole('heading', { level: 2 })).toHaveCount(11)
  await expect(page.getByText('Geöffnet: familie.yaml')).toBeVisible()
  await filteredReport.close()

  await place.selectOption('')
  await page.locator('.person-node').filter({ hasText: 'Mia Weber' }).click()
  await page.getByLabel('Vorname').fill('Maria')
  await page.getByRole('button', { name: 'Person speichern' }).click()
  await expect(page.getByText('Ungespeichert')).toBeVisible()

  const fullReport = await openReport(page)
  await expect(fullReport.getByText('Personen in der Ansicht').locator('..')).toHaveText('3Personen in der Ansicht')
  await expect(fullReport.getByText('Maria', { exact: true })).toBeVisible()
  await expect(fullReport.getByText(/Durchschnitt 1 Kind · Median 1 Kind/)).toBeVisible()
  await expect(page.getByText('Ungespeichert')).toBeVisible()
})

test('deaktiviert die Statistik für eine leere Ansicht', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Ortschaft' }).selectOption('Schaffhausen')
  await page.getByRole('checkbox', { name: 'Leafs ausblenden' }).check()
  await expect(page.getByText('Keine Treffer in der Ansicht')).toBeVisible()
  await expect(statisticsButton(page)).toBeDisabled()
})

test('meldet einen blockierten Statistik-Tab und erhält den Arbeitsstand', async ({ page }) => {
  const place = page.getByRole('combobox', { name: 'Ortschaft' })
  await place.selectOption('Siblingen')
  await page.locator('.person-node').filter({ hasText: 'Anna Weber' }).click()
  await expect(page.getByLabel('Vorname')).toHaveValue('Anna')
  await page.evaluate(() => { window.open = () => null })

  await expect(statisticsButton(page)).toBeEnabled()
  await statisticsButton(page).click()
  await expect(page.getByRole('alert')).toContainText('Die Statistik konnte nicht geöffnet werden')
  await expect(place).toHaveValue('Siblingen')
  await expect(page.getByLabel('Vorname')).toHaveValue('Anna')
  await expect(page.getByText('Geöffnet: familie.yaml')).toBeVisible()
})
