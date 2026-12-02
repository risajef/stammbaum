import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { parse } from 'yaml'
import { parsePartialDate } from '../src/domain/life-date.ts'

const usage = [
  'Verwendung: node scripts/generate-family-statistics.mjs <stammbaum.yaml>',
  '  [--output familien-statistik.html] [--as-of YYYY-MM-DD]',
].join('\n')

const asRecord = (value) => (
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value
    : null
)

const datePartsOf = (value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return {
      year: value.getUTCFullYear(),
      month: value.getUTCMonth() + 1,
      day: value.getUTCDate(),
    }
  }

  if (value === null || value === undefined) return null

  if (typeof value !== 'string' && typeof value !== 'number') return null
  return parsePartialDate(value)
}

const dateIsApproximate = (parts) => parts.month === null || parts.day === null

const dateFraction = (parts) => (
  parts.year + ((parts.month ?? 1) - 1) / 12 + ((parts.day ?? 1) - 1) / 365
)

const roundedToOneDecimal = (value) => Math.round(value * 10) / 10

const ageInYears = (birthValue, endValue) => {
  const birth = datePartsOf(birthValue)
  const end = datePartsOf(endValue)
  if (!birth || !end) return null

  let age = end.year - birth.year
  if (
    birth.month !== null &&
    end.month !== null &&
    (end.month < birth.month ||
      (end.month === birth.month && birth.day !== null && end.day !== null && end.day < birth.day))
  ) {
    age -= 1
  }

  return age >= 0 ? age : null
}

const yearsBetween = (firstValue, secondValue) => {
  const first = datePartsOf(firstValue)
  const second = datePartsOf(secondValue)
  if (!first || !second) return null

  const years = dateFraction(second) - dateFraction(first)
  return years >= 0 ? roundedToOneDecimal(years) : null
}

const isoDateToday = () => new Date().toISOString().slice(0, 10)

const validDocument = (document) => {
  if (!asRecord(document) || !Array.isArray(document.persons) || !Array.isArray(document.relationships)) {
    throw new Error('Die YAML-Datei muss persons und relationships als Listen enthalten.')
  }
  return document
}

const childrenByParentFor = (document, personsById) => {
  const childrenByParent = new Map(
    document.persons.map((person) => [person.id, new Set()]),
  )

  for (const relationship of document.relationships) {
    if (
      relationship?.type !== 'parent-child' ||
      !personsById.has(relationship.fromId) ||
      !personsById.has(relationship.toId)
    ) continue

    childrenByParent.get(relationship.fromId).add(relationship.toId)
  }

  return childrenByParent
}

const commonChildrenCount = (firstId, secondId, childrenByParent) => {
  const firstChildren = childrenByParent.get(firstId) ?? new Set()
  const secondChildren = childrenByParent.get(secondId) ?? new Set()
  let count = 0

  for (const childId of firstChildren) {
    if (secondChildren.has(childId)) count += 1
  }

  return count
}

const personAgesFor = (document) => {
  const observations = []

  for (const person of document.persons) {
    const birth = datePartsOf(person.birthYear)
    const death = datePartsOf(person.deathYear)
    if (!birth || !death) continue

    const age = ageInYears(person.birthYear, person.deathYear)
    if (age === null) continue

    observations.push({
      personId: person.id,
      age,
      approximate: dateIsApproximate(birth) || dateIsApproximate(death),
      endpoint: 'death',
    })
  }

  return observations
}

const marriageAgesFor = (document, personsById, childrenByParent) => {
  const observations = []

  for (const relationship of document.relationships) {
    if (relationship?.type !== 'marriage') continue

    const firstPerson = personsById.get(relationship.fromId)
    const secondPerson = personsById.get(relationship.toId)
    const start = datePartsOf(relationship.startDate)
    if (!firstPerson || !secondPerson || !start) continue

    const children = commonChildrenCount(
      firstPerson.id,
      secondPerson.id,
      childrenByParent,
    )

    for (const person of [firstPerson, secondPerson]) {
      const birth = datePartsOf(person.birthYear)
      const age = ageInYears(person.birthYear, relationship.startDate)
      if (!birth || age === null) continue

      observations.push({
        marriageId: relationship.id,
        personId: person.id,
        age,
        children,
        approximate: dateIsApproximate(birth) || dateIsApproximate(start),
      })
    }
  }

  return observations
}

