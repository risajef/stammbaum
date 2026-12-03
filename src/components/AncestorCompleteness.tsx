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

export default function AncestorCompleteness({ document, anchorId, selectedPersonId, onPersonClick }: {
  document: FamilyTreeDocument
  anchorId: string
  selectedPersonId?: string | null
  onPersonClick: (personId: string) => void
}) {
  const completeness = useMemo(() => getAncestorCompleteness(document, anchorId), [document, anchorId])
  if (!completeness) return null

  const { anchor, rows, hasAmbiguousParents, hasCycle } = completeness
  const occurrences = new Map<string, number>()
  for (const { slots } of rows) {
    for (const { person } of slots) {
      occurrences.set(person.id, (occurrences.get(person.id) ?? 0) + 1)
    }
  }

  return (
    <details className="ancestor-completeness" open>
      <summary>Vorfahren-Vollständigkeit <span className="ancestor-completeness-anchor">«{personName(anchor)}»</span></summary>
      <div className="ancestor-completeness-body">
        {hasAmbiguousParents && <p>Zweige mit mehr als zwei erfassten Elternteilen sind nicht eindeutig zuordenbar.</p>}
        {hasCycle && <p>Zyklische Elternbeziehungen werden am betroffenen Platz abgeschnitten.</p>}
        <ol className="ancestor-completeness-rows">
          {rows.map(({ capacity, slots }, index) => {
            const count = slots.length
            const unique = new Set(slots.map(({ person }) => person.id)).size
            const generation = ['Eltern', 'Grosseltern', 'Urgrosseltern'][index]
            return (
              <li key={index}>
                <div className="ancestor-completeness-label">
                  <strong>Generation {index + 1}{generation && ` · ${generation}`}</strong>
                  <span>{formatCount.format(count)} von {formatCount.format(capacity)} Plätzen bekannt · {completenessPercent(count, capacity)} · {formatCount.format(unique)} {unique === 1 ? 'unterschiedliche Person' : 'unterschiedliche Personen'}</span>
                </div>
                <div className="ancestor-completeness-track" role="group" aria-label="Belegte und freie Vorfahrenplätze">
                  {slots.map(({ person, start, width }, slotIndex) => {
                    const isRepeated = (occurrences.get(person.id) ?? 0) > 1
                    const isSelected = person.id === selectedPersonId
                    const label = personName(person) + (isRepeated ? ' (mehrfach im Stammbaum)' : '')
                    const className = [
                      isRepeated && 'ancestor-completeness-slot--repeated',
                      isSelected && 'ancestor-completeness-slot--selected',
                    ].filter(Boolean).join(' ')
                    return (
                      <button
                        key={slotIndex}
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
