import { MarkerType, type Edge, type Node } from '@xyflow/react'

import type {
  FamilyTreeDocument,
  Person,
  Position,
  Relationship,
} from '../domain/types'
import { parsePartialDate, type PartialDateParts } from '../domain/life-date'
import {
  getRelationshipOrigin,
  relationshipOriginLabel,
} from '../domain/relationship-origin'
import { filterFamilyTreeDocument, type GraphViewOptions } from './graph-view'
import { relationshipHandleIds } from './relationship-connection'
import {
  marriageLayoutCacheKey,
  readMarriageLayoutCache,
  writeMarriageLayoutCache,
  type CachedComponentOrder,
} from './marriage-layout-cache'

export type PersonNodeData = Record<string, unknown> & {
  personId: string
  firstName: string
  lastName: string
  label: string
  years: string
  originPlace?: string
  occupation?: string
  gender: Person['gender']
  isMinor: boolean
  isCommonChild: boolean
  selected: boolean
  comment: string | null
  useMarriageHandles?: boolean
  generationScale?: number
}

export type ChildGroupNodeData = Record<string, unknown> & {
  groupId: string
  marriageId: string
  childIds: string[]
  label: string
  selected: boolean
}

export type MarriageNodeData = Record<string, unknown> & {
  marriageId: string
  label: string
  title: string
}

export const marriageLayoutHandleIds = {
  personMarriageLeft: 'marriage-source-left',
  personMarriageRight: 'marriage-source-right',
  marriagePartnerLeft: 'marriage-target-left',
  marriagePartnerRight: 'marriage-target-right',
  marriageChildren: 'marriage-children',
} as const