const marriageChildCountsFor = (document, personsById, childrenByParent) => (
  document.relationships
    .filter((relationship) =>
      relationship?.type === 'marriage' &&
      personsById.has(relationship.fromId) &&
      personsById.has(relationship.toId))
    .map((relationship) => commonChildrenCount(
      relationship.fromId,
      relationship.toId,
      childrenByParent,
    ))
)

const remarriageGapsFor = (document, personsById) => {
  const marriagesByPerson = new Map(
    document.persons.map((person) => [person.id, []]),
  )

  for (const relationship of document.relationships) {
    if (relationship?.type !== 'marriage' || !datePartsOf(relationship.startDate)) continue

    for (const personId of [relationship.fromId, relationship.toId]) {
      if (!personsById.has(personId)) continue
      marriagesByPerson.get(personId).push({
        marriageId: relationship.id,
        partnerId: personId === relationship.fromId ? relationship.toId : relationship.fromId,
        startDate: relationship.startDate,
        approximate: dateIsApproximate(datePartsOf(relationship.startDate)),
      })
    }
  }

  const observations = []
  for (const [personId, marriages] of marriagesByPerson) {
    marriages.sort((first, second) => dateFraction(datePartsOf(first.startDate)) - dateFraction(datePartsOf(second.startDate)))

    for (let index = 1; index < marriages.length; index += 1) {
      const previous = marriages[index - 1]
      const current = marriages[index]
      const previousPartner = personsById.get(previous.partnerId)
      const previousPartnerDeathDate = previousPartner?.deathYear
      const previousPartnerDeath = datePartsOf(previousPartnerDeathDate)
      if (!previousPartnerDeath) continue

      const years = yearsBetween(previousPartnerDeathDate, current.startDate)
      if (years === null) continue

      observations.push({
        personId,
        previousMarriageId: previous.marriageId,
        previousPartnerId: previous.partnerId,
        nextMarriageId: current.marriageId,
        years,
        wholeYears: ageInYears(previousPartnerDeathDate, current.startDate),
        approximate: previous.approximate || current.approximate || dateIsApproximate(previousPartnerDeath),
      })
    }
  }

  return observations
}

const marriageOutcomesFor = (document, personsById) => {
  const countsByPerson = new Map(document.persons.map(({ id }) => [id, 0]))
  const startsByPerson = new Map(document.persons.map(({ id }) => [id, []]))
  const marriages = document.relationships.filter((entry) => entry?.type === 'marriage')
  const dissolutionCounts = { divorce: 0, death: 0, unknown: 0 }
  const marriageDurations = []

  for (const marriage of marriages) {
    const start = datePartsOf(marriage.startDate)
    for (const id of new Set([marriage.fromId, marriage.toId])) {
      if (!personsById.has(id)) continue
      countsByPerson.set(id, countsByPerson.get(id) + 1)
      if (start) startsByPerson.get(id).push(dateFraction(start))
    }
  }

  for (const marriage of marriages) {
    if (/\b(scheidung|geschieden|divorce|divorced)\b/iu.test(marriage.comment ?? '')) {
      dissolutionCounts.divorce += 1
      continue
    }

    const start = datePartsOf(marriage.startDate)
    const ids = [marriage.fromId, marriage.toId]
    const deaths = ids.map((id) => datePartsOf(personsById.get(id)?.deathYear))
      .filter(Boolean)
      .sort((first, second) => dateFraction(first) - dateFraction(second))
    const death = deaths[0]
    if (!start || !death || !ids.every((id) => personsById.has(id))) {
      dissolutionCounts.unknown += 1
      continue
    }

    const startYear = dateFraction(start)
    const deathYear = dateFraction(death)
    const earlierMarriage = ids.some((id) => startsByPerson.get(id)
      .some((otherStart) => otherStart > startYear && otherStart < deathYear))
    if (deathYear <= startYear || earlierMarriage) {
      dissolutionCounts.unknown += 1
      continue
    }

    dissolutionCounts.death += 1
    marriageDurations.push({
      years: roundedToOneDecimal(deathYear - startYear),
      approximate: dateIsApproximate(start) || dateIsApproximate(death),
    })
  }

  return { marriagesPerPerson: [...countsByPerson.values()], dissolutionCounts, marriageDurations }
}

