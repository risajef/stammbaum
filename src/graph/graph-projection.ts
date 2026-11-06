import { MarkerType, type Edge, type Node } from '@xyflow/react'

import type {
  FamilyTreeDocument,
  Person,
  Position,
  Relationship,
} from '../domain/types'
import { parsePartialDate } from '../domain/life-date'
import { createGeneratedPositions, type LayoutPerson } from './family-layout'
export { getPersonGenerations } from './family-layout'
import {
  getRelationshipOrigin,
  relationshipOriginLabel,
} from '../domain/relationship-origin'
import { filterFamilyTreeDocument, type GraphViewOptions } from './graph-view'
import { relationshipHandleIds } from './relationship-connection'

export type PersonNodeData = Record<string, unknown> & {
  personId: string
  firstName: string
  lastName: string
  label: string
  years: string
  gender: Person['gender']
  isMinor: boolean
  isCommonChild: boolean
  selected: boolean
  comment: string | null
}

export type ChildGroupNodeData = Record<string, unknown> & {
  groupId: string
  marriageId: string
  childIds: string[]
  label: string
  selected: boolean
}

export type RelationshipEdgeData = Record<string, unknown> & {
  relationshipId: string
  relationshipType: Relationship['type']
  status: Relationship['status']
  sourceUrl: Relationship['sourceUrl']
  origin: NonNullable<Relationship['origin']>
  originLabel: string
  comment: string | null
}

export type GraphSelection =
  | { type: 'person'; id: string }
  | { type: 'relationship'; id: string }
  | { type: 'child-group'; id: string }
  | undefined

export interface ChildGroup {
  id: string
  marriageId: string
  childIds: string[]
}

const childGroupId = (document: FamilyTreeDocument, marriageId: string) => {
  const occupied = new Set(document.persons.map((person) => person.id))
  // Reserve every base ID so suffix allocation cannot take another marriage's ID.
  for (const relationship of document.relationships) {
    if (relationship.type === 'marriage' && relationship.id !== marriageId) {
      occupied.add(`children-group:${relationship.id}`)
    }
  }
  const base = `children-group:${marriageId}`
  let id = base
  let suffix = 2
  while (occupied.has(id)) id = `${base}:${suffix++}`
  return id
}

const selectedEdgeColor = '#a84d39'

export const findCommonChildren = (
  document: FamilyTreeDocument,
  marriageId: string,
): string[] => {
  const marriage = document.relationships.find(
    (relationship) => relationship.id === marriageId && relationship.type === 'marriage',
  )
  if (!marriage) return []

  const personIds = new Set(document.persons.map((person) => person.id))
  const childrenByParent = new Map<string, Set<string>>()
  for (const relationship of document.relationships) {
    if (
      relationship.type !== 'parent-child' ||
      !personIds.has(relationship.fromId) ||
      !personIds.has(relationship.toId)
    ) {
      continue
    }

    const children = childrenByParent.get(relationship.fromId) ?? new Set<string>()
    children.add(relationship.toId)
    childrenByParent.set(relationship.fromId, children)
  }

  const firstChildren = childrenByParent.get(marriage.fromId) ?? new Set<string>()
  const secondChildren = childrenByParent.get(marriage.toId) ?? new Set<string>()
  const commonChildren = new Set(
    [...firstChildren].filter((childId) => secondChildren.has(childId)),
  )

  return document.persons
    .map((person) => person.id)
    .filter((personId) => commonChildren.has(personId))
}

export const findCollapsibleChildGroup = (
  document: FamilyTreeDocument,
  marriageId: string,
  activeGroups: readonly ChildGroup[] = [],
): ChildGroup | null => {
  const childIds = findCommonChildren(document, marriageId)
  if (childIds.length < 2) return null

  const overlapsAnotherGroup = activeGroups.some(
    (group) =>
      group.marriageId !== marriageId &&
      group.childIds.some((childId) => childIds.includes(childId)),
  )
  if (overlapsAnotherGroup) return null

  return { id: childGroupId(document, marriageId), marriageId, childIds }
}

const sameIds = (first: readonly string[], second: readonly string[]) =>
  first.length === second.length &&
  first.every((personId) => second.includes(personId))