export type RelationshipEdgeData = Record<string, unknown> & {
  relationshipId: string
  representedRelationshipIds?: string[]
  highlighted?: true
  relationshipType: Relationship['type']
  status: Relationship['status']
  sourceUrl: Relationship['sourceUrl']
  origin: NonNullable<Relationship['origin']>
  originLabel: string
  comment: string | null
  generationScale?: number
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
    renderedGroups.push({ ...group, childIds: [...group.childIds] })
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

export interface GenerationGraphNode extends Node<PersonNodeData & { generationScale: number }> {
  width: number
  height: number
}

export interface MarriageLayoutProjection extends Omit<GraphProjection, 'nodes'> {
  nodes: Array<Node<PersonNodeData> | Node<ChildGroupNodeData> | Node<MarriageNodeData>>
}

export interface MarriageLayoutProgress {
  round: number
  marriageIndex: number
  marriageCount: number
  candidatesChecked: number
  candidatesTotal: number
  edgeLength: number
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

  return Boolean(
    viewOptions.hideLeaves || viewOptions.originPlace || viewOptions.componentPersonIds ||
    hasAnchoredDistance || hasAnchoredBloodline,
  )
}

const NODE_WIDTH = 148
const GENERATION_CARD_HEIGHT = 88
const GENERATION_TRANSFORM_COORDINATE_LIMIT = 2 ** 22
const PARTNER_GAP = 24
const COMPONENT_GAP = 24
const ORIGIN_X = 0
const ORIGIN_Y = 80
const GENERATION_GAP = 132

interface FamilyComponent {
  id: string
  memberIds: string[]
  order: number
  layer: number
  hasMarriage: boolean
}

interface LayoutPerson {
  id: string
  gender: Person['gender']
  birthYear: Person['birthYear']
}

interface LayoutDocument {
  persons: readonly LayoutPerson[]
  relationships: readonly Relationship[]
}

type FamilyLayoutMode = 'standard' | 'spouses-under-parents'

interface FamilyComponentGraph {
  components: FamilyComponent[]
  componentByPerson: Map<string, string>
  parentComponents: Map<string, Set<string>>
  childrenByComponent: Map<string, Set<string>>
}

const componentWidth = (component: FamilyComponent) =>
  component.memberIds.length * NODE_WIDTH +
  Math.max(0, component.memberIds.length - 1) * PARTNER_GAP

const genderOrder = (gender: Person['gender']) =>
  gender === 'man' ? 0 : gender === 'woman' ? 1 : 2

const createFamilyComponents = (
  document: LayoutDocument,
  layoutMode: FamilyLayoutMode = 'standard',
) => {
  const roots = new Map<string, string>()
  const marriedPersonIds = new Set<string>()

  for (const person of document.persons) {
    roots.set(person.id, person.id)
  }

  const findRoot = (personId: string): string => {
    const root = roots.get(personId) ?? personId
    if (root === personId) {
      return root
    }

    const resolvedRoot = findRoot(root)
    roots.set(personId, resolvedRoot)
    return resolvedRoot
  }

  const union = (firstId: string, secondId: string) => {
    const firstRoot = findRoot(firstId)
    const secondRoot = findRoot(secondId)
    if (firstRoot !== secondRoot) {
      roots.set(secondRoot, firstRoot)
    }
  }

  const parentsByChild = new Map<string, Set<string>>()
  for (const relationship of document.relationships) {
    if (relationship.type !== 'parent-child') continue

    const parents = parentsByChild.get(relationship.toId) ?? new Set<string>()
    parents.add(relationship.fromId)
    parentsByChild.set(relationship.toId, parents)
  }

  const peopleWithParents = new Set(parentsByChild.keys())
  for (const relationship of document.relationships) {
    if (relationship.type !== 'marriage') continue
    marriedPersonIds.add(relationship.fromId)
    marriedPersonIds.add(relationship.toId)

    const canShareComponent = layoutMode === 'standard' ||
      !peopleWithParents.has(relationship.fromId) ||
      !peopleWithParents.has(relationship.toId)
    if (canShareComponent) union(relationship.fromId, relationship.toId)
  }

  if (layoutMode === 'standard') {
    for (const parentIds of parentsByChild.values()) {
      const [firstParent, ...otherParents] = [...parentIds]
      if (!firstParent) continue
      otherParents.forEach((parentId) => union(firstParent, parentId))
    }
  }

  const membersByRoot = new Map<string, string[]>()
  document.persons.forEach((person) => {
    const root = findRoot(person.id)
    const members = membersByRoot.get(root) ?? []
    members.push(person.id)
    membersByRoot.set(root, members)
  })

  const personById = new Map(document.persons.map((person) => [person.id, person]))
  const personOrder = new Map(document.persons.map((person, index) => [person.id, index]))
  const marriageDatesByPerson = selectEarliestKnownMarriageDates(document.relationships)
  const components = [...membersByRoot.entries()].map(([id, memberIds], order) => {
    const hasMarriage = memberIds.some((personId) => marriedPersonIds.has(personId))
    if (hasMarriage) {
      memberIds.sort((firstId, secondId) => {
        const firstGender = genderOrder(personById.get(firstId)?.gender ?? null)
        const secondGender = genderOrder(personById.get(secondId)?.gender ?? null)
        const firstMarriageDate = marriageDatesByPerson.get(firstId)
        const secondMarriageDate = marriageDatesByPerson.get(secondId)
        const marriageDateOrder = firstMarriageDate && !secondMarriageDate
          ? -1
          : !firstMarriageDate && secondMarriageDate
          ? 1
          : firstMarriageDate && secondMarriageDate
          ? compareKnownPartialDates(firstMarriageDate, secondMarriageDate)
          : 0

        return firstGender - secondGender ||
          marriageDateOrder ||
          (personOrder.get(firstId) ?? 0) - (personOrder.get(secondId) ?? 0)
      })
    }

    return {
      id,
      memberIds,
      order,
      layer: 0,
      hasMarriage,
    }
  })
  const componentByPerson = new Map<string, string>()
  components.forEach((component) => {
    component.memberIds.forEach((personId) => componentByPerson.set(personId, component.id))
  })

  return { components, componentByPerson }
}

const createFamilyComponentGraph = (
  document: LayoutDocument,
  layoutMode: FamilyLayoutMode = 'standard',
): FamilyComponentGraph => {
  const { components, componentByPerson } = createFamilyComponents(document, layoutMode)
  const parentComponents = new Map<string, Set<string>>()
  const childrenByComponent = new Map<string, Set<string>>()

  for (const relationship of document.relationships) {
    if (relationship.type !== 'parent-child') continue

    const parentComponent = componentByPerson.get(relationship.fromId)
    const childComponent = componentByPerson.get(relationship.toId)
    if (!parentComponent || !childComponent || parentComponent === childComponent) continue

    const parents = parentComponents.get(childComponent) ?? new Set<string>()
    parents.add(parentComponent)
    parentComponents.set(childComponent, parents)

    const children = childrenByComponent.get(parentComponent) ?? new Set<string>()
    children.add(childComponent)
    childrenByComponent.set(parentComponent, children)
  }

  return { components, componentByPerson, parentComponents, childrenByComponent }
}

const compareKnownPartialDates = (first: PartialDateParts, second: PartialDateParts): -1 | 0 | 1 => {
  if (first.year < second.year) return -1
  if (first.year > second.year) return 1

  for (const component of ['month', 'day'] as const) {
    const firstValue = first[component]
    const secondValue = second[component]
    if (firstValue === null || secondValue === null) {
      return 0
    }
    if (firstValue < secondValue) return -1
    if (firstValue > secondValue) return 1
  }

  return 0
}

const selectEarliestKnownBirthDate = (
  persons: readonly LayoutPerson[],
): PartialDateParts | undefined => {
  let earliestDate: PartialDateParts | undefined

  for (const person of persons) {
    const birthDate = parsePartialDate(person.birthYear)
    if (!birthDate) continue

    if (!earliestDate || compareKnownPartialDates(birthDate, earliestDate) === -1) {
      earliestDate = birthDate
    }
  }

  return earliestDate
}

const selectEarliestKnownMarriageDates = (
  relationships: readonly Relationship[],
): ReadonlyMap<string, PartialDateParts> => {
  const datesByPerson = new Map<string, PartialDateParts>()

  relationships.forEach((relationship) => {
    if (relationship.type !== 'marriage') return

    const marriageDate = parsePartialDate(relationship.startDate)
    if (!marriageDate) return

    for (const personId of [relationship.fromId, relationship.toId]) {
      const currentDate = datesByPerson.get(personId)
      if (!currentDate || compareKnownPartialDates(marriageDate, currentDate) === -1) {
        datesByPerson.set(personId, marriageDate)
      }
    }
  })

  return datesByPerson
}

const createWeakComponentGroups = (
  components: readonly FamilyComponent[],
  parentComponents: ReadonlyMap<string, ReadonlySet<string>>,
) => {
  const neighbours = new Map<string, Set<string>>()
  components.forEach((component) => neighbours.set(component.id, new Set()))

  for (const [childId, parentIds] of parentComponents) {
    for (const parentId of parentIds) {
      neighbours.get(childId)?.add(parentId)
      neighbours.get(parentId)?.add(childId)
    }
  }

  const groups: string[][] = []
  const visited = new Set<string>()
  for (const component of components) {
    if (visited.has(component.id)) continue

    const group: string[] = []
    const pending = [component.id]
    visited.add(component.id)
    while (pending.length > 0) {
      const currentId = pending.pop()
      if (!currentId) continue
      group.push(currentId)

      for (const neighbourId of neighbours.get(currentId) ?? []) {
        if (visited.has(neighbourId)) continue
        visited.add(neighbourId)
        pending.push(neighbourId)
      }
    }

    groups.push(group)
  }

  return groups
}

const assignComponentLayers = (
  document: LayoutDocument,
  graph: FamilyComponentGraph,
) => {
  const componentById = new Map(graph.components.map((component) => [component.id, component]))
  const weakGroups = createWeakComponentGroups(graph.components, graph.parentComponents)
  const rootComponentId = document.persons[0]
    ? graph.componentByPerson.get(document.persons[0].id)
    : undefined
  const componentOrder = new Map(graph.components.map((component) => [component.id, component.order]))

  const sortedComponents = (componentIds: Iterable<string>) =>
    [...componentIds].sort(
      (firstId, secondId) =>
        (componentOrder.get(firstId) ?? 0) - (componentOrder.get(secondId) ?? 0),
    )

  const topologicalOrder = (group: readonly string[]) => {
    const groupSet = new Set(group)
    const indegree = new Map(group.map((componentId) => [componentId, 0]))
    for (const componentId of group) {
      const parentIds = graph.parentComponents.get(componentId) ?? new Set<string>()
      indegree.set(
        componentId,
        [...parentIds].filter((parentId) => groupSet.has(parentId)).length,
      )
    }

    const pending = sortedComponents(group.filter((componentId) => indegree.get(componentId) === 0))
    const result: string[] = []
    while (pending.length > 0) {
      const currentId = pending.shift()
      if (!currentId) continue
      result.push(currentId)

      for (const childId of sortedComponents(graph.childrenByComponent.get(currentId) ?? [])) {
        if (!groupSet.has(childId)) continue
        const nextIndegree = (indegree.get(childId) ?? 0) - 1
        indegree.set(childId, nextIndegree)
        if (nextIndegree === 0) {
          pending.push(childId)
          pending.sort((firstId, secondId) =>
            (componentOrder.get(firstId) ?? 0) - (componentOrder.get(secondId) ?? 0),
          )
        }
      }
    }

    if (result.length < group.length) {
      const resultSet = new Set(result)
      result.push(...sortedComponents(group.filter((componentId) => !resultSet.has(componentId))))
    }
    return result
  }

  const neighbours = (componentId: string) => {
    const parentNeighbours = [...(graph.parentComponents.get(componentId) ?? [])].map((id) => ({
      id,
      offset: -1,
    }))
    const childNeighbours = [...(graph.childrenByComponent.get(componentId) ?? [])].map((id) => ({
      id,
      offset: 1,
    }))
    return [...parentNeighbours, ...childNeighbours].sort(
      (first, second) =>
        (componentOrder.get(first.id) ?? 0) - (componentOrder.get(second.id) ?? 0),
    )
  }

  for (const group of weakGroups) {
    const anchorId = group.includes(rootComponentId ?? '') ? rootComponentId : group[0]
    if (!anchorId) continue

    const layers = new Map<string, number>([[anchorId, 0]])
    const pending = [anchorId]
    for (let index = 0; index < pending.length; index += 1) {
      const currentId = pending[index]
      const currentLayer = layers.get(currentId) ?? 0
      for (const neighbour of neighbours(currentId)) {
        if (layers.has(neighbour.id)) continue
        layers.set(neighbour.id, currentLayer + neighbour.offset)
        pending.push(neighbour.id)
      }
    }

    const order = topologicalOrder(group)
    const ancestors = new Set<string>([anchorId])
    const ancestorPending = [anchorId]
    for (let index = 0; index < ancestorPending.length; index += 1) {
      const currentId = ancestorPending[index]
      for (const parentId of graph.parentComponents.get(currentId) ?? []) {
        if (ancestors.has(parentId)) continue
        ancestors.add(parentId)
        ancestorPending.push(parentId)
      }
    }

    // On the ancestor side, work backwards from the anchor so a longer path
    // gets compressed into a two-generation gap at the shorter branch.
    for (const childId of [...order].reverse()) {
      const childLayer = layers.get(childId)
      if (childLayer === undefined || !ancestors.has(childId)) continue

      for (const parentId of graph.parentComponents.get(childId) ?? []) {
        if (parentId === anchorId) continue
        const currentLayer = layers.get(parentId) ?? childLayer - 1
        layers.set(parentId, Math.min(currentLayer, childLayer - 1))
      }
    }

    // On the descendant and side-branch side, prefer the deepest parent path.
    // This makes the only unavoidable mismatch at a merge a gap of two.
    for (const childId of order) {
      if (childId === anchorId) continue
      const parentLayers = [...(graph.parentComponents.get(childId) ?? [])]
        .map((parentId) => layers.get(parentId))
        .filter((layer): layer is number => layer !== undefined)
      if (parentLayers.length === 0) continue

      const currentLayer = layers.get(childId) ?? 0
      layers.set(childId, Math.max(currentLayer, Math.max(...parentLayers) + 1))
    }

    group.forEach((componentId) => {
      const component = componentById.get(componentId)
      if (!component) return
      component.layer = layers.get(componentId) ?? 0
    })
  }
}

const createLayeredFamilyComponentGraph = (
  document: LayoutDocument,
  layoutMode: FamilyLayoutMode = 'standard',
) => {
  const graph = createFamilyComponentGraph(document, layoutMode)
  assignComponentLayers(document, graph)
  return graph
}

export const getPersonGenerations = (
  document: Pick<FamilyTreeDocument, 'persons' | 'relationships'>,
): ReadonlyMap<string, number> => {
  const graph = createLayeredFamilyComponentGraph(document)
  const generations = new Map<string, number>()

  graph.components.forEach((component) => {
    component.memberIds.forEach((personId) => {
      generations.set(personId, component.layer)
    })
  })

  return generations
}

interface ComponentInterval {
  left: number
  right: number
}

interface ComponentLayout {
  cacheId: number
  componentId: string
  childPlacements: Array<{
    layout: ComponentLayout
    xOffset: number
  }>
  intervalsByLayer: Map<number, ComponentInterval>
}

interface ComponentLayoutCache {
  layoutsByComponent: Map<string, Map<string, ComponentLayout>>
  nextLayoutId: number
}

type ComponentChildOrders = ReadonlyMap<string, readonly string[]>

interface ComponentChildOrderContext {
  layoutParentByChild: Map<string, string>
  layoutChildren: Map<string, string[]>
}

interface PreparedFamilyLayout {
  graph: FamilyComponentGraph
  childOrderContext: ComponentChildOrderContext
}

const createComponentChildOrderContext = (
  document: LayoutDocument,
  graph: FamilyComponentGraph,
): ComponentChildOrderContext => {
  const { components, parentComponents } = graph
  const componentById = new Map(components.map((component) => [component.id, component]))
  const personById = new Map(document.persons.map((person) => [person.id, person]))
  const childPersonsByParentComponent = new Map<string, Map<string, LayoutPerson[]>>()
  document.relationships.forEach((relationship) => {
    if (relationship.type !== 'parent-child') return

    const parentComponentId = graph.componentByPerson.get(relationship.fromId)
    const childComponentId = graph.componentByPerson.get(relationship.toId)
    const childPerson = personById.get(relationship.toId)
    if (!parentComponentId || !childComponentId || !childPerson) return

    const childrenByComponent =
      childPersonsByParentComponent.get(parentComponentId) ?? new Map<string, LayoutPerson[]>()
    const childPersons = childrenByComponent.get(childComponentId) ?? []
    if (!childPersons.some((person) => person.id === childPerson.id)) {
      childPersons.push(childPerson)
    }
    childrenByComponent.set(childComponentId, childPersons)
    childPersonsByParentComponent.set(parentComponentId, childrenByComponent)
  })

  const layoutParentByChild = new Map<string, string>()
  const layoutChildren = new Map<string, string[]>()
  components.forEach((component) => {
    const parentId = [...(parentComponents.get(component.id) ?? [])].sort(
      (firstId, secondId) =>
        (componentById.get(firstId)?.order ?? 0) - (componentById.get(secondId)?.order ?? 0),
    )[0]
    if (!parentId) return

    layoutParentByChild.set(component.id, parentId)
    const children = layoutChildren.get(parentId) ?? []
    children.push(component.id)
    layoutChildren.set(parentId, children)
  })

  layoutChildren.forEach((childIds, parentId) => {
    childIds.sort((firstId, secondId) => {
      const firstBirthDate = selectEarliestKnownBirthDate(
        childPersonsByParentComponent.get(parentId)?.get(firstId) ?? [],
      )
      const secondBirthDate = selectEarliestKnownBirthDate(
        childPersonsByParentComponent.get(parentId)?.get(secondId) ?? [],
      )

      if (firstBirthDate && !secondBirthDate) return -1
      if (!firstBirthDate && secondBirthDate) return 1

      return (firstBirthDate && secondBirthDate
        ? compareKnownPartialDates(firstBirthDate, secondBirthDate)
        : 0) ||
        (componentById.get(firstId)?.order ?? 0) - (componentById.get(secondId)?.order ?? 0)
    })
  })

  return { layoutParentByChild, layoutChildren }
}

const prepareFamilyLayout = (
  document: LayoutDocument,
  layoutMode: FamilyLayoutMode,
): PreparedFamilyLayout => {
  const graph = createLayeredFamilyComponentGraph(document, layoutMode)
  return {
    graph,
    childOrderContext: createComponentChildOrderContext(document, graph),
  }
}

const createGeneratedPositions = (
  document: LayoutDocument,
  childOrderOverrides?: ComponentChildOrders,
  layoutMode: FamilyLayoutMode = 'standard',
  preparedLayout?: PreparedFamilyLayout,
  sharedLayoutCache?: ComponentLayoutCache,
): Map<string, Position> => {
  const graph = preparedLayout?.graph ?? createLayeredFamilyComponentGraph(document, layoutMode)
  const { components, parentComponents, childrenByComponent } = graph
  if (components.length === 0) return new Map()

  const componentById = new Map(components.map((component) => [component.id, component]))
  const childOrderContext = preparedLayout?.childOrderContext ??
    createComponentChildOrderContext(document, graph)
  const { layoutParentByChild } = childOrderContext
  const getOrderedChildren = (parentId: string) => {
    const baselineChildren = childOrderContext.layoutChildren.get(parentId) ?? []
    const childOrder = childOrderOverrides?.get(parentId)
    if (!childOrder || childOrder === baselineChildren) return baselineChildren

    const baselineOrderIndex = new Map(
      baselineChildren.map((childId, index) => [childId, index]),
    )
    const childOrderIndex = new Map(childOrder.map((childId, index) => [childId, index]))
    return [...baselineChildren].sort((firstId, secondId) => {
      const firstOrder = childOrderIndex.get(firstId)
      const secondOrder = childOrderIndex.get(secondId)
      if (firstOrder !== undefined || secondOrder !== undefined) {
        if (firstOrder === undefined) return 1
        if (secondOrder === undefined) return -1
        if (firstOrder !== secondOrder) return firstOrder - secondOrder
      }
      return (baselineOrderIndex.get(firstId) ?? 0) - (baselineOrderIndex.get(secondId) ?? 0)
    })
  }

  const requiredShift = (
    occupied: ReadonlyMap<number, ComponentInterval>,
    layout: ComponentLayout,
    layerOffset: number,
  ) => {
    let shift = 0
    layout.intervalsByLayer.forEach((interval, relativeLayer) => {
      const occupiedInterval = occupied.get(layerOffset + relativeLayer)
      if (!occupiedInterval) return
      shift = Math.max(
        shift,
        occupiedInterval.right + COMPONENT_GAP - interval.left,
      )
    })
    return shift
  }

  const addIntervals = (
    occupied: Map<number, ComponentInterval>,
    layout: ComponentLayout,
    layerOffset: number,
    shift: number,
  ) => {
    layout.intervalsByLayer.forEach((interval, relativeLayer) => {
      const layer = layerOffset + relativeLayer
      const existing = occupied.get(layer)
      const left = interval.left + shift
      const right = interval.right + shift
      occupied.set(layer, existing
        ? { left: Math.min(existing.left, left), right: Math.max(existing.right, right) }
        : { left, right })
    })
  }

  const localLayoutCache = new Map<string, ComponentLayout>()
  const layoutCache = sharedLayoutCache ?? {
    layoutsByComponent: new Map<string, Map<string, ComponentLayout>>(),
    nextLayoutId: 0,
  }
  const createComponentLayout = (
    componentId: string,
    visiting: Set<string> = new Set(),
  ): ComponentLayout => {
    const cached = localLayoutCache.get(componentId)
    if (cached) return cached

    const component = componentById.get(componentId)
    if (!component) {
      const emptyLayout = {
        cacheId: -1,
        componentId,
        childPlacements: [],
        intervalsByLayer: new Map<number, ComponentInterval>(),
      }
      localLayoutCache.set(componentId, emptyLayout)
      return emptyLayout
    }
    if (visiting.has(componentId)) {
      return {
        cacheId: -1,
        componentId,
        childPlacements: [],
        intervalsByLayer: new Map([[
          0,
          { left: -componentWidth(component) / 2, right: componentWidth(component) / 2 },
        ]]),
      }
    }

    const nextVisiting = new Set(visiting)
    nextVisiting.add(componentId)
    const childLayouts: Array<{
      layout: ComponentLayout
      layerOffset: number
    }> = []

    for (const childId of getOrderedChildren(componentId)) {
      const child = componentById.get(childId)
      if (!child) continue

      const childLayout = createComponentLayout(childId, nextVisiting)
      childLayouts.push({
        layout: childLayout,
        layerOffset: child.layer - component.layer,
      })
    }

    const layoutKey = childLayouts.map(({ layout }) => layout.cacheId).join(',')
    const layoutsForComponent = layoutCache.layoutsByComponent.get(componentId)
    const cachedLayout = layoutsForComponent?.get(layoutKey)
    if (cachedLayout) {
      localLayoutCache.set(componentId, cachedLayout)
      return cachedLayout
    }

    const occupied = new Map<number, ComponentInterval>()
    const childPlacements: Array<{
      layout: ComponentLayout
      layerOffset: number
      shift: number
    }> = []
    const childRootCenters: number[] = []
    for (const { layout: childLayout, layerOffset } of childLayouts) {
      const shift = requiredShift(occupied, childLayout, layerOffset)
      childPlacements.push({ layout: childLayout, layerOffset, shift })
      childRootCenters.push(shift)
      addIntervals(occupied, childLayout, layerOffset, shift)
    }

    const parentCenter = childRootCenters.length > 0
      ? childRootCenters.reduce((sum, center) => sum + center, 0) / childRootCenters.length
      : ORIGIN_X
    const positionedChildren = childPlacements.map(({ layout, shift }) => ({
      layout,
      xOffset: shift - parentCenter,
    }))
    const intervalsByLayer = new Map<number, ComponentInterval>()
    childPlacements.forEach(({ layout, layerOffset, shift }) => {
      layout.intervalsByLayer.forEach((interval, relativeLayer) => {
        const layer = layerOffset + relativeLayer
        const left = interval.left + shift - parentCenter
        const right = interval.right + shift - parentCenter
        const existing = intervalsByLayer.get(layer)
        intervalsByLayer.set(layer, existing
          ? { left: Math.min(existing.left, left), right: Math.max(existing.right, right) }
          : { left, right })
      })
    })

    const width = componentWidth(component)
    const existingInterval = intervalsByLayer.get(0)
    const ownInterval = { left: -width / 2, right: width / 2 }
    intervalsByLayer.set(0, existingInterval
      ? {
          left: Math.min(existingInterval.left, ownInterval.left),
          right: Math.max(existingInterval.right, ownInterval.right),
        }
      : ownInterval)

    const layout: ComponentLayout = {
      cacheId: layoutCache.nextLayoutId++,
      componentId,
      childPlacements: positionedChildren,
      intervalsByLayer,
    }
    const layouts = layoutsForComponent ?? new Map<string, ComponentLayout>()
    layouts.set(layoutKey, layout)
    if (layouts.size > 2) {
      const oldestLayoutKey = layouts.keys().next().value
      if (oldestLayoutKey !== undefined) layouts.delete(oldestLayoutKey)
    }
    layoutCache.layoutsByComponent.set(componentId, layouts)
    localLayoutCache.set(componentId, layout)
    return layout
  }

  const rootIds = components
    .filter((component) => !layoutParentByChild.has(component.id))
    .sort((first, second) => first.order - second.order)
  const componentCenters = new Map<string, number>()
  const occupied = new Map<number, ComponentInterval>()
  const placedComponents = new Set<string>()
  const placeLayout = (layout: ComponentLayout, xOffset: number) => {
    if (placedComponents.has(layout.componentId)) return
    placedComponents.add(layout.componentId)
    componentCenters.set(layout.componentId, xOffset)
    layout.childPlacements.forEach(({ layout: childLayout, xOffset: childOffset }) => {
      placeLayout(childLayout, xOffset + childOffset)
    })
  }
  const placeRoot = (rootId: string) => {
    if (placedComponents.has(rootId)) return
    const root = componentById.get(rootId)
    if (!root) return

    const layout = createComponentLayout(rootId)
    const shift = requiredShift(occupied, layout, root.layer)
    placeLayout(layout, shift)
    addIntervals(occupied, layout, root.layer, shift)
  }
  rootIds.forEach((root) => placeRoot(root.id))
  components.forEach((component) => placeRoot(component.id))

  const positions = new Map<string, Position>()
  components.forEach((component) => {
    const center = componentCenters.get(component.id) ?? ORIGIN_X
    const width = componentWidth(component)
    const left = center - width / 2
    component.memberIds.forEach((personId, index) => {
      positions.set(personId, {
        x: Math.round(left + index * (NODE_WIDTH + PARTNER_GAP)),
        y: ORIGIN_Y + component.layer * GENERATION_GAP,
      })
    })
  })

  const positionValues = [...positions.values()]
  if (positionValues.length > 0) {
    const leftEdge = Math.min(...positionValues.map((position) => position.x))
    const rightEdge = Math.max(...positionValues.map((position) => position.x + NODE_WIDTH))
    const layoutCenter = (leftEdge + rightEdge) / 2
    positions.forEach((position, personId) => {
      positions.set(personId, {
        ...position,
        x: Math.round(position.x - layoutCenter),
      })
    })
  }

  return positions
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
    originPlace: person.originPlace?.trim(),
    occupation: person.occupation?.trim(),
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
  const highlighted = selection?.type === 'person' &&
    (selection.id === endpoints.source || selection.id === endpoints.target)
  const emphasized = selected || highlighted
  const comment = relationship.comment?.trim() || undefined
  const edgeColor = emphasized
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
      strokeWidth: emphasized ? 4 : 2.2,
      ...(isInferred ? { strokeDasharray: '7 5' } : {}),
    },
    data: {
      relationshipId: relationship.id,
      ...(highlighted ? { highlighted: true } : {}),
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

interface FamilyProjectionContext {
  visibleDocument: FamilyTreeDocument
  groups: ChildGroup[]
  groupByChildId: Map<string, string>
  displayPersons: LayoutPerson[]
  displayRelationships: Relationship[]
}

const createFamilyProjectionContext = (
  document: FamilyTreeDocument,
  viewOptions: GraphViewOptions,
  activeGroups: readonly ChildGroup[],
): FamilyProjectionContext => {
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

  return {
    visibleDocument,
    groups,
    groupByChildId,
    displayPersons,
    displayRelationships,
  }
}

const projectFamilyTreeFromContext = (
  document: FamilyTreeDocument,
  context: FamilyProjectionContext,
  selection: GraphSelection,
  positionOverrides: ReadonlyMap<string, Position>,
  viewOptions: GraphViewOptions,
  childOrderOverrides?: ComponentChildOrders,
  layoutMode: FamilyLayoutMode = 'standard',
  preparedLayout?: PreparedFamilyLayout,
  generatedPositions?: ReadonlyMap<string, Position>,
): GraphProjection => {
  const { visibleDocument, groups, groupByChildId, displayPersons, displayRelationships } = context
  const commonChildIds = selection?.type === 'relationship'
    ? new Set(findCommonChildren(document, selection.id))
    : new Set<string>()
  const positions = generatedPositions ?? createGeneratedPositions(
    { persons: displayPersons, relationships: displayRelationships },
    childOrderOverrides,
    layoutMode,
    preparedLayout,
  )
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

export const createFamilyTreeProjector = (
  document: FamilyTreeDocument,
  viewOptions: GraphViewOptions = {},
  activeGroups: readonly ChildGroup[] = [],
) => {
  const context = createFamilyProjectionContext(document, viewOptions, activeGroups)
  const positions = createGeneratedPositions({
    persons: context.displayPersons,
    relationships: context.displayRelationships,
  })

  return (
    selection?: GraphSelection,
    positionOverrides: ReadonlyMap<string, Position> = new Map(),
  ): GraphProjection => projectFamilyTreeFromContext(
    document,
    context,
    selection,
    positionOverrides,
    viewOptions,
    undefined,
    'standard',
    undefined,
    positions,
  )
}

const compactGenerationLayers = ({ components, childrenByComponent }: FamilyComponentGraph) => {
  const byId = new Map(components.map((component) => [component.id, component]))
  const neighbours = new Map(components.map((component) => [
    component, [] as { component: FamilyComponent; direction: -1 | 1 }[],
  ]))
  for (const parent of components) {
    for (const childId of childrenByComponent.get(parent.id) ?? []) {
      const child = byId.get(childId)!
      neighbours.get(parent)!.push({ component: child, direction: 1 })
      neighbours.get(child)!.push({ component: parent, direction: -1 })
    }
  }

  let moved: boolean
  do {
    moved = false
    const unseen = new Set(components)
    for (const start of unseen) {
      // Keep each already-adjacent branch intact while moving it towards the next branch.
      const branch = new Set([start])
      for (const current of branch) {
        unseen.delete(current)
        for (const { component, direction } of neighbours.get(current)!) {
          if (unseen.has(component) && (component.layer - current.layer) * direction === 1) {
            branch.add(component)
          }
        }
      }

      let incoming = 0
      let outgoing = 0
      let firstShift = -Infinity
      let lastShift = Infinity
      for (const current of branch) {
        for (const { component, direction } of neighbours.get(current)!) {
          if (branch.has(component)) continue
          const slack = (component.layer - current.layer) * direction - 1
          if (direction < 0) {
            incoming += 1
            firstShift = Math.max(firstShift, -slack)
          } else {
            outgoing += 1
            lastShift = Math.min(lastShift, slack)
          }
          // A branch moved earlier in this pass may now be adjacent.
          if (slack === 0) {
            firstShift = Math.max(firstShift, 0)
            lastShift = Math.min(lastShift, 0)
          }
        }
      }

      if (firstShift > lastShift || incoming === outgoing) continue
      const shift = outgoing > incoming ? lastShift : firstShift
      if (shift === 0) continue
      for (const current of branch) current.layer += shift
      moved = true
    }
  } while (moved)
}

interface GenerationGroup {
  layer: number
  people: Person[]
  childrenByLayer: Map<number, string[]>
}

const orderGenerationGroups = (rows: GenerationGroup[][]) => {
  const position = new Map<string, number>()

  // Finish each younger row before using its children's positions to order their parents.
  for (let rowIndex = rows.length - 1; rowIndex >= 0; rowIndex -= 1) {
    const row = rows[rowIndex]
    const anchored = row.flatMap((group) => {
      const children = [...group.childrenByLayer.values()].flat()
        .map((id) => position.get(id)!).sort((first, second) => first - second)
      if (children.length === 0) return []
      const middle = (children.length - 1) / 2
      return [{
        group,
        first: children[0],
        last: children.at(-1)!,
        median: (children[Math.floor(middle)] + children[Math.ceil(middle)]) / 2,
      }]
    }).sort((first, second) => first.median - second.median)

    // Shared descendants can interleave ranges. Improve those cases using only
    // links to the rows already placed below, leaving separate branches ordered.
    let swapped: boolean
    do {
      swapped = false
      for (let index = 1; index < anchored.length; index += 1) {
        const left = anchored[index - 1]
        const right = anchored[index]
        if (left.last <= right.first || right.last <= left.first) continue
        if (generationCrossingsRemoved(left.group, right.group, position) <= 0) continue
        anchored[index - 1] = right
        anchored[index] = left
        swapped = true
      }
    } while (swapped)

    let anchoredIndex = 0
    for (let index = 0; index < row.length; index += 1) {
      if (row[index].childrenByLayer.size > 0) row[index] = anchored[anchoredIndex++].group
    }
    const people = row.flatMap((group) => group.people)
    people.forEach((person, index) => position.set(person.id, (index + 0.5) / people.length))
  }
}

const generationCrossingsRemoved = (
  left: GenerationGroup,
  right: GenerationGroup,
  position: ReadonlyMap<string, number>,
) => {
  let difference = 0
  for (const [layer, leftChildren] of left.childrenByLayer) {
    const rightChildren = right.childrenByLayer.get(layer)
    if (!rightChildren) continue
    const orderedRight = rightChildren.map((id) => position.get(id)!).sort((first, second) => first - second)
    const orderedLeft = leftChildren.map((id) => position.get(id)!).sort((first, second) => first - second)
    let before = 0
    let through = 0
    for (const x of orderedLeft) {
      while (before < orderedRight.length && orderedRight[before] < x) before += 1
      through = Math.max(through, before)
      while (through < orderedRight.length && orderedRight[through] === x) through += 1
      difference += before - (orderedRight.length - through)
    }
  }
  return difference
}

export const createGenerationTreeProjector = (
  document: FamilyTreeDocument,
  fullDocument = document,
) => {
  const graph = createLayeredFamilyComponentGraph(fullDocument)
  compactGenerationLayers(graph)
  const layerByGroup = new Map(graph.components.map(({ id, layer }) => [id, layer]))
  const positions = createGeneratedPositions(document)
  const groups = new Map<string, GenerationGroup>()
  const groupByPerson = new Map<string, GenerationGroup>()
  const groupsByGeneration = new Map<number, GenerationGroup[]>()
  const orderedPeople = [...document.persons].sort(
    (first, second) => (positions.get(first.id)?.x ?? 0) - (positions.get(second.id)?.x ?? 0),
  )
  for (const person of orderedPeople) {
    const groupId = graph.componentByPerson.get(person.id) ?? person.id
    let group = groups.get(groupId)
    if (!group) {
      const layer = layerByGroup.get(groupId) ?? 0
      group = { layer, people: [], childrenByLayer: new Map() }
      groups.set(groupId, group)
      const row = groupsByGeneration.get(layer) ?? []
      row.push(group)
      groupsByGeneration.set(layer, row)
    }
    group.people.push(person)
    groupByPerson.set(person.id, group)
  }

  for (const relationship of document.relationships) {
    if (relationship.type !== 'parent-child') continue
    const parent = groupByPerson.get(relationship.fromId)
    const child = groupByPerson.get(relationship.toId)
    if (!parent || !child || parent.layer >= child.layer) continue
    const children = parent.childrenByLayer.get(child.layer) ?? []
    children.push(relationship.toId)
    parent.childrenByLayer.set(child.layer, children)
  }
  const groupRows = [...groupsByGeneration.entries()]
    .sort(([first], [second]) => first - second)
    .map(([, row]) => row)
  orderGenerationGroups(groupRows)
  const rows = groupRows.map((row) => row.flatMap(({ people }) => people))
  const largestRow = rows.reduce((largest, row) => Math.max(largest, row.length), 0)
  const edges = document.relationships.map((relationship) => projectRelationship(relationship, undefined))

  return (viewportWidth: number, selection: GraphSelection) => {
    // Keep room for measured card geometry in world units, even on subpixel rows.
    const width = Math.max(viewportWidth, largestRow * 16)
    const zoom = viewportWidth / width
    let y = 24 / zoom
    let previousCardHeight = 0
    const nodes = rows.flatMap((row) => {
      const slotWidth = width / row.length
      const scale = Math.min(1 / zoom, (slotWidth * 0.9) / NODE_WIDTH)
      const cardWidth = NODE_WIDTH * scale
      const cardHeight = GENERATION_CARD_HEIGHT * scale
      y += Math.min(previousCardHeight, cardHeight) / 2
      const rowNodes = row.map((person, index): GenerationGraphNode => {
        const node = projectPerson(person, {
          x: slotWidth * (index + 0.5) - cardWidth / 2,
          y,
        }, selection, false)
        return {
          ...node,
          data: { ...node.data, generationScale: scale },
          width: cardWidth,
          height: cardHeight,
          ariaLabel: node.data.label,
        }
      })
      y += cardHeight
      previousCardHeight = cardHeight
      return rowNodes
    })
    const smallestWidth = Math.min(NODE_WIDTH, (width / Math.max(1, largestRow)) * 0.9)
    const maxZoom = Math.max(
      4 * NODE_WIDTH / smallestWidth,
      GENERATION_TRANSFORM_COORDINATE_LIMIT / Math.max(width, y),
    )
    const scales = new Map(nodes.map(({ id, data }) => [id, data.generationScale]))
    const scaledEdges = edges.map((edge) => {
      const scale = Math.min(scales.get(edge.source) ?? 1, scales.get(edge.target) ?? 1)
      return {
        ...edge,
        type: 'generation',
        selectable: false,
        data: { ...edge.data!, generationScale: scale },
        style: {
          ...edge.style,
          strokeWidth: 2.2 * scale,
          ...(edge.style?.strokeDasharray ? { strokeDasharray: `${7 * scale} ${5 * scale}` } : {}),
        },
      }
    })
    return { nodes, edges: scaledEdges, zoom, maxZoom }
  }
}

export const projectFamilyTree = (
  document: FamilyTreeDocument,
  selection?: GraphSelection,
  positionOverrides: ReadonlyMap<string, Position> = new Map(),
  viewOptions: GraphViewOptions = {},
  activeGroups: readonly ChildGroup[] = [],
): GraphProjection => createFamilyTreeProjector(
  document,
  viewOptions,
  activeGroups,
)(selection, positionOverrides)

interface MarriageSiblingGroup {
  marriageId: string
  parentComponentId: string
  childComponentIds: string[]
}

interface MarriageNodePlacement {
  id: string
  center: Position
}

const marriageLayoutNodeId = (marriageId: string) => 'marriage-layout:' + marriageId
const marriageLayoutNodeSize = 24
const childGroupNodeHeight = 72
const personNodeHeight = 88

const layoutNodeDimensions = (
  node: Node<PersonNodeData> | Node<ChildGroupNodeData> | Node<MarriageNodeData>,
) => ({
  width: node.type === 'marriage' ? marriageLayoutNodeSize : NODE_WIDTH,
  height: node.type === 'marriage'
    ? marriageLayoutNodeSize
    : node.type === 'child-group' ? childGroupNodeHeight : personNodeHeight,
})

const layoutNodeCenter = (
  node: Node<PersonNodeData> | Node<ChildGroupNodeData> | Node<MarriageNodeData>,
): Position => {
  const { width, height } = layoutNodeDimensions(node)
  return {
    x: node.position.x + width / 2,
    y: node.position.y + height / 2,
  }
}

interface BaseLayoutGeometry {
  id: string
  center: Position
  width: number
  height: number
}

const createMarriageNodeCenter = (
  firstNodeId: string,
  secondNodeId: string,
  baseGeometry: readonly BaseLayoutGeometry[],
  geometryById: ReadonlyMap<string, BaseLayoutGeometry>,
): Position | null => {
  const first = geometryById.get(firstNodeId)
  const second = geometryById.get(secondNodeId)
  if (!first || !second) return null

  const center = {
    x: (first.center.x + second.center.x) / 2,
    y: (first.center.y + second.center.y) / 2,
  }
  const endpointIds = new Set([firstNodeId, secondNodeId])
  baseGeometry.forEach((blocker) => {
    if (endpointIds.has(blocker.id) && firstNodeId !== secondNodeId) return

    const overlapsHorizontally = Math.abs(center.x - blocker.center.x) <
      (marriageLayoutNodeSize + blocker.width) / 2
    const overlapsVertically = Math.abs(center.y - blocker.center.y) <
      (marriageLayoutNodeSize + blocker.height) / 2
    if (overlapsHorizontally && overlapsVertically) {
      center.y = Math.max(
        center.y,
        blocker.center.y + blocker.height / 2 + marriageLayoutNodeSize / 2 + 2,
      )
    }
  })
  return center
}

const renderedMarriageNodeCenter = (center: Position): Position => ({
  x: Math.round(center.x - marriageLayoutNodeSize / 2) + marriageLayoutNodeSize / 2,
  y: Math.round(center.y - marriageLayoutNodeSize / 2) + marriageLayoutNodeSize / 2,
})

const createMarriageSiblingGroups = (
  visibleDocument: FamilyTreeDocument,
  groupByChildId: ReadonlyMap<string, string>,
  layoutDocument: LayoutDocument,
): {
  childOrders: Map<string, string[]>
  groups: MarriageSiblingGroup[]
  componentKeyById: Map<string, string>
  preparedLayout: PreparedFamilyLayout
} => {
  const preparedLayout = prepareFamilyLayout(layoutDocument, 'spouses-under-parents')
  const { graph } = preparedLayout
  const { layoutParentByChild, layoutChildren } = preparedLayout.childOrderContext
  const personIndexById = new Map(layoutDocument.persons.map((person, index) => [person.id, index]))
  const componentKeyById = new Map(
    graph.components.map((component) => [
      component.id,
      component.memberIds
        .map((personId) => personIndexById.get(personId))
        .filter((index): index is number => index !== undefined)
        .sort((first, second) => first - second)
        .join(','),
    ]),
  )
  const childOrders = new Map(layoutChildren)
  const groups: MarriageSiblingGroup[] = []

  for (const marriage of visibleDocument.relationships) {
    if (marriage.type !== 'marriage') continue

    const siblingComponents = new Set(
      findCommonChildren(visibleDocument, marriage.id)
        .map((childId) => groupByChildId.get(childId) ?? childId)
        .map((childId) => graph.componentByPerson.get(childId))
        .filter((componentId): componentId is string => Boolean(componentId)),
    )

    const siblingsByParent = new Map<string, Set<string>>()
    siblingComponents.forEach((childComponentId) => {
      const parentComponentId = layoutParentByChild.get(childComponentId)
      if (!parentComponentId) return

      const siblings = siblingsByParent.get(parentComponentId) ?? new Set<string>()
      siblings.add(childComponentId)
      siblingsByParent.set(parentComponentId, siblings)
    })

    siblingsByParent.forEach((siblings, parentComponentId) => {
      const orderedSiblings = (childOrders.get(parentComponentId) ?? [])
        .filter((childId) => siblings.has(childId))
      if (orderedSiblings.length > 1) {
        groups.push({ marriageId: marriage.id, parentComponentId, childComponentIds: orderedSiblings })
      }
    })
  }

  return { childOrders, groups, componentKeyById, preparedLayout }
}

const marriageLayoutGraphSignature = (
  layoutDocument: LayoutDocument,
  childGroupIds: ReadonlySet<string>,
) => {
  const personIndexById = new Map(layoutDocument.persons.map((person, index) => [person.id, index]))
  const edges: Array<[Relationship['type'], number, number]> = []

  for (const relationship of layoutDocument.relationships) {
    const from = personIndexById.get(relationship.fromId)
    const to = personIndexById.get(relationship.toId)
    if (from === undefined || to === undefined) continue

    const [source, target] = relationship.type === 'marriage' && from > to
      ? [to, from]
      : [from, to]
    edges.push([relationship.type, source, target])
  }

  edges.sort((first, second) =>
    first[0].localeCompare(second[0]) || first[1] - second[1] || first[2] - second[2],
  )

  return JSON.stringify({
    nodes: layoutDocument.persons.map((person) =>
      childGroupIds.has(person.id) ? 'child-group' : 'person',
    ),
    edges,
  })
}

const serializeComponentOrders = (
  orders: ComponentChildOrders,
  componentKeyById: ReadonlyMap<string, string>,
): CachedComponentOrder[] => [...orders]
  .map(([parentId, childIds]) => ({
    parent: componentKeyById.get(parentId) ?? '',
    children: childIds.map((childId) => componentKeyById.get(childId) ?? ''),
  }))
  .sort((first, second) => first.parent.localeCompare(second.parent))

const restoreComponentOrders = (
  cachedOrders: readonly CachedComponentOrder[],
  baselineOrders: ComponentChildOrders,
  componentKeyById: ReadonlyMap<string, string>,
): Map<string, string[]> | null => {
  if (cachedOrders.length !== baselineOrders.size) return null

  const componentIdByKey = new Map(
    [...componentKeyById].map(([componentId, key]) => [key, componentId]),
  )
  const restoredOrders = new Map<string, string[]>()
  const seenParents = new Set<string>()

  for (const cached of cachedOrders) {
    if (
      !cached ||
      typeof cached.parent !== 'string' ||
      !Array.isArray(cached.children) ||
      !cached.children.every((key) => typeof key === 'string') ||
      seenParents.has(cached.parent)
    ) {
      return null
    }

    const parentId = componentIdByKey.get(cached.parent)
    const baselineChildren = parentId ? baselineOrders.get(parentId) : undefined
    if (!parentId || !baselineChildren || cached.children.length !== baselineChildren.length) {
      return null
    }

    const expectedChildKeys = baselineChildren.map((childId) => componentKeyById.get(childId))
    if (expectedChildKeys.some((key) => key === undefined)) return null
    const expected = new Set(expectedChildKeys)
    if (
      expected.size !== cached.children.length ||
      cached.children.some((key) => !expected.has(key))
    ) {
      return null
    }

    const childIds = cached.children.map((key) => componentIdByKey.get(key))
    if (childIds.some((childId) => childId === undefined)) return null
    restoredOrders.set(parentId, childIds as string[])
    seenParents.add(cached.parent)
  }

  return restoredOrders.size === baselineOrders.size ? restoredOrders : null
}

const createMarriageGraphProjection = (
  baseProjection: GraphProjection,
  visibleDocument: FamilyTreeDocument,
  groupByChildId: ReadonlyMap<string, string>,
): MarriageLayoutProjection => {
  const baseNodes: Array<Node<PersonNodeData> | Node<ChildGroupNodeData>> =
    baseProjection.nodes.map((node) => {
      if (!('personId' in node.data)) return node
      return {
        ...node,
        data: { ...node.data, useMarriageHandles: true },
      } as Node<PersonNodeData>
    })
  const baseNodeById = new Map(baseNodes.map((node) => [node.id, node]))
  const baseGeometry = baseNodes.map((node) => ({
    id: node.id,
    center: layoutNodeCenter(node),
    ...layoutNodeDimensions(node),
  }))
  const geometryById = new Map(baseGeometry.map((geometry) => [geometry.id, geometry]))
  const personById = new Map(visibleDocument.persons.map((person) => [person.id, person]))
  const marriageNodes: Array<Node<MarriageNodeData>> = []
  const marriagePlacements = new Map<string, MarriageNodePlacement>()
  const marriages = visibleDocument.relationships.filter(
    (relationship) => relationship.type === 'marriage',
  )

  marriages.forEach((marriage) => {
    const firstNodeId = groupByChildId.get(marriage.fromId) ?? marriage.fromId
    const secondNodeId = groupByChildId.get(marriage.toId) ?? marriage.toId
    const firstNode = baseNodeById.get(firstNodeId)
    const secondNode = baseNodeById.get(secondNodeId)
    if (!firstNode || !secondNode) return

    const center = createMarriageNodeCenter(
      firstNodeId,
      secondNodeId,
      baseGeometry,
      geometryById,
    )
    if (!center) return
    const id = marriageLayoutNodeId(marriage.id)
    const nodeCenter = renderedMarriageNodeCenter(center)
    const firstPerson = personById.get(marriage.fromId)
    const secondPerson = personById.get(marriage.toId)
    const firstName = firstPerson ? firstPerson.firstName + ' ' + firstPerson.lastName : 'Unbekannt'
    const secondName = secondPerson ? secondPerson.firstName + ' ' + secondPerson.lastName : 'Unbekannt'
    const date = marriage.startDate ? ' · ' + marriage.startDate : ''
    marriageNodes.push({
      id,
      type: 'marriage',
      position: {
        x: nodeCenter.x - marriageLayoutNodeSize / 2,
        y: nodeCenter.y - marriageLayoutNodeSize / 2,
      },
      data: {
        marriageId: marriage.id,
        label: '⚭',
        title: firstName + ' & ' + secondName + date,
      },
    })
    marriagePlacements.set(marriage.id, { id, center })
  })

  const parentsByChild = new Map<string, Set<string>>()
  const childrenByParent = new Map<string, Set<string>>()
  const parentRelationshipsByChild = new Map<string, Map<string, Relationship>>()
  visibleDocument.relationships.forEach((relationship) => {
    if (relationship.type !== 'parent-child') return

    const parents = parentsByChild.get(relationship.toId) ?? new Set<string>()
    parents.add(relationship.fromId)
    parentsByChild.set(relationship.toId, parents)

    const children = childrenByParent.get(relationship.fromId) ?? new Set<string>()
    children.add(relationship.toId)
    childrenByParent.set(relationship.fromId, children)

    const relationshipsByParent = parentRelationshipsByChild.get(relationship.toId) ??
      new Map<string, Relationship>()
    relationshipsByParent.set(relationship.fromId, relationship)
    parentRelationshipsByChild.set(relationship.toId, relationshipsByParent)
  })

  const representedParentsByChild = new Map<string, Set<string>>()
  const unionChildren = new Map<string, Map<string, string[]>>()
  marriages.forEach((marriage) => {
    const placement = marriagePlacements.get(marriage.id)
    if (!placement) return

    const firstChildren = childrenByParent.get(marriage.fromId) ?? new Set<string>()
    const sharedChildren = [...firstChildren].filter((childId) =>
      parentsByChild.get(childId)?.has(marriage.toId),
    )
    const displayedChildren = unionChildren.get(marriage.id) ?? new Map<string, string[]>()

    sharedChildren.forEach((childId) => {
      const representedParents = representedParentsByChild.get(childId) ?? new Set<string>()
      representedParents.add(marriage.fromId)
      representedParents.add(marriage.toId)
      representedParentsByChild.set(childId, representedParents)
      const targetId = groupByChildId.get(childId) ?? childId
      const childIdsForTarget = displayedChildren.get(targetId) ?? []
      childIdsForTarget.push(childId)
      displayedChildren.set(targetId, childIdsForTarget)
    })
    unionChildren.set(marriage.id, displayedChildren)
  })

  const marriageEdges: Edge<RelationshipEdgeData>[] = []
  marriages.forEach((marriage) => {
    const placement = marriagePlacements.get(marriage.id)
    if (!placement) return

    const spouseIds = [marriage.fromId, marriage.toId]
    spouseIds.forEach((spouseId, spouseIndex) => {
      const sourceId = groupByChildId.get(spouseId) ?? spouseId
      const sourceNode = baseNodeById.get(sourceId)
      if (!sourceNode) return

      const sourceCenter = layoutNodeCenter(sourceNode)
      const spouseIsLeft = sourceCenter.x < placement.center.x ||
        (sourceCenter.x === placement.center.x && spouseIndex === 0)
      const sourceHandle = sourceNode.type === 'person'
        ? spouseIsLeft
          ? marriageLayoutHandleIds.personMarriageRight
          : marriageLayoutHandleIds.personMarriageLeft
        : relationshipHandleIds.marriageSide
      const edge = projectRelationship(marriage, undefined, {
        source: sourceId,
        target: placement.id,
      })
      marriageEdges.push({
        ...edge,
        id: 'marriage-layout-spouse:' + marriage.id + ':' + spouseIndex,
        sourceHandle,
        targetHandle: spouseIsLeft
          ? marriageLayoutHandleIds.marriagePartnerLeft
          : marriageLayoutHandleIds.marriagePartnerRight,
        label: '',
      })
    })
  })

  const unionChildEdges: Edge<RelationshipEdgeData>[] = []
  marriages.forEach((marriage) => {
    const placement = marriagePlacements.get(marriage.id)
    if (!placement) return

    const children = unionChildren.get(marriage.id) ?? new Map<string, string[]>()
    for (const [targetId, childIds] of children) {
      const childId = childIds[0]
      if (!childId) continue

      const pairRelationships = childIds.flatMap((matchedChildId) => {
        const sourceRelationships = parentRelationshipsByChild.get(matchedChildId)
        return [sourceRelationships?.get(marriage.fromId), sourceRelationships?.get(marriage.toId)]
          .filter((relationship): relationship is Relationship => Boolean(relationship))
      })
      if (pairRelationships.length < 2) continue

      const inferredRelationship = pairRelationships.find(
        (relationship) => relationship.status === 'inferred',
      )
      const representative = inferredRelationship ?? pairRelationships[0]
      if (!representative) continue
      const isInferred = pairRelationships.some((relationship) => relationship.status === 'inferred')
      const isAutomaticallyInferred = pairRelationships.some(
        (relationship) => getRelationshipOrigin(relationship) === 'automatic-inference',
      )
      const syntheticRelationship: Relationship = {
        ...representative,
        id: 'marriage-layout-child:' + marriage.id + ':' + targetId,
        type: 'parent-child',
        fromId: marriage.fromId,
        toId: childId,
        status: isInferred ? 'inferred' : 'explicit',
        origin: isAutomaticallyInferred ? 'automatic-inference' : representative.origin,
      }
      const edge = projectRelationship(syntheticRelationship, undefined, {
        source: placement.id,
        target: targetId,
      })
      unionChildEdges.push({
        ...edge,
        data: {
          ...edge.data!,
          relationshipId: representative.id,
          representedRelationshipIds: pairRelationships.map((relationship) => relationship.id),
        },
        sourceHandle: marriageLayoutHandleIds.marriageChildren,
        targetHandle: relationshipHandleIds.childTarget,
      })
    }
  })

  const relationshipById = new Map(visibleDocument.relationships.map((relationship) => [
    relationship.id,
    relationship,
  ]))
  const directParentEdges = baseProjection.edges.filter((edge) => {
    if (edge.data?.relationshipType !== 'parent-child') return false
    const relationship = relationshipById.get(edge.data.relationshipId)
    return Boolean(
      relationship && !representedParentsByChild.get(relationship.toId)?.has(relationship.fromId),
    )
  })

  return {
    nodes: [...baseNodes, ...marriageNodes],
    edges: [...marriageEdges, ...directParentEdges, ...unionChildEdges],
    fitViewOptions: { ...baseProjection.fitViewOptions },
  }
}

export const projectFamilyTreeWithSpousesUnderParents = (
  document: FamilyTreeDocument,
  selection?: GraphSelection,
  positionOverrides: ReadonlyMap<string, Position> = new Map(),
  viewOptions: GraphViewOptions = {},
  activeGroups: readonly ChildGroup[] = [],
): MarriageLayoutProjection => {
  const context = createFamilyProjectionContext(document, viewOptions, activeGroups)
  const baseProjection = projectFamilyTreeFromContext(
    document,
    context,
    selection,
    positionOverrides,
    viewOptions,
    undefined,
    'spouses-under-parents',
  )

  return createMarriageGraphProjection(
    baseProjection,
    context.visibleDocument,
    context.groupByChildId,
  )
}

const marriageLayoutEdgeLength = (projection: MarriageLayoutProjection) => {
  const centers = new Map(projection.nodes.map((node) => [node.id, layoutNodeCenter(node)]))
  return projection.edges.reduce((length, edge) => {
    const source = centers.get(edge.source)
    const target = centers.get(edge.target)
    if (!source || !target) return length
    return length + Math.hypot(target.x - source.x, target.y - source.y)
  }, 0)
}

const createMarriageLayoutScorer = (
  projection: MarriageLayoutProjection,
  visibleDocument: FamilyTreeDocument,
  groupByChildId: ReadonlyMap<string, string>,
) => {
  const baseNodes = projection.nodes.filter((node) => node.type !== 'marriage')
  const marriageNodes = projection.nodes.filter(
    (node): node is Node<MarriageNodeData> => node.type === 'marriage',
  )
  const relationshipsById = new Map(
    visibleDocument.relationships.map((relationship) => [relationship.id, relationship]),
  )

  return (positions: ReadonlyMap<string, Position>) => {
    const baseGeometry = baseNodes.map((node) => {
      const { width, height } = layoutNodeDimensions(node)
      const position = positions.get(node.id) ?? { x: 120, y: 80 }
      return {
        id: node.id,
        center: {
          x: position.x + width / 2,
          y: position.y + height / 2,
        },
        width,
        height,
      }
    })
    const geometryById = new Map(baseGeometry.map((geometry) => [geometry.id, geometry]))
    const centers = new Map(
      baseGeometry.map((geometry) => [geometry.id, geometry.center]),
    )

    marriageNodes.forEach((node) => {
      const marriage = relationshipsById.get(node.data.marriageId)
      if (!marriage || marriage.type !== 'marriage') return

      const firstNodeId = groupByChildId.get(marriage.fromId) ?? marriage.fromId
      const secondNodeId = groupByChildId.get(marriage.toId) ?? marriage.toId
      const center = createMarriageNodeCenter(
        firstNodeId,
        secondNodeId,
        baseGeometry,
        geometryById,
      )
      if (center) centers.set(node.id, renderedMarriageNodeCenter(center))
    })

    return projection.edges.reduce((length, edge) => {
      const source = centers.get(edge.source)
      const target = centers.get(edge.target)
      if (!source || !target) return length
      return length + Math.hypot(target.x - source.x, target.y - source.y)
    }, 0)
  }
}

const createComponentBarycenters = (
  projection: MarriageLayoutProjection,
  graph: FamilyComponentGraph,
  groupByChildId: ReadonlyMap<string, string>,
) => {
  const centersByNodeId = new Map(projection.nodes.map((node) => [node.id, layoutNodeCenter(node)]))
  const neighborPositions = new Map<string, { sum: number; count: number }>()
  const addNeighborPosition = (nodeId: string, x: number) => {
    const current = neighborPositions.get(nodeId) ?? { sum: 0, count: 0 }
    current.sum += x
    current.count += 1
    neighborPositions.set(nodeId, current)
  }

  projection.edges.forEach((edge) => {
    const source = centersByNodeId.get(edge.source)
    const target = centersByNodeId.get(edge.target)
    if (!source || !target) return
    addNeighborPosition(edge.source, target.x)
    addNeighborPosition(edge.target, source.x)
  })

  return new Map(graph.components.map((component) => {
    const nodeIds = new Set(
      component.memberIds.map((personId) => groupByChildId.get(personId) ?? personId),
    )
    let neighborSum = 0
    let neighborCount = 0
    let centerSum = 0
    let centerCount = 0

    nodeIds.forEach((nodeId) => {
      const center = centersByNodeId.get(nodeId)
      if (center) {
        centerSum += center.x
        centerCount += 1
      }

      const neighbors = neighborPositions.get(nodeId)
      if (neighbors) {
        neighborSum += neighbors.sum
        neighborCount += neighbors.count
      }
    })

    const barycenter = neighborCount > 0
      ? neighborSum / neighborCount
      : centerCount > 0 ? centerSum / centerCount : component.order
    return [component.id, barycenter]
  }))
}

const applyMarriageSiblingOrder = (
  fullOrder: readonly string[],
  slots: readonly number[],
  groupOrder: readonly string[],
): string[] => {
  const nextOrder = [...fullOrder]
  slots.forEach((slot, index) => {
    const childId = groupOrder[index]
    if (childId !== undefined) nextOrder[slot] = childId
  })
  return nextOrder
}

const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
const marriageLayoutYieldInterval = 4

export const projectMarriageLayout = async (
  document: FamilyTreeDocument,
  viewOptions: GraphViewOptions = {},
  activeGroups: readonly ChildGroup[] = [],
  signal?: AbortSignal,
  onProgress?: (progress: MarriageLayoutProgress) => void,
  onProjection?: (projection: MarriageLayoutProjection) => void,
): Promise<MarriageLayoutProjection | null> => {
  await yieldToBrowser()
  if (signal?.aborted) return null

  const context = createFamilyProjectionContext(document, viewOptions, activeGroups)
  const layoutDocument = {
    persons: context.displayPersons,
    relationships: context.displayRelationships,
  }
  const { childOrders, groups, componentKeyById, preparedLayout } = createMarriageSiblingGroups(
    context.visibleDocument,
    context.groupByChildId,
    layoutDocument,
  )
  const emptyPositionOverrides = new Map<string, Position>()
  const componentLayoutCache: ComponentLayoutCache = {
    layoutsByComponent: new Map(),
    nextLayoutId: 0,
  }
  const createProjection = (
    orders: ComponentChildOrders,
    generatedPositions?: ReadonlyMap<string, Position>,
  ) => {
    const baseProjection = projectFamilyTreeFromContext(
      document,
      context,
      undefined,
      emptyPositionOverrides,
      viewOptions,
      orders,
      'spouses-under-parents',
      preparedLayout,
      generatedPositions,
    )
    return createMarriageGraphProjection(
      baseProjection,
      context.visibleDocument,
      context.groupByChildId,
    )
  }

  let currentOrders = childOrders
  let currentPositions = createGeneratedPositions(
    layoutDocument,
    currentOrders,
    'spouses-under-parents',
    preparedLayout,
    componentLayoutCache,
  )
  let currentProjection = createProjection(currentOrders, currentPositions)
  onProjection?.(currentProjection)

  const cacheKey = await marriageLayoutCacheKey(
    marriageLayoutGraphSignature(
      layoutDocument,
      new Set(context.groups.map((group) => group.id)),
    ),
  )
  if (signal?.aborted) return null

  const cachedOrders = await readMarriageLayoutCache(cacheKey)
  if (signal?.aborted) return null
  if (cachedOrders) {
    const restoredOrders = restoreComponentOrders(
      cachedOrders,
      childOrders,
      componentKeyById,
    )
    if (restoredOrders) {
      currentOrders = restoredOrders
      currentPositions = createGeneratedPositions(
        layoutDocument,
        currentOrders,
        'spouses-under-parents',
        preparedLayout,
        componentLayoutCache,
      )
      currentProjection = createProjection(currentOrders, currentPositions)
      onProjection?.(currentProjection)
      return currentProjection
    }
  }

  const scorePositions = createMarriageLayoutScorer(
    currentProjection,
    context.visibleDocument,
    context.groupByChildId,
  )
  const initialPositions = new Map(
    currentProjection.nodes
      .filter((node) => node.type !== 'marriage')
      .map((node) => [node.id, node.position]),
  )
  let currentLength = marriageLayoutEdgeLength(currentProjection)
  const useFastScorer = scorePositions(initialPositions) === currentLength
  const groupSizes = groups.map((group) =>
    (childOrders.get(group.parentComponentId) ?? []).filter((childId) =>
      group.childComponentIds.includes(childId),
    ).length,
  )
  const candidatesTotal = groupSizes.reduce(
    (total, size) => total + (size > 1 ? size : 0),
    0,
  )
  let candidatesSinceYield = 0
  let round = 1

  while (groups.length > 0) {
    if (signal?.aborted) return null
    const componentBarycenters = createComponentBarycenters(
      currentProjection,
      preparedLayout.graph,
      context.groupByChildId,
    )
    let candidatesChecked = 0
    let bestOrders = currentOrders
    let bestProjection = currentProjection
    let bestPositions = currentPositions
    let bestLength = currentLength

    for (const [groupIndex, group] of groups.entries()) {
      const fullOrder = currentOrders.get(group.parentComponentId) ?? []
      const groupSize = groupSizes[groupIndex] ?? 0
      if (groupSize < 2) continue
      const groupChildSet = new Set(group.childComponentIds)
      const slots = fullOrder.flatMap((childId, index) =>
        groupChildSet.has(childId) ? [index] : [],
      )
      const groupOrder = slots.map((slot) => fullOrder[slot]).filter(
        (childId): childId is string => childId !== undefined,
      )
      const groupOrderIndex = new Map(groupOrder.map((childId, index) => [childId, index]))
      const barycenterOrder = [...groupOrder].sort((firstId, secondId) =>
        (componentBarycenters.get(firstId) ?? 0) -
          (componentBarycenters.get(secondId) ?? 0) ||
        (groupOrderIndex.get(firstId) ?? 0) - (groupOrderIndex.get(secondId) ?? 0),
      )
      const candidateGroupOrders = [barycenterOrder]
      for (let index = 0; index < groupOrder.length - 1; index += 1) {
        const adjacentOrder = [...groupOrder]
        ;[adjacentOrder[index], adjacentOrder[index + 1]] = [
          adjacentOrder[index + 1]!,
          adjacentOrder[index]!,
        ]
        candidateGroupOrders.push(adjacentOrder)
      }
      const evaluatedOrders = new Set<string>()

      onProgress?.({
        round,
        marriageIndex: groupIndex + 1,
        marriageCount: groups.length,
        candidatesChecked,
        candidatesTotal,
        edgeLength: bestLength,
      })
      await yieldToBrowser()
      if (signal?.aborted) return null

      for (const candidateGroupOrder of candidateGroupOrders) {
        if (signal?.aborted) return null
        candidatesChecked += 1

        const candidateKey = JSON.stringify(candidateGroupOrder)
        if (evaluatedOrders.has(candidateKey)) continue
        evaluatedOrders.add(candidateKey)
        if (candidateKey === JSON.stringify(groupOrder)) continue

        const nextOrder = applyMarriageSiblingOrder(
          fullOrder,
          slots,
          candidateGroupOrder,
        )
        const candidateOrders = new Map(currentOrders)
        candidateOrders.set(group.parentComponentId, nextOrder)
        const candidatePositions = createGeneratedPositions(
          layoutDocument,
          candidateOrders,
          'spouses-under-parents',
          preparedLayout,
          componentLayoutCache,
        )
        let candidateProjection: MarriageLayoutProjection | null = null
        const candidateLength = useFastScorer
          ? scorePositions(candidatePositions)
          : marriageLayoutEdgeLength(
              candidateProjection = createProjection(candidateOrders, candidatePositions),
            )
        if (candidateLength < bestLength) {
          candidateProjection ??= createProjection(candidateOrders, candidatePositions)
          bestOrders = candidateOrders
          bestProjection = candidateProjection
          bestPositions = candidatePositions
          bestLength = candidateLength
          onProjection?.(bestProjection)
          onProgress?.({
            round,
            marriageIndex: groupIndex + 1,
            marriageCount: groups.length,
            candidatesChecked,
            candidatesTotal,
            edgeLength: bestLength,
          })
          await yieldToBrowser()
          if (signal?.aborted) return null
          candidatesSinceYield = 0
        } else {
          candidatesSinceYield += 1
          if (candidatesSinceYield >= marriageLayoutYieldInterval) {
            onProgress?.({
              round,
              marriageIndex: groupIndex + 1,
              marriageCount: groups.length,
              candidatesChecked,
              candidatesTotal,
              edgeLength: bestLength,
            })
            await yieldToBrowser()
            if (signal?.aborted) return null
            candidatesSinceYield = 0
          }
        }
      }

      onProgress?.({
        round,
        marriageIndex: groupIndex + 1,
        marriageCount: groups.length,
        candidatesChecked,
        candidatesTotal,
        edgeLength: bestLength,
      })
      await yieldToBrowser()
      if (signal?.aborted) return null
    }

    if (bestLength >= currentLength) break

    currentOrders = bestOrders
    currentProjection = bestProjection
    currentPositions = bestPositions
    currentLength = bestLength
    candidatesSinceYield = 0
    round += 1
  }

  await writeMarriageLayoutCache(
    cacheKey,
    serializeComponentOrders(currentOrders, componentKeyById),
  )
  if (signal?.aborted) return null

  return currentProjection
}