const mostFrequentValues = (persons, field) => {
  const counts = new Map()
  for (const person of persons) {
    const value = typeof person[field] === 'string' ? person[field].trim() : ''
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort(([firstValue, firstCount], [secondValue, secondCount]) =>
    secondCount - firstCount || firstValue.localeCompare(secondValue, 'de-CH'))
    .slice(0, 20)
    .map(([label, count]) => ({ label, count }))
}

const birthGapsFor = (personsById, childrenByParent) => {
  const parentsByChild = new Map()
  for (const [parent, children] of childrenByParent) {
    for (const child of children) {
      if (!parentsByChild.has(child)) parentsByChild.set(child, [])
      parentsByChild.get(child).push(parent)
    }
  }

  const birthsByPair = new Map()
  for (const [child, parents] of parentsByChild) {
    if (parents.length !== 2) continue
    const pair = JSON.stringify(parents.sort())
    if (!birthsByPair.has(pair)) birthsByPair.set(pair, [])
    birthsByPair.get(pair).push(datePartsOf(personsById.get(child).birthYear))
  }

  const gaps = []
  let undatedParentPairs = 0
  for (const births of birthsByPair.values()) {
    if (births.length < 2) continue
    if (births.some((birth) => birth === null)) {
      undatedParentPairs += 1
      continue
    }

    births.sort((first, second) => dateFraction(first) - dateFraction(second))
    for (let index = 1; index < births.length; index += 1) {
      const first = births[index - 1]
      const second = births[index]
      let months = (second.year - first.year) * 12 + (second.month ?? 1) - (first.month ?? 1)
      if (months > 0 && first.day !== null && second.day !== null && second.day < first.day) months -= 1
      gaps.push({ months, approximate: dateIsApproximate(first) || dateIsApproximate(second) })
    }
  }
  return { birthGaps: gaps, undatedParentPairs }
}

export const buildStatistics = (inputDocument, options = {}) => {
  const document = validDocument(inputDocument)
  const asOf = options.asOf ?? isoDateToday()
  const asOfParts = datePartsOf(asOf)
  if (!asOfParts) throw new Error(`Ungültiges Auswertungsdatum: ${asOf}`)

  const personsById = new Map(document.persons.map((person) => [person.id, person]))
  const childrenByParent = childrenByParentFor(document, personsById)

  return {
    asOf,
    personCount: document.persons.length,
    marriageCount: document.relationships.filter((relationship) => relationship?.type === 'marriage').length,
    personAges: personAgesFor(document),
    marriageAges: marriageAgesFor(document, personsById, childrenByParent),
    marriageChildCounts: marriageChildCountsFor(document, personsById, childrenByParent),
    remarriageGaps: remarriageGapsFor(document, personsById),
    ...marriageOutcomesFor(document, personsById),
    firstNameCounts: mostFrequentValues(document.persons, 'firstName'),
    lastNameCounts: mostFrequentValues(document.persons, 'lastName'),
    originPlaceCounts: mostFrequentValues(document.persons, 'originPlace'),
    ...birthGapsFor(personsById, childrenByParent),
  }
}

const escapeHtml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

const bucketStartFor = (value, binSize) => Math.floor(value / binSize) * binSize

const histogramBuckets = (values, binSize) => {
  const buckets = new Map()
  for (const value of values) {
    if (!Number.isFinite(value)) continue
    const start = bucketStartFor(value, binSize)
    buckets.set(start, (buckets.get(start) ?? 0) + 1)
  }

  return [...buckets.entries()]
    .sort(([first], [second]) => first - second)
    .map(([start, count]) => ({ start, count }))
}

const chartFrame = (title, content, note = '') => `
  <section class="chart-card">
    <h2>${escapeHtml(title)}</h2>
    ${content}
    ${note ? `<p class="chart-note">${escapeHtml(note)}</p>` : ''}
  </section>`

const emptyChart = '  <p class="empty-chart">Keine ausreichenden Datumsangaben für diese Auswertung.</p>'

const summaryNumber = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 1 })