const renderableChildGroups = (
  document: FamilyTreeDocument,
  visiblePersonIds: ReadonlySet<string>,
  activeGroups: readonly ChildGroup[],
) => {
  const renderedGroups: ChildGroup[] = []
  for (const group of activeGroups) {
    if (
      renderedGroups.some((renderedGroup) => renderedGroup.marriageId === group.marriageId) ||
      group.childIds.length < 2 ||
      new Set(group.childIds).size !== group.childIds.length ||
      !group.childIds.every((childId) => visiblePersonIds.has(childId))
    ) {
      continue
    }

    const candidate = findCollapsibleChildGroup(document, group.marriageId, renderedGroups)
    if (!candidate || !sameIds(candidate.childIds, group.childIds)) continue
    renderedGroups.push({ ...group, id: candidate.id, childIds: [...group.childIds] })
  }

  return renderedGroups
}

export interface GraphProjection {
  nodes: Array<Node<PersonNodeData> | Node<ChildGroupNodeData>>
  edges: Edge<RelationshipEdgeData>[]
  fitViewOptions: {
    padding: number
    minZoom: number
    maxZoom: number
  }
}

const defaultFitViewOptions = {
  padding: 0.2,
  minZoom: 0.01,
  maxZoom: 1.4,
}

const hasActiveViewFilter = (viewOptions: GraphViewOptions) => {
  const hasAnchoredDistance = Boolean(
    viewOptions.anchorPersonId &&
    viewOptions.distance !== null &&
    viewOptions.distance !== undefined,
  )
  const hasAnchoredBloodline = Boolean(
    (viewOptions.bloodlineAnchorPersonId ?? viewOptions.anchorPersonId) &&
    viewOptions.bloodlineMode,
  )

  return Boolean(viewOptions.hideLeaves || hasAnchoredDistance || hasAnchoredBloodline)
}

const formatYears = (person: Person) => {
  if (person.birthYear !== null && person.deathYear !== null) {
    return `${person.birthYear} - ${person.deathYear}`
  }
  if (person.birthYear !== null) {
    return `${person.birthYear} -`
  }
  if (person.deathYear !== null) {
    return `- ${person.deathYear}`
  }
  return ''
}

const isMinor = (person: Person) => {
  const birthDate = parsePartialDate(person.birthYear)
  const deathDate = parsePartialDate(person.deathYear)
  if (!birthDate || !deathDate) return false

  const ageInYears = deathDate.year - birthDate.year
  return ageInYears >= 0 && ageInYears < 18
}

const projectPerson = (
  person: Person,
  position: Position,
  selection: GraphSelection,
  isCommonChild: boolean,
): Node<PersonNodeData> => ({
  id: person.id,
  type: 'person',
  position,
  selected: selection?.type === 'person' && selection.id === person.id,
  data: {
    personId: person.id,
    firstName: person.firstName,
    lastName: person.lastName,
    label: `${person.firstName} ${person.lastName}`,
    years: formatYears(person),
    gender: person.gender,
    isMinor: isMinor(person),
    isCommonChild,
    selected: selection?.type === 'person' && selection.id === person.id,
    comment: person.comment ?? null,
  },
})

const projectChildGroup = (
  group: ChildGroup,
  position: Position,
  selection: GraphSelection,
): Node<ChildGroupNodeData> => ({
  id: group.id,
  type: 'child-group',
  position,
  selected: selection?.type === 'child-group' && selection.id === group.id,
  data: {
    groupId: group.id,
    marriageId: group.marriageId,
    childIds: group.childIds,
    label: `${group.childIds.length} Kinder`,
    selected: selection?.type === 'child-group' && selection.id === group.id,
  },
})

const projectRelationship = (
  relationship: Relationship,
  selection: GraphSelection,
  endpoints: { source: string; target: string } = {
    source: relationship.fromId,
    target: relationship.toId,
  },
): Edge<RelationshipEdgeData> => {
  const origin = getRelationshipOrigin(relationship)
  const isInferred = relationship.status === 'inferred'
  const isParentChild = relationship.type === 'parent-child'
  const selected = selection?.type === 'relationship' && selection.id === relationship.id
  const comment = relationship.comment?.trim() || undefined
  const edgeColor = selected
    ? selectedEdgeColor
    : isParentChild ? '#385b59' : '#c6654c'

  return {
    id: relationship.id,
    source: endpoints.source,
    target: endpoints.target,
    sourceHandle: isParentChild
      ? relationshipHandleIds.parentSource
      : relationshipHandleIds.marriageSide,
    targetHandle: isParentChild
      ? relationshipHandleIds.childTarget
      : relationshipHandleIds.marriageSide,
    type: 'simplebezier',
    selected,
    className: [
      'relationship-edge',
      isInferred ? 'relationship-edge--inferred' : 'relationship-edge--explicit',
      `relationship-edge--${origin}`,
      isParentChild ? 'relationship-edge--parent-child' : 'relationship-edge--marriage',
      selected ? 'relationship-edge--selected' : '',
    ].filter(Boolean).join(' '),
    label: isParentChild ? '' : '⚭',
    labelStyle: { fill: edgeColor, fontSize: 10, fontWeight: 700 },
    labelBgStyle: { fill: '#fffdf8', fillOpacity: 0.94, stroke: edgeColor },
    labelBgPadding: [4, 2],
    labelBgBorderRadius: 2,
    domAttributes: comment
      ? ({ title: comment } as unknown as NonNullable<Edge<RelationshipEdgeData>['domAttributes']>)
      : undefined,
    style: {
      stroke: edgeColor,
      strokeWidth: selected ? 4 : 2.2,
      ...(isInferred ? { strokeDasharray: '7 5' } : {}),
    },
    data: {
      relationshipId: relationship.id,
      relationshipType: relationship.type,
      status: relationship.status,
      sourceUrl: relationship.sourceUrl,
      origin,
      originLabel: relationshipOriginLabel(origin),
      comment: relationship.comment ?? null,
    },
    ...(isParentChild
      ? {
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edgeColor,
          },
        }
      : {}),
  }
}

