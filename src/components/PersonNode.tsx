import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { createContext, useContext, type CSSProperties } from 'react'

import type { Person } from '../domain/types'
import type { PersonNodeData } from '../graph/graph-projection'
import { marriageLayoutHandleIds } from '../graph/graph-projection'
import { relationshipHandleIds } from '../graph/relationship-connection'

type PersonGraphNode = Node<PersonNodeData, 'person'>

type CategoryColorMode = 'originPlace' | 'occupation'
export type PersonColorMode = 'gender' | CategoryColorMode

type CategoryColorStyle = CSSProperties & {
  '--person-accent': string
  '--person-hue': number
  '--person-lightness': string
}

type PersonColors =
  | { mode: 'gender' }
  | { mode: CategoryColorMode; colors: ReadonlyMap<string, CategoryColorStyle> }

interface PersonNodeAppearance {
  personColors: PersonColors
  parentCountHighlights?: ReadonlySet<string>
  categoryHighlight?: { personId: string; value: string }
}

export const PersonNodeAppearanceContext = createContext<PersonNodeAppearance>({
  personColors: { mode: 'gender' },
})

const goldenAngle = 137.508
const surfaceLightness = ['87%', '74%', '94%']

export const createPersonColors = (persons: readonly Person[], mode: PersonColorMode): PersonColors => {
  if (mode === 'gender') return { mode }

  const values = [...new Set(persons.map((person) => person[mode]?.trim() ?? '').filter(Boolean))].sort()
  const colors = new Map<string, CategoryColorStyle>(values.map((value, index) => {
    const hue = (25 + index * goldenAngle) % 360
    return [value, {
      '--person-accent': `oklch(46% 0.14 ${hue})`,
      '--person-hue': hue,
      '--person-lightness': surfaceLightness[index % surfaceLightness.length],
    }]
  }))
  return { mode, colors }
}

export function getPersonCategoryColor(personColors: PersonColors, data: Record<string, unknown>) {
  if (personColors.mode === 'gender') return undefined
  const value = data[personColors.mode]
  return typeof value === 'string' ? personColors.colors.get(value) : undefined
}

function PersonNode({ data, selected }: NodeProps<PersonGraphNode>) {
  const { personColors, parentCountHighlights, categoryHighlight } = useContext(PersonNodeAppearanceContext)
  const isSelected = selected || data.selected
  const genderClass = data.gender === 'woman'
    ? 'person-node--woman'
    : data.gender === 'man'
      ? 'person-node--man'
      : 'person-node--unknown'
  const categoryValue = personColors.mode === 'gender'
    ? undefined
    : data[personColors.mode]
  const colorStyle = getPersonCategoryColor(personColors, data)
  const colorClass = personColors.mode === 'gender'
    ? genderClass
    : colorStyle ? 'person-node--categorized' : 'person-node--unknown'
  const isMinor = personColors.mode === 'gender' && data.isMinor && data.gender !== null
  const matchesCategory = categoryHighlight &&
    categoryHighlight.personId !== data.personId &&
    categoryHighlight.value === categoryValue
  const nodeClasses = [
    'person-node',
    'nopan',
    colorClass,
    isMinor ? 'person-node--minor' : '',
    parentCountHighlights?.has(data.personId) ? 'person-node--parent-count-highlight' : '',
    matchesCategory ? 'person-node--matching-category' : '',
    data.isCommonChild ? 'person-node--common-child' : '',
    isSelected ? 'person-node--selected' : '',
  ].filter(Boolean).join(' ')

  const topAndMarriageHandles = (
    <>
      <Handle
        className="person-handle"
        type="target"
        position={Position.Top}
        id={relationshipHandleIds.childTarget}
      />
      {data.useMarriageHandles ? (
        <>
          <Handle
            aria-label="Eheverbindung"
            className="person-handle person-handle--marriage"
            type="source"
            position={Position.Left}
            id={marriageLayoutHandleIds.personMarriageLeft}
          />
          <Handle
            aria-label="Eheverbindung"
            className="person-handle person-handle--marriage"
            type="source"
            position={Position.Right}
            id={marriageLayoutHandleIds.personMarriageRight}
          />
        </>
      ) : data.gender === 'woman' ? (
        <Handle
          aria-label="Eheverbindung"
          className="person-handle person-handle--marriage"
          type="source"
          position={Position.Left}
          id={relationshipHandleIds.marriageSide}
        />
      ) : data.gender === 'man' ? (
        <Handle
          aria-label="Eheverbindung"
          className="person-handle person-handle--marriage"
          type="source"
          position={Position.Right}
          id={relationshipHandleIds.marriageSide}
        />
      ) : null}
    </>
  )
  const bottomHandle = (
    <Handle
      className="person-handle"
      type="source"
      position={Position.Bottom}
      id={relationshipHandleIds.parentSource}
    />
  )
  const inGenerationView = data.generationScale !== undefined
  const card = (
    <div
      className={nodeClasses}
      style={inGenerationView ? { ...colorStyle, transform: `scale(${data.generationScale})` } : colorStyle}
      title={inGenerationView ? data.label : data.comment ?? undefined}
    >
      {!inGenerationView && topAndMarriageHandles}
      <strong className="person-node-name">{`${data.firstName}\n${data.lastName}`}</strong>
      <span className="person-node-years">{data.years}</span>
      {data.originPlace && (
        <span className="person-node-place" title={data.originPlace}>{data.originPlace}</span>
      )}
      {!inGenerationView && bottomHandle}
    </div>
  )

  return inGenerationView ? (
    <div className="generation-person">
      {card}
      {topAndMarriageHandles}
      {bottomHandle}
    </div>
  ) : card
}

export default PersonNode
