import { useMemo } from 'react'

import type { FamilyTreeDocument, Person } from '../domain/types'
import { getAncestorCompleteness } from '../graph/graph-view'

const personName = ({ firstName, lastName }: Person) => `${firstName} ${lastName}`.trim()
const formatCount = new Intl.NumberFormat('de-CH')
const formatPercent = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 1 })

const completenessPercent = (count: number, capacity: bigint) => {
  const percent = count / Number(capacity) * 100
  if (count > 0 && percent < 0.1) return '< 0.1 %'
  if (BigInt(count) < capacity && percent > 99.9) return '> 99.9 %'
  return `${formatPercent.format(percent)} %`
}

interface LineageBand {
  branch: string
  start: number
  width: number
}

const bandsForGeneration = (
  selectedSlots: readonly LineageBand[],
  depth: number,
  slotsByBranch: ReadonlyMap<string, LineageBand>,
) => {
  const candidates = selectedSlots.map((slot) =>
    slot.branch.length > depth ? slotsByBranch.get(slot.branch.slice(0, depth))! : slot,
  ).sort((first, second) => first.branch.localeCompare(second.branch))
  const bands: LineageBand[] = []
  for (const candidate of candidates) {
    const previous = bands.at(-1)
    if (!previous || !candidate.branch.startsWith(previous.branch)) bands.push(candidate)
  }
  return bands
}

export default function AncestorCompleteness({ document, anchorId, selectedPersonId, onPersonClick }: {
  document: FamilyTreeDocument
  anchorId: string
  selectedPersonId?: string | null
  onPersonClick: (personId: string) => void
}) {
  const completeness = useMemo(() => getAncestorCompleteness(document, anchorId), [document, anchorId])
  if (!completeness) return null

  const { anchor, rows, hasAmbiguousParents, hasCycle } = completeness
  const anchorSelected = anchor.id === selectedPersonId
  const occurrences = new Map<string, number>()
  const slotsByBranch = new Map<string, LineageBand>()
  const selectedSlots: LineageBand[] = anchorSelected ? [{ branch: '', start: 0, width: 100 }] : []
  for (const { slots } of rows) {
    for (const slot of slots) {
      slotsByBranch.set(slot.branch, slot)
      const id = slot.person.id
      occurrences.set(id, (occurrences.get(id) ?? 0) + 1)
      if (id === selectedPersonId) selectedSlots.push(slot)
    }
  }
  const anchorClasses = [
    'ancestor-completeness-anchor',
    selectedSlots.length > 0 && 'ancestor-completeness-anchor--lineage',
    anchorSelected && 'ancestor-completeness-anchor--selected',
  ].filter(Boolean).join(' ')

  return (
    <details className="ancestor-completeness" open>
      <summary>
        Vorfahren-Vollständigkeit{' '}
        <span className={anchorClasses}>«{personName(anchor)}»</span>
      </summary>
      <div className="ancestor-completeness-body">
        {hasAmbiguousParents && <p>Zweige mit mehr als zwei erfassten Elternteilen sind nicht eindeutig zuordenbar.</p>}
        {hasCycle && <p>Zyklische Elternbeziehungen werden am betroffenen Platz abgeschnitten.</p>}
        <ol className="ancestor-completeness-rows">
          {rows.map(({ capacity, slots }, index) => {
            const count = slots.length
            const unique = new Set(slots.map(({ person }) => person.id)).size
            const generation = ['Eltern', 'Grosseltern', 'Urgrosseltern'][index]
            const bands = bandsForGeneration(selectedSlots, index + 1, slotsByBranch)
            let bandIndex = 0
            return (
              <li key={index}>
                <div className="ancestor-completeness-label">
                  <strong>Generation {index + 1}{generation && ` · ${generation}`}</strong>
                  <span>{formatCount.format(count)} von {formatCount.format(capacity)} Plätzen bekannt · {completenessPercent(count, capacity)} · {formatCount.format(unique)} {unique === 1 ? 'unterschiedliche Person' : 'unterschiedliche Personen'}</span>
                </div>
                <div className="ancestor-completeness-track" role="group" aria-label="Belegte und freie Vorfahrenplätze">
                  {bands.map((band) => (
                    <span
                      key={band.branch}
                      aria-hidden="true"
                      className="ancestor-completeness-band"
                      style={{ left: `${band.start}%`, width: `${band.width}%` }}
                    />
                  ))}
                  {slots.map(({ person, branch, start, width }) => {
                    while (bandIndex < bands.length && bands[bandIndex].branch < branch &&
                      !branch.startsWith(bands[bandIndex].branch)) bandIndex += 1
                    const isInLineage = bandIndex < bands.length && branch.startsWith(bands[bandIndex].branch)
                    const isRepeated = (occurrences.get(person.id) ?? 0) > 1
                    const isSelected = person.id === selectedPersonId
                    const label = personName(person) + (isRepeated ? ' (mehrfach im Stammbaum)' : '')
                    const className = [
                      isRepeated && 'ancestor-completeness-slot--repeated',
                      isSelected && 'ancestor-completeness-slot--selected',
                      isInLineage && 'ancestor-completeness-slot--lineage',
                    ].filter(Boolean).join(' ')
                    return (
                      <button
                        key={branch}
                        type="button"
                        className={className || undefined}
                        aria-label={label}
                        title={label}
                        onClick={() => onPersonClick(person.id)}
                        style={{ left: `${start}%`, width: `${width}%` }}
                      />
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </details>
  )
}