const createProjectionStructure = (
  document: FamilyTreeDocument,
  viewOptions: GraphViewOptions,
  activeGroups: readonly ChildGroup[],
) => {
  const visibleDocument = filterFamilyTreeDocument(document, viewOptions)
  const visiblePersonIds = new Set(visibleDocument.persons.map((person) => person.id))
  const groups = renderableChildGroups(document, visiblePersonIds, activeGroups)
  const groupByChildId = new Map<string, string>()
  groups.forEach((group) => {
    group.childIds.forEach((childId) => groupByChildId.set(childId, group.id))
  })
  const displayPersons: LayoutPerson[] = [
    ...visibleDocument.persons.filter((person) => !groupByChildId.has(person.id)),
    ...groups.map((group) => ({
      id: group.id,
      gender: null,
      birthYear: null,
    })),
  ]
  const displayRelationships: Relationship[] = visibleDocument.relationships.flatMap(
    (relationship) => {
      const source = groupByChildId.get(relationship.fromId) ?? relationship.fromId
      const target = groupByChildId.get(relationship.toId) ?? relationship.toId
      return source === target ? [] : [{ ...relationship, fromId: source, toId: target }]
    },
  )
  const positions = createGeneratedPositions({
    persons: displayPersons,
    relationships: displayRelationships,
  })
  return { visibleDocument, groups, groupByChildId, displayRelationships, positions }
}

export const createFamilyTreeProjector = (
  document: FamilyTreeDocument,
  viewOptions: GraphViewOptions = {},
  activeGroups: readonly ChildGroup[] = [],
) => {
  const { visibleDocument, groups, groupByChildId, displayRelationships, positions } =
    createProjectionStructure(document, viewOptions, activeGroups)
  return (
    selection?: GraphSelection,
    positionOverrides: ReadonlyMap<string, Position> = new Map(),
  ): GraphProjection => {
    const commonChildIds = selection?.type === 'relationship'
      ? new Set(findCommonChildren(document, selection.id))
      : new Set<string>()
    const effectivePositionOverrides = hasActiveViewFilter(viewOptions)
      ? new Map(
          [...positionOverrides].filter(([personId]) =>
            viewOptions.unfilteredPersonIds?.includes(personId),
          ),
        )
      : positionOverrides

    return {
      nodes: [
        ...visibleDocument.persons
          .filter((person) => !groupByChildId.has(person.id))
          .map((person) =>
            projectPerson(
              person,
              effectivePositionOverrides.get(person.id) ??
                positions.get(person.id) ??
                { x: 120, y: 80 },
              selection,
              commonChildIds.has(person.id),
            ),
          ),
        ...groups.map((group) =>
          projectChildGroup(
            group,
            effectivePositionOverrides.get(group.id) ??
              positions.get(group.id) ??
              { x: 120, y: 80 },
            selection,
          ),
        ),
      ],
      edges: displayRelationships.map((relationship) =>
        projectRelationship(relationship, selection),
      ),
      fitViewOptions: { ...defaultFitViewOptions },
    }
  }
}

export const projectFamilyTree = (
  document: FamilyTreeDocument,
  selection?: GraphSelection,
  positionOverrides: ReadonlyMap<string, Position> = new Map(),
  viewOptions: GraphViewOptions = {},
  activeGroups: readonly ChildGroup[] = [],
): GraphProjection => createFamilyTreeProjector(document, viewOptions, activeGroups)(selection, positionOverrides)
