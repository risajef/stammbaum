import assert from 'node:assert/strict'
import test from 'node:test'

import {
  buildStatistics,
  generateStatisticsHtml,
} from './generate-family-statistics.mjs'

const person = (id, birthYear, deathYear = null) => ({
  id,
  firstName: id,
  lastName: 'Test',
  gender: id === 'a' || id === 'c' ? 'woman' : 'man',
  birthYear,
  deathYear,
})

const parentChild = (id, fromId, toId) => ({
  id,
  type: 'parent-child',
  fromId,
  toId,
})

const marriage = (id, fromId, toId, startDate) => ({
  id,
  type: 'marriage',
  fromId,
  toId,
  startDate,
})

test('builds person-age, marriage-age, and remarriage statistics', () => {
  const document = {
    persons: [
      person('a', '1980-06-01', '2020-07-01'),
      person('b', '1985', '2015-01-01'),
      person('c', '2012-01-01'),
      person('d', '1990-01-01'),
    ],
    relationships: [
      marriage('first-marriage', 'a', 'b', '2010-06-15'),
      marriage('second-marriage', 'a', 'd', '2020-01-01'),
      parentChild('a-c', 'a', 'c'),
      parentChild('b-c', 'b', 'c'),
    ],
  }

  const statistics = buildStatistics(document, { asOf: '2025-01-01' })

  assert.deepEqual(statistics.personAges.map((entry) => entry.age), [40, 30])
  assert.equal(statistics.personAges.filter((entry) => entry.approximate).length, 1)
  assert.deepEqual(statistics.marriageChildCounts, [1, 0])
  assert.deepEqual(
    statistics.marriageAges.map((entry) => ({ age: entry.age, children: entry.children })),
    [
      { age: 30, children: 1 },
      { age: 25, children: 1 },
      { age: 39, children: 0 },
      { age: 30, children: 0 },
    ],
  )
  assert.deepEqual(statistics.remarriageGaps.map((entry) => entry.years), [5])

  const html = generateStatisticsHtml(statistics, { title: 'Familienstatistik' })
  assert.match(html, /Alter der Personen/)
  assert.match(html, /Alter bei der Heirat/)
  assert.match(html, /Gemeinsame Kinder pro Ehe/)
  assert.doesNotMatch(html, /Alter bei der Heirat nach Kinderzahl/)
  assert.match(html, /Zeit bis zur Wiederheirat/)
  assert.match(html, /<svg /)
  assert.match(html, /transform="rotate\(-90 [^"]+" text-anchor="start" class="axis-label"/)
})

test('excludes unknown death ages from the person histogram and its x-axis', () => {
  const statistics = buildStatistics({
    persons: [
      person('historic', '1595'),
      person('deceased', '1900', '1950'),
    ],
    relationships: [],
  }, { asOf: '2025-01-01' })

  assert.deepEqual(statistics.personAges.map((entry) => entry.age), [50])

  const html = generateStatisticsHtml(statistics)
  assert.match(html, /Alter beim Tod/)
  assert.match(html, /50–54/)
  assert.doesNotMatch(html, /430–434/)
})

test('ignores incomplete dates without losing other usable observations', () => {
  const statistics = buildStatistics({
    persons: [
      person('known', '1900'),
      person('unknown', null),
    ],
    relationships: [
      marriage('undated', 'known', 'unknown', null),
    ],
  }, { asOf: '1950' })

  assert.deepEqual(statistics.personAges, [])
  assert.deepEqual(statistics.marriageAges, [])
  assert.deepEqual(statistics.remarriageGaps, [])
  assert.match(generateStatisticsHtml(statistics), /Durchschnitt nicht verfügbar · Median nicht verfügbar/)
})

test('charts marriage counts, dissolution evidence and durations', () => {
  const statistics = buildStatistics({
    persons: [
      person('a', '1900', '1970'), person('b', '1900', '1935'),
      person('c', '1900', '1960'), person('d', '1900', '1950'),
      person('e', '1900'), person('f', '1900'),
    ],
    relationships: [
      marriage('first', 'a', 'b', '1930'),
      marriage('second', 'a', 'c', '1936'),
      { ...marriage('divorce', 'c', 'd', null), comment: 'Geschieden' },
      marriage('overlap', 'a', 'e', '1934'),
      { ...marriage('undated', 'a', 'd', null), status: 'inferred' },
    ],
  })
  assert.deepEqual(statistics.marriagesPerPerson, [4, 1, 2, 2, 1, 0])
  assert.deepEqual(statistics.dissolutionCounts, { divorce: 1, death: 1, unknown: 3 })
  assert.deepEqual(statistics.marriageDurations, [{ years: 24, approximate: true }])

  const html = generateStatisticsHtml(statistics)
  assert.match(html, /Dauer einer Ehe/)
  assert.match(html, /Anzahl Ehen pro Person/)
  assert.match(html, /Eheauflösungsgründe/)
})