const distributionSummary = (values, unit) => {
  const sorted = values.filter(Number.isFinite).sort((first, second) => first - second)
  if (sorted.length === 0) return 'Durchschnitt nicht verfügbar · Median nicht verfügbar'

  const mean = sorted.reduce((total, value) => total + value, 0) / sorted.length
  const middle = Math.floor(sorted.length / 2)
  const median = sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle]
  const meanValue = roundedToOneDecimal(mean)
  const medianValue = roundedToOneDecimal(median)
  const unitFor = (value) => unit === 'Kinder' && value === 1 ? 'Kind' : unit

  return 'Durchschnitt ' + summaryNumber.format(meanValue) +
    ' ' + unitFor(meanValue) + ' · Median ' + summaryNumber.format(medianValue) +
    ' ' + unitFor(medianValue)
}

const renderHistogramSvg = (values, {
  binSize,
  color,
  xLabel,
  categories,
}) => {
  const buckets = categories ?? histogramBuckets(values, binSize)
  if (buckets.length === 0) return emptyChart

  const width = 900
  const height = 360
  const margin = { top: 22, right: 24, bottom: categories ? 148 : 58, left: 52 }
  const plotWidth = width - margin.left - margin.right
  const plotHeight = height - margin.top - margin.bottom
  const maxCount = Math.max(...buckets.map((bucket) => bucket.count), 1)
  const barWidth = plotWidth / buckets.length
  const yFor = (count) => margin.top + plotHeight - (count / maxCount) * plotHeight
  const labelY = height - margin.bottom + 18
  const yTicks = [...new Set([0, Math.ceil(maxCount / 2), maxCount])]

  const grid = yTicks.map((tick) => `
    <line x1="${margin.left}" x2="${width - margin.right}" y1="${yFor(tick)}" y2="${yFor(tick)}" class="grid-line" />
    <text x="${margin.left - 10}" y="${yFor(tick) + 4}" text-anchor="end" class="axis-label">${tick}</text>`).join('')
  const bars = buckets.map((bucket, index) => {
    const x = margin.left + index * barWidth + 2
    const y = yFor(bucket.count)
    const barHeight = plotHeight - (y - margin.top)
    const label = bucket.label ?? (binSize === 1 ? bucket.start : `${bucket.start}–${bucket.start + binSize - 1}`)
    return `
      <rect x="${x}" y="${y}" width="${Math.max(1, barWidth - 4)}" height="${barHeight}" rx="3" fill="${color}"><title>${escapeHtml(label)}: ${bucket.count}</title></rect>
      <text x="${x + Math.max(1, barWidth - 4) / 2}" y="${labelY}" transform="rotate(-90 ${x + Math.max(1, barWidth - 4) / 2} ${labelY})" text-anchor="start" class="axis-label">${escapeHtml(label)}</text>`
  }).join('')

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Histogramm">
    ${grid}
    <line x1="${margin.left}" x2="${margin.left}" y1="${margin.top}" y2="${height - margin.bottom}" class="axis-line" />
    <line x1="${margin.left}" x2="${width - margin.right}" y1="${height - margin.bottom}" y2="${height - margin.bottom}" class="axis-line" />
    ${bars}
    <text x="${width / 2}" y="${height - 10}" text-anchor="middle" class="axis-title">${escapeHtml(xLabel)}</text>
    <text x="16" y="${height / 2}" text-anchor="middle" transform="rotate(-90 16 ${height / 2})" class="axis-title">Anzahl</text>
  </svg>`
}

const renderFrequencyBars = (entries, emptyMessage) => {
  if (!entries.length) return `<p class="empty-chart">${escapeHtml(emptyMessage)}</p>`
  const maxCount = entries[0].count
  return `<ul class="frequency-bars">${entries.map(({ label, count }) => `
    <li><span>${escapeHtml(label)}</span><span class="name-bar-track" aria-hidden="true"><i style="width:${count / maxCount * 100}%"></i></span><strong>${count}</strong></li>`).join('')}
  </ul>`
}

export const generateStatisticsHtml = (statistics, options = {}) => {
  const title = options.title ?? 'Familienstatistik'
  const approximateAgeCount = statistics.personAges.filter((entry) => entry.approximate).length
  const approximateMarriageCount = statistics.marriageAges.filter((entry) => entry.approximate).length
  const approximateGapCount = statistics.remarriageGaps.filter((entry) => entry.approximate).length

  const personAgeChart = renderHistogramSvg(
    statistics.personAges.map((entry) => entry.age),
    { binSize: 5, color: '#2563eb', xLabel: 'Alter (5-Jahres-Gruppen)' },
  )
  const marriageAgeChart = renderHistogramSvg(
    statistics.marriageAges.map((entry) => entry.age),
    { binSize: 5, color: '#2563eb', xLabel: 'Alter bei der Heirat (5-Jahres-Gruppen)' },
  )
  const marriageChildCountChart = renderHistogramSvg(
    statistics.marriageChildCounts ?? [],
    { binSize: 1, color: '#0f766e', xLabel: 'Gemeinsame Kinder pro Ehe' },
  )
  const remarriageChart = renderHistogramSvg(
    statistics.remarriageGaps.map((entry) => entry.wholeYears ?? entry.years),
    { binSize: 1, color: '#be123c', xLabel: 'Jahre seit dem Tod des Ehepartners (Einjahresintervalle)' },
  )

  const durations = statistics.marriageDurations ?? []
  const approximateDurationCount = durations.filter((entry) => entry.approximate).length
  const durationChart = renderHistogramSvg(durations.map((entry) => entry.years), {
    binSize: 5, color: '#0f766e', xLabel: 'Ehedauer in Jahren (5-Jahres-Gruppen)',
  })
  const marriageCountChart = renderHistogramSvg(statistics.marriagesPerPerson ?? [], {
    binSize: 1, color: '#2563eb', xLabel: 'Erfasste Ehen pro Person',
  })
  const dissolutionCounts = statistics.dissolutionCounts ?? {}
  const dissolutionChart = renderHistogramSvg([], {
    color: '#7e22ce',
    xLabel: 'Abgeleiteter Auflösungsgrund',
    categories: [
      { label: 'Scheidungshinweis', count: dissolutionCounts.divorce ?? 0 },
      { label: 'Wahrscheinlich Tod', count: dissolutionCounts.death ?? 0 },
      { label: 'Unbekannt', count: dissolutionCounts.unknown ?? 0 },
    ],
  })

  const birthGaps = statistics.birthGaps ?? []
  const approximateBirthGapCount = birthGaps.filter((entry) => entry.approximate).length
  const birthGapChart = renderHistogramSvg(birthGaps.map((entry) => entry.months), {
    binSize: 6, color: '#0f766e', xLabel: 'Abstand in vollendeten Monaten (6-Monats-Intervalle)',
  })
  const personAges = statistics.personAges.map((entry) => entry.age)
  const personAgesFromTen = personAges.filter((age) => age >= 10)
  const personAgeNote = 'Verwendet wird das Alter beim Tod. Personen ohne Todesdatum werden nicht berücksichtigt. · ' +
    distributionSummary(personAges, 'Jahre') + ' · Personen, die mindestens 10 Jahre alt wurden · ' +
    distributionSummary(personAgesFromTen, 'Jahre')
  const marriageAgeNote = 'Jede Person trägt ihr eigenes Heiratsalter bei. · ' +
    distributionSummary(statistics.marriageAges.map((entry) => entry.age), 'Jahre')
  const marriageChildCountNote = 'Jede Ehe zählt einmal. Berücksichtigt werden Kinder, die bei beiden Ehepartnern als Eltern verknüpft sind. Ein Ehestartdatum ist für dieses Diagramm nicht erforderlich. · ' +
    distributionSummary(statistics.marriageChildCounts ?? [], 'Kinder')
  const durationNote = 'Vom Ehestart bis zum plausibel ableitbaren Tod eines Ehepartners. Auswertbare Ehen: ' +
    durations.length + ', davon ' + approximateDurationCount + ' mit angenäherten Datumsangaben. · ' +
    distributionSummary(durations.map((entry) => entry.years), 'Jahre')
  const remarriageNote = 'Gezeigt wird der Abstand zwischen dem Tod des vorherigen Ehepartners und dem Beginn der nächsten datierten Ehe. Jede Klasse reicht vom angezeigten Jahr bis unter das nächste Jahr. · ' +
    distributionSummary(statistics.remarriageGaps.map((entry) => entry.years), 'Jahre')
  const birthGapNote = 'Aufeinanderfolgende Geburten desselben erfassten Elternpaars. Abstände: ' +
    birthGaps.length + ', davon ungefähr: ' + approximateBirthGapCount +
    '. Elternpaare mit undatierten Kindern ausgelassen: ' + (statistics.undatedParentPairs ?? 0) + '. · ' +
    distributionSummary(birthGaps.map((entry) => entry.months), 'Monate')

  return `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <style>
      :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #172033; background: #f4f6f8; }
      body { margin: 0; }
      main { max-width: 1100px; margin: 0 auto; padding: 32px 20px 48px; }
      h1 { margin: 0 0 8px; font-size: clamp(1.8rem, 4vw, 2.8rem); }
      h2 { margin: 0 0 14px; font-size: 1.15rem; }
      .intro { color: #536174; margin: 0 0 22px; }
      .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 0 0 18px; }
      .summary-card, .chart-card { background: white; border: 1px solid #d9e0e8; border-radius: 14px; box-shadow: 0 6px 18px #1522380b; }
      .summary-card { padding: 14px 16px; }
      .summary-card strong { display: block; font-size: 1.6rem; }
      .summary-card span { color: #536174; font-size: .82rem; }
      .chart-card { padding: 18px 18px 14px; margin-top: 16px; overflow: hidden; }
      svg { display: block; width: 100%; min-height: 250px; }
      .grid-line { stroke: #e7ebf0; stroke-width: 1; }
      .axis-line { stroke: #8a96a6; stroke-width: 1.2; }
      .axis-label { fill: #536174; font-size: 12px; }
      .axis-title { fill: #344054; font-size: 13px; font-weight: 600; }
      .chart-note, .empty-chart { color: #667085; font-size: .85rem; margin: 10px 0 0; }
      .frequency-bars { display: grid; gap: 0.45rem; padding: 0; margin: 0; list-style: none; }
      .frequency-bars li { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 5fr) auto; gap: 0.6rem; align-items: center; font-size: 0.85rem; overflow-wrap: anywhere; }
      .name-bar-track { height: 0.75rem; background: #edf2f7; border-radius: 0.2rem; overflow: hidden; }
      .name-bar-track i { display: block; height: 100%; background: #2563eb; }
      .footnote { color: #667085; font-size: .82rem; line-height: 1.5; margin-top: 22px; }
    </style>
  </head>
  <body>
    <main>
      <h1>${escapeHtml(title)}</h1>
      <p class="intro">Erstellt am ${escapeHtml(statistics.asOf)}. Teil-Datumsangaben werden über das bekannte Jahr berücksichtigt.</p>
      <div class="summary">
        <div class="summary-card"><strong>${statistics.personCount}</strong><span>Personen im YAML</span></div>
        <div class="summary-card"><strong>${statistics.personAges.length}</strong><span>auswertbare Personenalter${approximateAgeCount ? ` (${approximateAgeCount} ungefähr)` : ''}</span></div>
        <div class="summary-card"><strong>${statistics.marriageAges.length}</strong><span>auswertbare Heiratsalter${approximateMarriageCount ? ` (${approximateMarriageCount} ungefähr)` : ''}</span></div>
        <div class="summary-card"><strong>${statistics.remarriageGaps.length}</strong><span>Wiederheirats-Abstände${approximateGapCount ? ` (${approximateGapCount} ungefähr)` : ''}</span></div>
      </div>
      ${chartFrame('Alter der Personen', personAgeChart, personAgeNote)}
      ${chartFrame('Alter bei der Heirat', marriageAgeChart, marriageAgeNote)}
      ${chartFrame('Gemeinsame Kinder pro Ehe', marriageChildCountChart, marriageChildCountNote)}
      ${chartFrame('Dauer einer Ehe', durationChart, durationNote)}
      ${chartFrame('Anzahl Ehen pro Person', marriageCountChart, 'Alle erfassten Ehen zählen, auch undatierte und abgeleitete Ehen. 0 steht für Personen ohne erfasste Ehe.')}
      ${chartFrame('Eheauflösungsgründe', dissolutionChart, 'Scheidungshinweise stammen aus Ehekommentaren. Ein Sterbedatum nach dem Ehestart gilt als wahrscheinliches Ende, sofern keine frühere datierte Folgeehe oder ein Scheidungshinweis vorliegt.')}
      ${chartFrame('Zeit bis zur Wiederheirat', remarriageChart, remarriageNote)}
      ${chartFrame('Häufigste Vornamen', renderFrequencyBars(statistics.firstNameCounts ?? [], 'Keine Namen erfasst.'), 'Die 20 häufigsten Vornamen. Mehrteilige Vornamen zählen gemeinsam.')}
      ${chartFrame('Häufigste Nachnamen', renderFrequencyBars(statistics.lastNameCounts ?? [], 'Keine Namen erfasst.'), 'Die 20 häufigsten Nachnamen. Schreibvarianten zählen separat.')}
      ${chartFrame('Häufigste Herkunftsorte', renderFrequencyBars(statistics.originPlaceCounts ?? [], 'Keine Herkunftsorte erfasst.'), 'Die 20 häufigsten Herkunftsorte. Nicht angegebene Herkunftsorte sind nicht enthalten.')}
      ${chartFrame('Abstände zwischen Geburten', birthGapChart, birthGapNote)}
      <p class="footnote">Ehen ohne Startdatum sowie Personen ohne benötigte Geburts-, Todes- oder Heiratsdaten können in den jeweiligen Diagrammen nicht erscheinen.</p>
    </main>
  </body>
</html>`
}

const parseDocument = (source) => validDocument(parse(source))

const parseCliArguments = (args) => {
  let inputFile = null
  let outputFile = 'familien-statistik.html'
  let asOf = null

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index]
    if (argument === '--output') {
      outputFile = args[index + 1]
      index += 1
    } else if (argument === '--as-of') {
      asOf = args[index + 1]
      index += 1
    } else if (argument.startsWith('-')) {
      throw new Error(`Unbekannte Option: ${argument}`)
    } else if (!inputFile) {
      inputFile = argument
    } else {
      throw new Error(`Unerwartetes Argument: ${argument}`)
    }
  }

  if (!inputFile) throw new Error(usage)
  if (outputFile === undefined || outputFile.startsWith('-')) throw new Error('Nach --output muss ein Dateiname folgen.')
  if (asOf !== null && !datePartsOf(asOf)) throw new Error('Nach --as-of muss ein Datum im Format YYYY-MM-DD stehen.')

  return { inputFile, outputFile, asOf }
}

const main = async () => {
  try {
    const { inputFile, outputFile, asOf } = parseCliArguments(process.argv.slice(2))
    const source = await readFile(path.resolve(inputFile), 'utf8')
    const statistics = buildStatistics(parseDocument(source), { asOf: asOf ?? isoDateToday() })
    const html = generateStatisticsHtml(statistics)
    const outputPath = path.resolve(outputFile)
    await writeFile(outputPath, html, 'utf8')
    console.log(`Familienstatistik erstellt: ${outputPath}`)
  } catch (error) {
    console.error(`Fehler: ${error instanceof Error ? error.message : String(error)}`)
    console.error(usage)
    process.exitCode = 1
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main()
}