test('puts a remarriage one day before the anniversary in the first one-year interval', () => {
  const statistics = buildStatistics({
    persons: [person('a', '1900'), person('b', '1900', '1930-06-15'), person('c', '1900')],
    relationships: [
      marriage('first', 'a', 'b', '1920'),
      marriage('second', 'a', 'c', '1931-06-14'),
    ],
  })

  const chart = generateStatisticsHtml(statistics).split('<h2>Zeit bis zur Wiederheirat</h2>')[1]
  assert.match(chart, /Einjahresintervalle/)
  assert.match(chart, /<title>0: 1<\/title>/)
})

test('counts full names and adjacent births for each fully dated parent pair', () => {
  const persons = ['a', 'b', 'c', 'd'].map((id) => person(id, null))
  persons.push(
    { ...person('first', '1900-01-15'), firstName: 'Anna Maria', lastName: 'Weber' },
    { ...person('second', '1900-07-14'), firstName: 'Anna Maria', lastName: 'Weber' },
    { ...person('third', '1902'), firstName: 'Anna', lastName: 'Weber' },
    person('half-sibling', '1900-02-01'),
    person('other-first', '1900-01-01'),
    person('other-undated', null),
  )
  const relationships = [
    ...['first', 'second', 'third'].flatMap((child) =>
      ['a', 'b'].map((parent) => parentChild(parent + child, parent, child))),
    ...['a', 'c'].map((parent) => parentChild(parent + 'half', parent, 'half-sibling')),
    ...['other-first', 'other-undated'].flatMap((child) =>
      ['a', 'd'].map((parent) => parentChild(parent + child, parent, child))),
  ]
  const result = buildStatistics({ persons, relationships })
  assert.equal(result.firstNameCounts.find(({ label }) => label === 'Anna Maria').count, 2)
  assert.equal(result.lastNameCounts.find(({ label }) => label === 'Weber').count, 3)
  assert.deepEqual(result.birthGaps, [
    { months: 5, approximate: false },
    { months: 18, approximate: true },
  ])
  const html = generateStatisticsHtml(result)
  assert.match(html, /Häufigste Vornamen/)
  assert.match(html, /Häufigste Nachnamen/)
  assert.match(html, /Abstände zwischen Geburten/)
  assert.match(html, /<title>0–5: 1<\/title>/)
})

test('counts trimmed origin places, keeps case variants separate, and omits missing places', () => {
  const statistics = buildStatistics({
    persons: [
      { ...person('a', null), originPlace: 'Siblingen' },
      { ...person('b', null), originPlace: '  Siblingen  ' },
      { ...person('c', null), originPlace: 'siblingen' },
      { ...person('d', null), originPlace: '<img src=x onerror=alert(1)>' },
      { ...person('e', null), originPlace: '   ' },
      person('f', null),
    ],
    relationships: [],
  })

  assert.equal(statistics.originPlaceCounts.find(({ label }) => label === 'Siblingen').count, 2)
  assert.equal(statistics.originPlaceCounts.find(({ label }) => label === 'siblingen').count, 1)
  assert.equal(statistics.originPlaceCounts.find(({ label }) => label.startsWith('<img')).count, 1)
  assert.equal(statistics.originPlaceCounts.some(({ label }) => label === ''), false)

  const html = generateStatisticsHtml(statistics)
  assert.match(html, /Häufigste Herkunftsorte/)
  assert.match(html, /Nicht angegebene Herkunftsorte sind nicht enthalten/)
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.doesNotMatch(html, /<img src=x onerror=alert\(1\)>/)
})

test('shows at most the 20 most common origin places', () => {
  const statistics = buildStatistics({
    persons: Array.from({ length: 21 }, (_, index) => ({
      ...person(`person-${index}`, null),
      originPlace: `Ort ${String(index).padStart(2, '0')}`,
    })),
    relationships: [],
  })

  assert.equal(statistics.originPlaceCounts.length, 20)
  assert.ok(statistics.originPlaceCounts.some(({ label }) => label === 'Ort 19'))
  assert.ok(!statistics.originPlaceCounts.some(({ label }) => label === 'Ort 20'))
})

test('shows an empty state when no origin places are recorded', () => {
  const html = generateStatisticsHtml(buildStatistics({
    persons: [person('a', null), { ...person('b', null), originPlace: '' }],
    relationships: [],
  }))

  assert.match(html, /Häufigste Herkunftsorte/)
  assert.match(html, /Keine Herkunftsorte erfasst\./)
})

test('counts common children per marriage even when the marriage has no start date', () => {
  const statistics = buildStatistics({
    persons: [person('parent-a', '1900'), person('parent-b', '1902'), person('child', '1925')],
    relationships: [
      marriage('undated-marriage', 'parent-a', 'parent-b', null),
      parentChild('first-parent-child', 'parent-a', 'child'),
      parentChild('second-parent-child', 'parent-b', 'child'),
    ],
  })

  assert.deepEqual(statistics.marriageAges, [])
  assert.deepEqual(statistics.marriageChildCounts, [1])
  const chart = generateStatisticsHtml(statistics).split('<h2>Gemeinsame Kinder pro Ehe</h2>')[1]
  assert.match(chart, /<title>1: 1<\/title>/)
})

test('shows mean and median alongside all six requested distributions', () => {
  const statistics = buildStatistics({
    persons: [
      { ...person('a', '1900', '1950'), firstName: 'A' },
      { ...person('b', '1900', '1935'), firstName: 'B' },
      { ...person('c', '1900', '1960'), firstName: 'C' },
      { ...person('d', '1900', '1950'), firstName: 'D' },
      { ...person('child-one', '1920-01-01'), firstName: 'Child' },
      { ...person('child-two', '1922-07-01'), firstName: 'Child' },
    ],
    relationships: [
      marriage('marriage-one', 'a', 'b', '1920'),
      marriage('marriage-two', 'a', 'c', '1940'),
      parentChild('a-child-one', 'a', 'child-one'),
      parentChild('b-child-one', 'b', 'child-one'),
      parentChild('a-child-two', 'a', 'child-two'),
      parentChild('b-child-two', 'b', 'child-two'),
    ],
  })
  const html = generateStatisticsHtml(statistics)
  const notes = [...html.matchAll(/<p class="chart-note">([^<]+)<\/p>/g)].map((match) => match[1])

  assert.equal(notes.length, 11)
  assert.ok(notes.some((note) => note.includes('Durchschnitt 48.8 Jahre · Median 50 Jahre')))
  assert.ok(notes.some((note) => note.includes('Durchschnitt 1 Kind · Median 1 Kind')))
  assert.ok(notes.some((note) => note.includes('Durchschnitt 30 Jahre · Median 30 Jahre')))
  assert.ok(notes.some((note) => note.includes('Durchschnitt 12.5 Jahre · Median 12.5 Jahre')))
  assert.ok(notes.some((note) => note.includes('Durchschnitt 5 Jahre · Median 5 Jahre')))
  assert.ok(notes.some((note) => note.includes('Durchschnitt 30 Monate · Median 30 Monate')))
})

test('shows an additional mean and median for people who lived at least ten years', () => {
  const statistics = buildStatistics({
    persons: [
      person('child', '1900', '1904'),
      person('ten-year-old', '1900', '1910'),
      person('adult-one', '1900', '1930'),
      person('adult-two', '1900', '1960'),
    ],
    relationships: [],
  })
  const html = generateStatisticsHtml(statistics)
  const ageNote = html.match(/<h2>Alter der Personen<\/h2>[\s\S]*?<p class="chart-note">([^<]+)<\/p>/)?.[1]

  assert.ok(ageNote)
  assert.match(ageNote, /Durchschnitt 26 Jahre · Median 20 Jahre/)
  assert.match(ageNote, /mindestens 10 Jahre alt wurden · Durchschnitt 33.3 Jahre · Median 30 Jahre/)
})

test('excludes impossible calendar dates while accepting Gregorian leap days', () => {
  const statistics = buildStatistics({
    persons: [person('bad', '1900-02-31', '1950-03-01'), person('leap', '2000-02-29', '2020-03-01')],
    relationships: [],
  })
  assert.deepEqual(statistics.personAges.map(({ personId, age }) => ({ personId, age })), [{ personId: 'leap', age: 20 }])
})
