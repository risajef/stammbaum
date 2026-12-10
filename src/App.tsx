import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Background,
  ConnectionMode,
  Controls,
  useNodes,
  useReactFlow,
  type Connection,
  type NodeChange,
} from '@xyflow/react'

import {
  createEmptyDocument,
  createPerson,
  mergePersons,
  removePerson,
  updatePerson,
} from './domain/person'
import { mergeFamilyTrees } from './domain/family-tree-merge'
import { synchronizeInferredRelationships } from './domain/inference'
import { validateFamilyTreeDocument } from './domain/document-validation'
import { finalizeDocument } from './domain/document-command'
import {
  createMarriage,
  createParentChild,
  removeRelationship,
  updateRelationship,
} from './domain/relationship'
import type {
  DomainError,
  FamilyTreeDocument,
  PersonDraft,
  Position,
  Relationship,
} from './domain/types'
import {
  createFamilyTreeProjector,
  findCollapsibleChildGroup,
  findCommonChildren,
  marriageLayoutHandleIds,
  projectMarriageLayout,
  projectFamilyTree,
  projectFamilyTreeWithSpousesUnderParents,
  type ChildGroup,
  type GraphSelection,
  type MarriageLayoutProgress,
  type MarriageLayoutProjection,
} from './graph/graph-projection'
import { getPersonGenerations } from './graph/family-layout'
import {
  filterFamilyTreeDocument,
  findConnectedComponents,
  findDuplicatePersonPairs,
  findPersonIdsWithoutExactlyTwoParents,
  findPersonSearchMatches,
  type BloodlineMode,
  type GraphViewOptions,
} from './graph/graph-view'
import {
  classifyRelationshipConnection,
  relationshipHandleIds,
  type RelationshipConnectionDraft,
} from './graph/relationship-connection'
import PersonNode, { createPersonColors, PersonNodeAppearanceContext, type PersonColorMode } from './components/PersonNode'
import AncestorCompleteness from './components/AncestorCompleteness'
import ChildGroupNode from './components/ChildGroupNode'
import CompactOverviewFlow from './components/CompactOverviewFlow'
import DuplicatePairsPanel from './components/DuplicatePairsPanel'
import ForceTreeView from './components/ForceTreeView'
import GenerationTreeView from './components/GenerationTreeView'
import MarriageLayoutView from './components/MarriageLayoutView'
import PersonInspector from './components/PersonInspector'
import RelationshipInspector, {
  type RelationshipFormDraft,
} from './components/RelationshipInspector'
import ChildGroupInspector from './components/ChildGroupInspector'
import type { FileSource } from './persistence/file-port'
import { createBrowserFilePort } from './persistence/file-port'
import {
  createFilteredExportDocument,
  createFilteredExportFileName,
} from './persistence/filtered-export'
import { parseFamilyTreeYaml, serializeFamilyTreeYaml } from './persistence/yaml'
import { generateViewStatisticsHtml } from './statistics/report.mjs'

import '@xyflow/react/dist/style.css'

const nodeTypes = { person: PersonNode, 'child-group': ChildGroupNode }
const proOptions = { hideAttribution: true }

type ConnectionDraft = RelationshipConnectionDraft
type ViewMode = 'overview' | 'force' | 'marriage' | 'parents' | 'generations'

const mobileCanvasPanels = [
  { id: 'search', label: 'Suche' },
  { id: 'filter', label: 'Filter' },
  { id: 'editing', label: 'Bearbeitung' },
] as const

type MobileCanvasPanel = (typeof mobileCanvasPanels)[number]['id']

interface AppliedBloodlineFilter {
  mode: BloodlineMode
  anchorPersonId: string
}

function FitViewOnRequest({ request }: { request: number }) {
  const { fitView } = useReactFlow()

  useEffect(() => {
    if (request === 0) {
      return
    }

    void fitView({ padding: 0.2, minZoom: 0.01, maxZoom: 1.4 })
  }, [fitView, request])

  return null
}

interface CenterPersonOnSaveProps {
  personId: string | null
  surfaceRef: React.RefObject<HTMLDivElement | null>
  onCentered: (personId: string, position: Position) => void
}

function CenterPersonOnSave({
  personId,
  surfaceRef,
  onCentered,
}: CenterPersonOnSaveProps) {
  const { getNode, screenToFlowPosition } = useReactFlow()
  const nodes = useNodes()

  useEffect(() => {
    if (!personId) {
      return
    }

    const surface = surfaceRef.current
    const surfaceBounds = surface?.getBoundingClientRect()
    if (!surfaceBounds) {
      return
    }

    const flowCenter = screenToFlowPosition({
      x: surfaceBounds.left + surfaceBounds.width / 2,
      y: surfaceBounds.top + surfaceBounds.height / 2,
    })
    const node = getNode(personId)
    if (!node) {
      return
    }

    const nodeWidth = node.measured?.width ?? node.width ?? 148
    const nodeHeight = node.measured?.height ?? node.height ?? 88

    onCentered(personId, {
      x: Math.round(flowCenter.x - nodeWidth / 2),
      y: Math.round(flowCenter.y - nodeHeight / 2),
    })
  }, [getNode, nodes, onCentered, personId, screenToFlowPosition, surfaceRef])

  return null
}

interface FocusPersonOnRequestProps {
  personId: string | null
  request: number
}

function FocusPersonOnRequest({ personId, request }: FocusPersonOnRequestProps) {
  const { getNode, setCenter } = useReactFlow()

  useEffect(() => {
    if (!personId || request === 0) {
      return
    }

    const node = getNode(personId)
    if (!node) {
      return
    }

    const nodeWidth = node.measured?.width ?? node.width ?? 148
    const nodeHeight = node.measured?.height ?? node.height ?? 88
    void setCenter(
      node.position.x + nodeWidth / 2,
      node.position.y + nodeHeight / 2,
      { zoom: 1.05, duration: 180 },
    )
  }, [getNode, personId, request, setCenter])

  return null
}

function App() {
  const [document, updateDocument] = useState<FamilyTreeDocument>(createEmptyDocument)
  const revision = useRef(0)
  const documentIdentity = useRef(0)
  const openRequest = useRef(0)
  const writeInProgress = useRef(false)
  const refreshInProgress = useRef(false)
  const preserveSelectionOnNextDocument = useRef(false)
  const [isWriting, setIsWriting] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const setDocument = useCallback((next: FamilyTreeDocument) => {
    revision.current += 1
    updateDocument(next)
  }, [])
  const [selection, setSelection] = useState<GraphSelection>(undefined)
  const [activeChildGroups, setActiveChildGroups] = useState<ChildGroup[]>([])
  const [mergeSourceId, setMergeSourceId] = useState<string | null>(null)
  const [isCreatingPerson, setIsCreatingPerson] = useState(false)
  const [connectionDraft, setConnectionDraft] = useState<ConnectionDraft | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  const [fileName, setFileName] = useState('stammbaum.yaml')
  const [fileSource, setFileSource] = useState<FileSource | null>(null)
  const [workflowError, setWorkflowError] = useState<string | null>(null)
  const [saveState, setSaveState] = useState('Nicht gespeichert')
  const [filePort] = useState(() => createBrowserFilePort())
  const [temporaryPositions, setTemporaryPositions] = useState<Map<string, Position>>(
    () => new Map(),
  )
  const [forcePositions, setForcePositions] = useState<Map<string, Position>>(
    () => new Map(),
  )
  const [marriagePositions, setMarriagePositions] = useState<Map<string, Position>>(
    () => new Map(),
  )
  const [parentsLayoutPositions, setParentsLayoutPositions] = useState<Map<string, Position>>(
    () => new Map(),
  )
  const [showDuplicates, setShowDuplicates] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('overview')
  const [mobileCanvasPanel, setMobileCanvasPanel] = useState<MobileCanvasPanel | null>(null)
  const [personColorMode, setPersonColorMode] = useState<PersonColorMode>('gender')
  const [marriageProjection, setMarriageProjection] =
    useState<MarriageLayoutProjection | null>(null)
  const [marriageLayoutProgress, setMarriageLayoutProgress] =
    useState<MarriageLayoutProgress | null>(null)
  const [marriageLayoutError, setMarriageLayoutError] = useState<string | null>(null)
  const [fitViewRequest, setFitViewRequest] = useState(0)
  const [personToCenter, setPersonToCenter] = useState<string | null>(null)
  const [focusPersonId, setFocusPersonId] = useState<string | null>(null)
  const [focusRequest, setFocusRequest] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLocalView, setIsLocalView] = useState(false)
  const [localAnchorId, setLocalAnchorId] = useState<string | null>(null)
  const [localDistance, setLocalDistance] = useState(1)
  const [appliedBloodlineFilter, setAppliedBloodlineFilter] =
    useState<AppliedBloodlineFilter | null>(null)
  const [hideLeaves, setHideLeaves] = useState(false)
  const [highlightParentCount, setHighlightParentCount] = useState(false)
  const [selectedOriginPlace, setSelectedOriginPlace] = useState('')
  const [componentAnchorPersonId, setComponentAnchorPersonId] = useState('')
  const [unfilteredPersonIds, setUnfilteredPersonIds] = useState<Set<string>>(
    () => new Set(),
  )
  const searchCursorRef = useRef(-1)
  const flowSurfaceRef = useRef<HTMLDivElement>(null)
  const bloodlineMode = appliedBloodlineFilter?.mode ?? null
  const personColors = useMemo(
    () => createPersonColors(document.persons, personColorMode),
    [document.persons, personColorMode],
  )
  const parentCountHighlights = useMemo(
    () => highlightParentCount ? findPersonIdsWithoutExactlyTwoParents(document) : undefined,
    [document, highlightParentCount],
  )
  const originPlaces = useMemo(
    () => [...new Set(document.persons.map((person) => person.originPlace?.trim() ?? '').filter(Boolean))]
      .sort((first, second) => first.localeCompare(second, 'de-CH')),
    [document.persons],
  )
  const originPlace = originPlaces.includes(selectedOriginPlace) ? selectedOriginPlace : ''
  const components = useMemo(() => {
    const stefan = document.persons.find(({ firstName, lastName }) =>
      firstName.trim().toLowerCase() === 'stefan' && lastName.trim().toLowerCase() === 'weber',
    )
    return findConnectedComponents(document, stefan?.id)
  }, [document])
  const componentIndex = componentAnchorPersonId
    ? components.findIndex(({ personIds }) => personIds.includes(componentAnchorPersonId))
    : -1
  const selectedComponent = components[componentIndex]

  const viewOptions = useMemo<GraphViewOptions>(
    () => ({
      anchorPersonId: isLocalView ? localAnchorId : null,
      bloodlineAnchorPersonId: appliedBloodlineFilter?.anchorPersonId ?? null,
      distance: isLocalView ? localDistance : null,
      bloodlineMode,
      hideLeaves,
      originPlace,
      componentPersonIds: selectedComponent?.personIds,
      unfilteredPersonIds: [...unfilteredPersonIds].sort(),
    }),
    [
      appliedBloodlineFilter,
      bloodlineMode,
      hideLeaves,
      isLocalView,
      localAnchorId,
      localDistance,
      originPlace,
      selectedComponent,
      unfilteredPersonIds,
    ],
  )
  const viewOptionsKey = JSON.stringify({
    ...viewOptions,
    unfilteredPersonIds: [],
  })
  const previousViewOptionsKey = useRef<string | null>(null)
  const viewChanged = previousViewOptionsKey.current !== null &&
    previousViewOptionsKey.current !== viewOptionsKey
  const emptyPositionOverrides = useMemo(() => new Map<string, Position>(), [])
  const visibleDocument = useMemo(
    () => filterFamilyTreeDocument(document, viewOptions),
    [document, viewOptions],
  )
  const searchMatches = useMemo(
    () => findPersonSearchMatches(visibleDocument, searchQuery),
    [searchQuery, visibleDocument],
  )
  const personGenerations = useMemo(
    () => getPersonGenerations(document),
    [document],
  )
  const duplicatePairs = useMemo(
    () => findDuplicatePersonPairs(document, personGenerations),
    [document, personGenerations],
  )
  const projectView = useMemo(
    () => createFamilyTreeProjector(document, viewOptions, activeChildGroups),
    [document, viewOptions, activeChildGroups],
  )
  const projection = useMemo(
    () => projectView(selection, viewChanged ? emptyPositionOverrides : temporaryPositions),
    [projectView, selection, viewChanged, emptyPositionOverrides, temporaryPositions],
  )
  const parentsProjection = useMemo(
    () => viewMode === 'parents'
      ? projectFamilyTreeWithSpousesUnderParents(
          document,
          selection,
          viewChanged ? emptyPositionOverrides : parentsLayoutPositions,
          viewOptions,
          activeChildGroups,
        )
      : null,
    [
      activeChildGroups,
      document,
      emptyPositionOverrides,
      parentsLayoutPositions,
      selection,
      viewChanged,
      viewMode,
      viewOptions,
    ],
  )
  const activeProjection = parentsProjection ?? projection
  const visibleProjectionIds = useMemo(
    () => new Set(activeProjection.nodes.map((node) => node.id)),
    [activeProjection.nodes],
  )
  const marriageLayoutProgressPercentage = marriageLayoutProgress
    ? marriageLayoutProgress.candidatesTotal === 0
      ? 100
      : Math.round(
          marriageLayoutProgress.candidatesChecked /
            marriageLayoutProgress.candidatesTotal * 100,
        )
    : 0

  useEffect(() => {
    if (viewMode !== 'marriage') {
      setMarriageProjection(null)
      setMarriageLayoutProgress(null)
      setMarriageLayoutError(null)
      return
    }

    const controller = new AbortController()
    setMarriageProjection(null)
    setMarriageLayoutProgress(null)
    setMarriageLayoutError(null)
    void projectMarriageLayout(
      document,
      viewOptions,
      activeChildGroups,
      controller.signal,
      setMarriageLayoutProgress,
      (nextProjection) => setMarriageProjection(nextProjection),
    ).then((result) => {
      if (!result || controller.signal.aborted) return
      setMarriageProjection(result)
      setMarriageLayoutProgress(null)
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      setMarriageLayoutProgress(null)
      setMarriageLayoutError(
        error instanceof Error ? error.message : 'Eheansicht konnte nicht berechnet werden.',
      )
    })

    return () => controller.abort()
  }, [activeChildGroups, document, viewMode, viewOptions])

  useEffect(() => {
    setForcePositions((current) => {
      const next = new Map(
        [...current].filter(([nodeId]) => visibleProjectionIds.has(nodeId)),
      )
      return next.size === current.size ? current : next
    })
  }, [visibleProjectionIds])

  useEffect(() => {
    const previousKey = previousViewOptionsKey.current
    previousViewOptionsKey.current = viewOptionsKey
    if (previousKey === null || previousKey === viewOptionsKey) {
      return
    }

    setTemporaryPositions(new Map())
    setForcePositions(new Map())
    setMarriagePositions(new Map())
    setFitViewRequest((current) => current + 1)
  }, [viewOptionsKey])

  const selectedPerson =
    selection?.type === 'person'
      ? document.persons.find((person) => person.id === selection.id) ?? null
      : null
  const personNodeAppearance = useMemo(() => {
    const value = personColors.mode === 'gender'
      ? undefined
      : selectedPerson?.[personColors.mode]?.trim()
    return {
      personColors,
      parentCountHighlights,
      categoryHighlight: selectedPerson && value
        ? { personId: selectedPerson.id, value }
        : undefined,
    }
  }, [personColors, parentCountHighlights, selectedPerson])
  const selectedRelationship =
    selection?.type === 'relationship'
      ? document.relationships.find((relationship) => relationship.id === selection.id) ?? null
      : null
  const selectedChildGroup =
    selection?.type === 'child-group'
      ? activeChildGroups.find((group) => group.id === selection.id) ?? null
      : null
  const selectedMarriage = selectedRelationship?.type === 'marriage'
    ? selectedRelationship
    : null
  const commonChildIds = selectedMarriage
    ? findCommonChildren(document, selectedMarriage.id)
    : []
  const commonChildren = commonChildIds
    .map((personId) => document.persons.find((person) => person.id === personId))
    .filter((person): person is FamilyTreeDocument['persons'][number] => Boolean(person))
  const collapsibleChildGroup = selectedMarriage &&
    !activeChildGroups.some((group) => group.marriageId === selectedMarriage.id)
    ? findCollapsibleChildGroup(document, selectedMarriage.id, activeChildGroups)
    : null
  const inspectorRelationship = selectedRelationship ?? null
  const inspectorConnection = connectionDraft ?? (
    selectedRelationship
      ? { sourceId: selectedRelationship.fromId, targetId: selectedRelationship.toId }
      : null
  )
  const sourcePerson = inspectorConnection
    ? document.persons.find((person) => person.id === inspectorConnection.sourceId) ?? null
    : null
  const targetPerson = inspectorConnection
    ? document.persons.find((person) => person.id === inspectorConnection.targetId) ?? null
    : null

  useEffect(() => {
    if (preserveSelectionOnNextDocument.current) {
      preserveSelectionOnNextDocument.current = false
      const selectedObjectStillExists = selection?.type === 'person'
        ? document.persons.some((person) => person.id === selection.id)
        : selection?.type === 'relationship'
          ? document.relationships.some((relationship) => relationship.id === selection.id)
          : selection?.type === 'child-group'
            ? activeChildGroups.some((group) => group.id === selection.id) &&
              projection.nodes.some((node) => node.id === selection.id)
            : true

      if (!selectedObjectStillExists) {
        setSelection(undefined)
        setConnectionDraft(null)
      }
      return
    }

    const selectedObjectIsVisible = selection?.type === 'person'
      ? visibleDocument.persons.some((person) => person.id === selection.id)
      : selection?.type === 'relationship'
        ? visibleDocument.relationships.some((relationship) => relationship.id === selection.id)
        : selection?.type === 'child-group'
          ? projection.nodes.some((node) => node.id === selection.id)
          : true

    if (!selectedObjectIsVisible) {
      setSelection(undefined)
      setConnectionDraft(null)
    }
  }, [activeChildGroups, document, projection.nodes, selection, visibleDocument])

  useEffect(() => {
    searchCursorRef.current = -1
  }, [searchQuery, visibleDocument])

  useEffect(() => {
    if (searchCursorRef.current >= searchMatches.length) {
      searchCursorRef.current = -1
    }
  }, [searchMatches.length])

  const commitMutation = (
    next: FamilyTreeDocument,
    positions: Map<string, Position> = new Map(),
  ) => {
    setDocument(next)
    setActiveChildGroups([])
    setTemporaryPositions(positions)
    setForcePositions(new Map())
    setIsDirty(true)
    setSaveState('Ungespeichert')
    setWorkflowError(null)
  }

  const handleCollapseChildren = () => {
    if (!collapsibleChildGroup) return

    setActiveChildGroups((current) =>
      current.some((group) => group.id === collapsibleChildGroup.id)
        ? current
        : [...current, collapsibleChildGroup],
    )
    setSelection({ type: 'child-group', id: collapsibleChildGroup.id })
    setConnectionDraft(null)
    setWorkflowError(null)
  }

  const handleExpandChildGroup = () => {
    if (!selectedChildGroup) return

    setActiveChildGroups((current) =>
      current.filter((group) => group.id !== selectedChildGroup.id),
    )
    setTemporaryPositions((current) => {
      const next = new Map(current)
      next.delete(selectedChildGroup.id)
      return next
    })
    setSelection({ type: 'relationship', id: selectedChildGroup.marriageId })
    setWorkflowError(null)
  }

  const handleMergeStart = () => {
    if (!selectedPerson) {
      return
    }

    setIsCreatingPerson(false)
    setConnectionDraft(null)
    setMergeSourceId(selectedPerson.id)
    setWorkflowError(null)
  }

  const handleMergeCandidate = (personId: string) => {
    if (!mergeSourceId) {
      return
    }

    if (mergeSourceId === personId) {
      setWorkflowError('Wähle eine andere Person für die Fusion aus.')
      return
    }

    const survivor = document.persons.find((person) => person.id === mergeSourceId)
    const merged = document.persons.find((person) => person.id === personId)
    if (!survivor || !merged) {
      setWorkflowError('Beide Personen müssen für die Fusion vorhanden sein.')
      return
    }

    const confirmed = window.confirm(
      `Personen fusionieren?\n\n${survivor.firstName} ${survivor.lastName} bleibt erhalten. ` +
      `${merged.firstName} ${merged.lastName} wird dauerhaft entfernt. ` +
      'Dieser Vorgang kann nicht rückgängig gemacht werden.',
    )
    if (!confirmed) {
      setWorkflowError(null)
      return
    }

    const result = mergePersons(document, mergeSourceId, personId)
    if (!result.ok) {
      setWorkflowError(result.error.message)
      return
    }

    commitMutation(result.value)
    setUnfilteredPersonIds((current) => {
      if (!current.has(personId)) return current

      const next = new Set(current)
      next.delete(personId)
      return next
    })
    setFitViewRequest((current) => current + 1)
    setPersonToCenter(null)
    setFocusPersonId(null)
    setMergeSourceId(null)
    setIsCreatingPerson(false)
    setConnectionDraft(null)
    setSelection({ type: 'person', id: mergeSourceId })
  }

  const handlePersonNavigation = (
    personId: string,
    options: { resetViewFilters?: boolean; bypassMerge?: boolean } = {},
  ) => {
    if (!document.persons.some((person) => person.id === personId)) {
      return
    }

    if (mergeSourceId && !options.bypassMerge) {
      handleMergeCandidate(personId)
      return
    }

    if (options.bypassMerge) {
      setMergeSourceId(null)
    }

    if (options.resetViewFilters) {
      setIsLocalView(false)
      setLocalAnchorId(null)
      setLocalDistance(1)
      setAppliedBloodlineFilter(null)
      setHideLeaves(false)
      setSelectedOriginPlace('')
      setComponentAnchorPersonId('')
    }

    const containingGroup = viewMode === 'generations' ? undefined :
      activeChildGroups.find((group) => group.childIds.includes(personId))
    if (containingGroup) {
      setActiveChildGroups((current) =>
        current.filter((group) => group.id !== containingGroup.id),
      )
      setTemporaryPositions((current) => {
        const next = new Map(current)
        next.delete(containingGroup.id)
        return next
      })
    }

    setIsCreatingPerson(false)
    setConnectionDraft(null)
    setSelection({ type: 'person', id: personId })
    setFocusPersonId(personId)
    setFocusRequest((current) => current + 1)
  }

  const handleAncestorCompletenessNavigation = (personId: string) => {
    handlePersonNavigation(personId, { bypassMerge: true })
  }

  const handleDuplicatePersonNavigation = (personId: string) => {
    handlePersonNavigation(personId, { resetViewFilters: true, bypassMerge: true })
  }

  const handleSearchNavigation = (direction: -1 | 1) => {
    if (searchMatches.length === 0) {
      return
    }

    const currentCursor = searchCursorRef.current
    const nextCursor = currentCursor < 0
      ? direction === 1 ? 0 : searchMatches.length - 1
      : (currentCursor + direction + searchMatches.length) % searchMatches.length
    const match = searchMatches[nextCursor]
    if (!match) {
      return
    }

    searchCursorRef.current = nextCursor
    handlePersonNavigation(match.id)
  }

  const handleLocalViewChange = (enabled: boolean) => {
    setIsLocalView(enabled)
    setLocalAnchorId(enabled && selection?.type === 'person' ? selection.id : null)
  }

  const handleBloodlineModeClick = (mode: BloodlineMode | null) => {
    if (mode === null) {
      setAppliedBloodlineFilter(null)
      return
    }

    if (selection?.type !== 'person') {
      return
    }

    setAppliedBloodlineFilter({ mode, anchorPersonId: selection.id })
  }

  const handleViewModeChange = (nextMode: ViewMode) => {
    if (nextMode !== viewMode && (nextMode === 'parents' || viewMode === 'parents')) {
      setTemporaryPositions(new Map())
      setParentsLayoutPositions(new Map())
      setFitViewRequest((current) => current + 1)
    }
    setViewMode(nextMode)
    if (nextMode !== 'overview') {
      setMergeSourceId(null)
      setIsCreatingPerson(false)
      setConnectionDraft(null)
    }
  }

  const handleForcePositionChange = useCallback((nodeId: string, position: Position) => {
    setForcePositions((current) => {
      const next = new Map(current)
      next.set(nodeId, position)
      return next
    })
  }, [])

  const handleMarriagePositionChange = useCallback((nodeId: string, position: Position) => {
    setMarriagePositions((current) => {
      const next = new Map(current)
      next.set(nodeId, position)
      return next
    })
  }, [])

  const handleParentsLayoutPositionChange = useCallback((nodeId: string, position: Position) => {
    setParentsLayoutPositions((current) => {
      const next = new Map(current)
      next.set(nodeId, position)
      return next
    })
  }, [])

  const resetViewState = () => {
    setShowDuplicates(false)
    setFocusPersonId(null)
    setFocusRequest(0)
    setSearchQuery('')
    searchCursorRef.current = -1
    setIsLocalView(false)
    setLocalAnchorId(null)
    setLocalDistance(1)
    setAppliedBloodlineFilter(null)
    setHideLeaves(false)
    setSelectedOriginPlace('')
    setComponentAnchorPersonId('')
  }

  const handleNodesChange = (changes: NodeChange[]) => {
    if (!changes.some((change) => change.type === 'position' && change.position)) {
      return
    }

    setTemporaryPositions((current) => {
      const next = new Map(current)
      changes.forEach((change) => {
        if (change.type === 'position' && change.position) {
          next.set(change.id, { x: change.position.x, y: change.position.y })
        }
      })
      return next
    })
  }
  const classifyCurrentConnection = (connection: {
    source: string
    target: string
    sourceHandle?: string | null
    targetHandle?: string | null
  }) => {
    const isMarriageHandle = (handleId: string | null | undefined) =>
      handleId === marriageLayoutHandleIds.personMarriageLeft ||
      handleId === marriageLayoutHandleIds.personMarriageRight
    const normalizedConnection = viewMode === 'marriage' || viewMode === 'parents'
      ? {
          ...connection,
          sourceHandle: isMarriageHandle(connection.sourceHandle)
            ? relationshipHandleIds.marriageSide
            : connection.sourceHandle,
          targetHandle: isMarriageHandle(connection.targetHandle)
            ? relationshipHandleIds.marriageSide
            : connection.targetHandle,
        }
      : connection

    return classifyRelationshipConnection(document, normalizedConnection)
  }

  const handleConnect = (connection: Connection) => {
    const classifiedConnection = classifyCurrentConnection(connection)
    if (!classifiedConnection.ok) {
      setWorkflowError(classifiedConnection.error.message)
      return
    }

    setIsCreatingPerson(false)
    setMergeSourceId(null)
    setSelection(undefined)
    setConnectionDraft(classifiedConnection.value)
    setWorkflowError(null)
  }

  const handleMarriageNodeClick = (
    node: MarriageLayoutProjection['nodes'][number],
  ) => {
    if (node.type === 'child-group') {
      setIsCreatingPerson(false)
      setMergeSourceId(null)
      setConnectionDraft(null)
      setSelection({ type: 'child-group', id: node.id })
      return
    }

    if ('marriageId' in node.data) {
      const marriageId = node.data.marriageId
      if (typeof marriageId !== 'string') return
      setIsCreatingPerson(false)
      setMergeSourceId(null)
      setConnectionDraft(null)
      setSelection({ type: 'relationship', id: marriageId })
      return
    }

    if (!('personId' in node.data)) return

    if (mergeSourceId) {
      handleMergeCandidate(node.data.personId)
      return
    }

    setIsCreatingPerson(false)
    setConnectionDraft(null)
    searchCursorRef.current = searchMatches.findIndex((person) => person.id === node.id)
    if (isLocalView) setLocalAnchorId(node.id)
    setSelection({ type: 'person', id: node.id })
  }

  const handlePersonSave = (draft: PersonDraft): DomainError | null => {
    const isNewPerson = !selectedPerson || isCreatingPerson
    const result = selectedPerson && !isCreatingPerson
      ? updatePerson(document, selectedPerson.id, draft)
      : createPerson(document, draft)

    if (!result.ok) {
      return result.error
    }

    const nextDocument = result.value
    const savedPersonId = selectedPerson && !isCreatingPerson
      ? selectedPerson.id
      : result.value.persons[result.value.persons.length - 1]?.id
    const positionsToKeep = isNewPerson
      ? new Map(
          projection.nodes.map((node) => [node.id, { x: node.position.x, y: node.position.y }]),
        )
      : new Map<string, Position>()

    commitMutation(nextDocument, positionsToKeep)
    if (isNewPerson && savedPersonId) {
      setUnfilteredPersonIds((current) => {
        const next = new Set(current)
        next.add(savedPersonId)
        return next
      })
    }
    setPersonToCenter(isNewPerson ? savedPersonId ?? null : null)
    const savedPerson = savedPersonId
      ? nextDocument.persons.find((person) => person.id === savedPersonId)
      : undefined
    setIsCreatingPerson(false)
    setSelection(savedPerson ? { type: 'person', id: savedPerson.id } : undefined)
    return null
  }

  const handlePersonCentered = useCallback((personId: string, position: Position) => {
    setTemporaryPositions((current) => {
      const next = new Map(current)
      next.set(personId, position)
      return next
    })
    setPersonToCenter(null)
  }, [])

  const handlePersonRemove = () => {
    if (!selectedPerson || !window.confirm('Person wirklich entfernen?')) {
      return
    }

    const result = removePerson(document, selectedPerson.id)
    if (!result.ok) {
      setWorkflowError(result.error.message)
      return
    }

    commitMutation(result.value)
    setUnfilteredPersonIds((current) => {
      if (!current.has(selectedPerson.id)) return current

      const next = new Set(current)
      next.delete(selectedPerson.id)
      return next
    })
    setPersonToCenter(null)
    setFocusPersonId(null)
    setMergeSourceId(null)
    setIsCreatingPerson(false)
    setConnectionDraft(null)
    if (localAnchorId === selectedPerson.id) {
      setIsLocalView(false)
      setLocalAnchorId(null)
    }
    setSelection(undefined)
  }

  const handlePersonCancel = () => {
    setMergeSourceId(null)
    setIsCreatingPerson(false)
    setSelection(undefined)
    setConnectionDraft(null)
  }

  const handleRelationshipSave = (draft: RelationshipFormDraft): DomainError | null => {
    const sourceId = inspectorConnection?.sourceId
    const targetId = inspectorConnection?.targetId
    const sourceUrl = draft.sourceUrl.trim() || null

    if (!sourceId || !targetId) {
      return {
        code: 'relationship-not-found',
        message: 'Die Beziehung konnte nicht gefunden werden.',
      }
    }

    const relationshipType = connectionDraft?.relationshipType ?? draft.relationshipType
    const result: ReturnType<typeof createMarriage> = connectionDraft
      ? relationshipType === 'marriage'
        ? createMarriage(document, sourceId, targetId, {
            startDate: draft.startDate.trim() || null,
            status: draft.status,
            sourceUrl,
            comment: draft.comment,
          })
        : createParentChild(document, sourceId, targetId, {
            status: draft.status,
            sourceUrl,
            comment: draft.comment,
          })
      : selectedRelationship
        ? updateRelationship(document, selectedRelationship.id, {
          startDate: draft.startDate.trim() || null,
            status: draft.status,
            sourceUrl,
            comment: draft.comment,
          })
        : {
            ok: false,
            error: {
              code: 'relationship-not-found',
              message: 'Die Beziehung konnte nicht gefunden werden.',
            },
          }

    if (!result.ok) {
      return result.error
    }

    const existingRelationshipIds = new Set(document.relationships.map(({ id }) => id))
    const savedRelationshipId = connectionDraft
      ? result.value.relationships.find(({ id, inferredFrom }) => !existingRelationshipIds.has(id) && !inferredFrom)?.id
      : selectedRelationship?.id
    const nextDocument = result.value
    const generatedProjection = projectFamilyTree(nextDocument)
    const currentPositions = new Map(
      projection.nodes.map((node) => [node.id, node.position]),
    )
    const generatedPositions = new Map(
      generatedProjection.nodes.map((node) => [node.id, node.position]),
    )
    const currentAnchorPositions = [sourceId, targetId]
      .map((personId) => currentPositions.get(personId))
      .filter((position): position is Position => position !== undefined)
    const generatedAnchorPositions = [sourceId, targetId]
      .map((personId) => generatedPositions.get(personId))
      .filter((position): position is Position => position !== undefined)
    const anchoredPositions = currentAnchorPositions.length === 2 && generatedAnchorPositions.length === 2
      ? new Map(
          generatedProjection.nodes.map((node) => [
            node.id,
            {
              x: node.position.x +
                (currentAnchorPositions[0].x + currentAnchorPositions[1].x -
                  generatedAnchorPositions[0].x - generatedAnchorPositions[1].x) / 2,
              y: node.position.y +
                (currentAnchorPositions[0].y + currentAnchorPositions[1].y -
                  generatedAnchorPositions[0].y - generatedAnchorPositions[1].y) / 2,
            },
          ]),
        )
      : new Map<string, Position>()

    commitMutation(nextDocument, anchoredPositions)
    const savedRelationship: Relationship | undefined = savedRelationshipId
      ? nextDocument.relationships.find((relationship) => relationship.id === savedRelationshipId)
      : undefined
    setConnectionDraft(null)
    setSelection(
      savedRelationship ? { type: 'relationship', id: savedRelationship.id } : undefined,
    )
    return null
  }

  const handleRelationshipCancel = () => {
    setConnectionDraft(null)
    setSelection(undefined)
  }

  const handleRelationshipRemove = () => {
    if (!selectedRelationship || !window.confirm('Beziehung wirklich entfernen?')) {
      return
    }

    const result = removeRelationship(document, selectedRelationship.id)
    if (!result.ok) {
      return
    }

    commitMutation(result.value)
    setSelection(undefined)
  }

  const compactOverview = viewMode === 'overview' && projection.nodes.length >= 1000
  const isGenerationView = viewMode === 'generations'
  const visiblePersonCount = isGenerationView
    ? visibleDocument.persons.length
    : projection.nodes.filter((node) => node.type === 'person').length
  const hasActiveViewFilters =
    isLocalView || bloodlineMode !== null || hideLeaves || Boolean(originPlace || selectedComponent)

  const clearTransientState = () => {
    setSelection(undefined)
    setMergeSourceId(null)
    setIsCreatingPerson(false)
    setConnectionDraft(null)
    setMarriagePositions(new Map())
  }

  const canReplaceDocument = () =>
    !isDirty || window.confirm('Ungespeicherte Änderungen verwerfen?')

  const handleNewDocument = () => {
    if (!canReplaceDocument()) {
      return
    }

    documentIdentity.current += 1
    setDocument(createEmptyDocument())
    setUnfilteredPersonIds(new Set())
    setActiveChildGroups([])
    setTemporaryPositions(new Map())
    setForcePositions(new Map())
    clearTransientState()
    resetViewState()
    setIsDirty(false)
    setFileName('stammbaum.yaml')
    setFileSource(null)
    setSaveState('Nicht gespeichert')
    setWorkflowError(null)
  }

  const handleOpenFile = async () => {
    if (!canReplaceDocument()) {
      return
    }

    const identity = documentIdentity.current
    const startRevision = revision.current
    const request = ++openRequest.current
    const isCurrent = () => identity === documentIdentity.current && request === openRequest.current
    try {
      const openedFile = await filePort.open()
      if (!isCurrent()) return
      const parsed = parseFamilyTreeYaml(openedFile.contents)
      const result = parsed.ok ? finalizeDocument(parsed.value) : parsed
      if (!result.ok) {
        setWorkflowError(`Die Datei konnte nicht geladen werden: ${result.error.message}`)
        return
      }

      if (revision.current !== startRevision && !window.confirm('Zwischenzeitlich geänderte Daten verwerfen?')) return
      documentIdentity.current += 1
      setDocument(result.value)
      setUnfilteredPersonIds(new Set())
      setActiveChildGroups([])
      setTemporaryPositions(new Map())
      setForcePositions(new Map())
      setFitViewRequest((current) => current + 1)
      clearTransientState()
      resetViewState()
      setIsDirty(false)
      setFileName(openedFile.name)
      setFileSource(openedFile.source)
      setSaveState(`Geöffnet: ${openedFile.name}`)
      setWorkflowError(null)
    } catch (error: unknown) {
      if (!isCurrent()) return
      setWorkflowError(
        error instanceof Error
          ? `Die Datei konnte nicht geladen werden: ${error.message}`
          : 'Die Datei konnte nicht geladen werden.',
      )
    }
  }

  const handleRefreshFile = async () => {
    const source = fileSource
    if (!source || writeInProgress.current || refreshInProgress.current || !canReplaceDocument()) {
      return
    }

    refreshInProgress.current = true
    setIsRefreshing(true)
    const identity = documentIdentity.current
    const startRevision = revision.current
    const request = ++openRequest.current
    const isCurrent = () => identity === documentIdentity.current && request === openRequest.current

    try {
      const openedFile = await filePort.refresh(source)
      if (!isCurrent()) return

      const parsed = parseFamilyTreeYaml(openedFile.contents)
      const result = parsed.ok ? finalizeDocument(parsed.value) : parsed
      if (!result.ok) {
        setWorkflowError(`Die Datei konnte nicht aktualisiert werden: ${result.error.message}`)
        return
      }

      if (
        revision.current !== startRevision &&
        !window.confirm('Zwischenzeitlich geänderte Daten verwerfen?')
      ) return

      documentIdentity.current += 1
      preserveSelectionOnNextDocument.current = true
      setDocument(result.value)
      setUnfilteredPersonIds(new Set())
      setMergeSourceId(null)
      setIsCreatingPerson(false)
      setConnectionDraft(null)
      setIsDirty(false)
      setFileName(openedFile.name)
      setFileSource(openedFile.source)
      setSaveState(`Aktualisiert: ${openedFile.name}`)
      setWorkflowError(null)
    } catch (error: unknown) {
      if (!isCurrent()) return
      if (error instanceof Error && error.message === 'Dateiauswahl abgebrochen.') return
      setWorkflowError(
        error instanceof Error
          ? `Die Datei konnte nicht aktualisiert werden: ${error.message}`
          : 'Die Datei konnte nicht aktualisiert werden.',
      )
    } finally {
      refreshInProgress.current = false
      setIsRefreshing(false)
    }
  }

  const handleMergeFiles = async () => {
    if (!canReplaceDocument()) {
      return
    }

    try {
      const openedFiles = await filePort.openMany()
      const sources = []

      for (const openedFile of openedFiles) {
        const parsed = parseFamilyTreeYaml(openedFile.contents)
        if (!parsed.ok) {
          setWorkflowError(
            `Die Datei "${openedFile.name}" konnte nicht geprüft werden: ${parsed.error.message}`,
          )
          return
        }
        sources.push({ fileName: openedFile.name, document: parsed.value })
      }

      const result = mergeFamilyTrees(sources)
      if (!result.ok) {
        setWorkflowError(
          `Die Stammbäume konnten nicht fusioniert werden: ${result.error.message}`,
        )
        return
      }

      const synchronizedDocument = synchronizeInferredRelationships(result.value)
      const validationError = validateFamilyTreeDocument(synchronizedDocument)
      if (validationError) {
        const fileNames = openedFiles.map(({ name }) => name).join(', ')
        setWorkflowError(
          `Die fusionierten Stammbäume sind ungültig: ${validationError.message} ` +
            `Betroffene Quelldateien: ${fileNames}.`,
        )
        return
      }

      setDocument(synchronizedDocument)
      setUnfilteredPersonIds(new Set())
      setActiveChildGroups([])
      setTemporaryPositions(new Map())
      setForcePositions(new Map())
      setPersonToCenter(null)
      setViewMode('overview')
      setFitViewRequest((current) => current + 1)
      clearTransientState()
      resetViewState()
      setIsDirty(true)
      setFileName('fusion.yaml')
      setFileSource(null)
      setSaveState('Ungespeichert')
      setWorkflowError(null)
    } catch (error: unknown) {
      setWorkflowError(
        error instanceof Error
          ? `Die Stammbäume konnten nicht fusioniert werden: ${error.message}`
          : 'Die Stammbäume konnten nicht fusioniert werden.',
      )
    }
  }

  const handleSaveFile = async () => {
    if (writeInProgress.current || refreshInProgress.current) return
    writeInProgress.current = true
    setIsWriting(true)
    const identity = documentIdentity.current
    const savedRevision = revision.current
    try {
      const outputFileName = fileName.endsWith('.yaml') || fileName.endsWith('.yml')
        ? fileName
        : `${fileName}.yaml`
      const savedSource = await filePort.save(serializeFamilyTreeYaml(document), outputFileName)
      if (identity !== documentIdentity.current || savedRevision !== revision.current) return
      setUnfilteredPersonIds(new Set())
      setFileName(outputFileName)
      setFileSource(savedSource)
      setIsDirty(false)
      setSaveState(`Gespeichert: ${outputFileName}`)
      setWorkflowError(null)
    } catch (error: unknown) {
      if (identity !== documentIdentity.current) return
      setWorkflowError(
        error instanceof Error
          ? `Die Datei konnte nicht gespeichert werden: ${error.message}`
          : 'Die Datei konnte nicht gespeichert werden.',
      )
    } finally {
      writeInProgress.current = false
      setIsWriting(false)
    }
  }

  const handleExportFile = async () => {
    if (writeInProgress.current || refreshInProgress.current) return
    writeInProgress.current = true
    setIsWriting(true)
    const identity = documentIdentity.current
    try {
      const filterAnchor = appliedBloodlineFilter
        ? document.persons.find((person) => person.id === appliedBloodlineFilter.anchorPersonId)
        : null
      const outputFileName = createFilteredExportFileName({
        mode: appliedBloodlineFilter?.mode ?? null,
        anchorPerson: filterAnchor,
        isLocalView,
        hideLeaves,
      })
      await filePort.save(
        serializeFamilyTreeYaml(createFilteredExportDocument(visibleDocument)),
        outputFileName,
      )
      if (identity === documentIdentity.current) setWorkflowError(null)
    } catch (error: unknown) {
      if (identity !== documentIdentity.current) return
      setWorkflowError(
        error instanceof Error
          ? `Der Export konnte nicht gespeichert werden: ${error.message}`
          : 'Der Export konnte nicht gespeichert werden.',
      )
    } finally {
      writeInProgress.current = false
      setIsWriting(false)
    }
  }

  const handleOpenStatistics = () => {
    if (visibleDocument.persons.length === 0) return

    let reportTab: Window | null = null
    try {
      const html = generateViewStatisticsHtml(visibleDocument)
      reportTab = window.open('', '_blank')
      if (!reportTab) throw new Error('Der Browser hat den neuen Tab blockiert.')

      reportTab.opener = null
      reportTab.document.open()
      reportTab.document.write(html)
      reportTab.document.close()
      setWorkflowError(null)
    } catch (error: unknown) {
      reportTab?.close()
      setWorkflowError(
        error instanceof Error
          ? `Die Statistik konnte nicht geöffnet werden: ${error.message}`
          : 'Die Statistik konnte nicht geöffnet werden.',
      )
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Familienarchiv</p>
            <h1>Stammbaum</h1>
          </div>
        </div>
        <div className="topbar-actions" aria-label="Dateiwerkzeuge">
          <button className="toolbar-button" type="button" onClick={handleNewDocument}>
            Neu
          </button>
          <button className="toolbar-button" type="button" onClick={handleOpenFile}>
            Öffnen
          </button>
          <button className="toolbar-button" type="button" onClick={handleMergeFiles}>
            Stammbäume fusionieren
          </button>
          <button
            className="toolbar-button"
            type="button"
            disabled={!fileSource || isWriting || isRefreshing}
            onClick={handleRefreshFile}
          >
            Aktualisieren
          </button>
          <button
            className="toolbar-button toolbar-button--accent"
            type="button"
            disabled={isWriting || isRefreshing}
            onClick={handleSaveFile}
          >
            Speichern
          </button>
          <button className="toolbar-button" type="button" disabled={isWriting || isRefreshing} onClick={handleExportFile}>
            Exportieren
          </button>
          <button className="toolbar-button" type="button" disabled={visibleDocument.persons.length === 0} onClick={handleOpenStatistics}>
            Statistik
          </button>
          <span className={`save-state${isDirty ? ' save-state--dirty' : ''}`}>{saveState}</span>
        </div>
      </header>

      {workflowError && <p className="workflow-error" role="alert">{workflowError}</p>}

      <div className={`workspace-grid${isGenerationView ? ' workspace-grid--generations' : ''}`}>
        <section className="canvas-panel" aria-label="Stammbaum-Arbeitsfläche">
          <div className="canvas-heading">
            <div className="canvas-heading-title">
              <p className="section-label">
                {viewMode === 'force'
                  ? 'Federungsansicht'
                  : viewMode === 'marriage'
                    ? 'Eheansicht'
                    : viewMode === 'parents' ? 'Elternlayout' : isGenerationView ? 'Generationen' : 'Übersicht'}
              </p>
              <p className="canvas-caption">
                {document.persons.length === 0
                  ? 'Leer'
                  : hasActiveViewFilters
                    ? `${visiblePersonCount} von ${document.persons.length} sichtbar`
                    : `${document.persons.length} ${document.persons.length === 1 ? 'Person' : 'Personen'}`}
              </p>
            </div>
            <div className="canvas-mobile-controls" role="group" aria-label="Werkzeuge für den Stammbaum">
              {mobileCanvasPanels.map(({ id, label }) => (
                <button
                  key={id}
                  aria-controls={`tree-${id}-panel`}
                  aria-expanded={mobileCanvasPanel === id}
                  className={`toolbar-button${mobileCanvasPanel === id ? ' toolbar-button--active' : ''}`}
                  type="button"
                  onClick={() => setMobileCanvasPanel((current) => current === id ? null : id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div
              id="tree-editing-panel"
              className="canvas-heading-actions"
              data-mobile-open={mobileCanvasPanel === 'editing'}
            >
              <div className="view-mode-toggle" aria-label="Arbeitsflächenansicht">
                <button
                  aria-label="Übersicht"
                  aria-pressed={viewMode === 'overview'}
                  className={`toolbar-button${viewMode === 'overview' ? ' toolbar-button--active' : ''}`}
                  title="Bearbeitbare Übersicht"
                  type="button"
                  onClick={() => handleViewModeChange('overview')}
                >
                  Bearbeitung
                </button>
                <button
                  aria-label="Federungsansicht"
                  aria-pressed={viewMode === 'force'}
                  className={`toolbar-button${viewMode === 'force' ? ' toolbar-button--active' : ''}`}
                  title="Schreibgeschützte Federungsansicht"
                  type="button"
                  onClick={() => handleViewModeChange('force')}
                >
                  Federung
                </button>
                <button
                  aria-label="Eheansicht"
                  aria-pressed={viewMode === 'marriage'}
                  className={`toolbar-button${viewMode === 'marriage' ? ' toolbar-button--active' : ''}`}
                  title="Bearbeitbare Ansicht mit einem Knoten pro Ehe"
                  type="button"
                  onClick={() => handleViewModeChange('marriage')}
                >
                  Ehen
                </button>
                <button
                  aria-label="Eheleute unter ihren Eltern"
                  aria-pressed={viewMode === 'parents'}
                  className={`toolbar-button${viewMode === 'parents' ? ' toolbar-button--active' : ''}`}
                  title="Bearbeitbares Layout mit Eheleuten unter ihren jeweiligen Eltern"
                  type="button"
                  onClick={() => handleViewModeChange('parents')}
                >
                  Eltern
                </button>
                <button
                  aria-pressed={isGenerationView}
                  className={`toolbar-button${isGenerationView ? ' toolbar-button--active' : ''}`}
                  title="Schreibgeschützte Generationsansicht"
                  type="button"
                  onClick={() => handleViewModeChange('generations')}
                >
                  Generationen
                </button>
              </div>
              <button
                aria-label="Person anlegen"
                className="add-person-button"
                title="Person anlegen"
                type="button"
                disabled={viewMode === 'force' || isGenerationView}
                onClick={() => {
                  setSelection(undefined)
                  setConnectionDraft(null)
                  setIsCreatingPerson(true)
                }}
              >
                <span aria-hidden="true">+</span>
              </button>
            </div>
            <span className="canvas-status">
              <span className="status-dot" aria-hidden="true" />
              Lokal
            </span>
          </div>
          <div
            className="view-toolbar"
            aria-label="Ansichtsfilter"
            data-mobile-open={mobileCanvasPanel === 'search' || mobileCanvasPanel === 'filter'}
          >
            <div id="tree-search-panel" className="view-search-group" data-mobile-open={mobileCanvasPanel === 'search'}>
              <label className="view-field view-field--search">
                <span>Suche</span>
                <input
                  aria-label="Personensuche"
                  placeholder="Name, Ortschaft oder Beruf"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value)
                    searchCursorRef.current = -1
                  }}
                />
              </label>
              <div className="search-navigation">
                <button
                  aria-label="Vorheriger Treffer"
                  className="view-navigation-button"
                  disabled={searchMatches.length === 0}
                  title="Vorheriger Treffer"
                  type="button"
                  onClick={() => handleSearchNavigation(-1)}
                >
                  ‹
                </button>
                <span aria-live="polite" className="search-result-count">
                  {searchQuery.trim() ? `${searchMatches.length} Treffer` : 'Keine Suche'}
                </span>
                <button
                  aria-label="Nächster Treffer"
                  className="view-navigation-button"
                  disabled={searchMatches.length === 0}
                  title="Nächster Treffer"
                  type="button"
                  onClick={() => handleSearchNavigation(1)}
                >
                  ›
                </button>
              </div>
            </div>
            <div id="tree-filter-panel" className="view-filters" data-mobile-open={mobileCanvasPanel === 'filter'}>
              <div className="view-component-group">
                <div className="view-field view-field--component">
                  <label htmlFor="tree-component">Komponente</label>
                  <select
                    id="tree-component"
                    disabled={components.length === 0}
                    value={selectedComponent?.representative.id ?? ''}
                    onChange={(event) => setComponentAnchorPersonId(event.target.value)}
                  >
                    <option value="">Alle Komponenten</option>
                    {components.map(({ representative, personIds }) => (
                      <option key={representative.id} value={representative.id}>
                        {`${representative.firstName} ${representative.lastName} · ${personIds.length} ${personIds.length === 1 ? 'Person' : 'Personen'}`}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  aria-label="Vorherige Komponente"
                  className="view-navigation-button"
                  disabled={componentIndex < 0}
                  title="Vorherige Komponente"
                  type="button"
                  onClick={() => setComponentAnchorPersonId(components[componentIndex - 1]?.representative.id ?? '')}
                >
                  ‹
                </button>
                <button
                  aria-label="Nächste Komponente"
                  className="view-navigation-button"
                  disabled={componentIndex >= components.length - 1}
                  title="Nächste Komponente"
                  type="button"
                  onClick={() => setComponentAnchorPersonId(components[componentIndex + 1].representative.id)}
                >
                  ›
                </button>
              </div>
              <label className="view-field view-field--origin-place">
                <span>Ortschaft</span>
                <select
                  disabled={originPlaces.length === 0}
                  value={originPlace}
                  onChange={(event) => setSelectedOriginPlace(event.target.value)}
                >
                  <option value="">Alle Ortschaften</option>
                  {originPlaces.map((place) => <option key={place} value={place}>{place}</option>)}
                </select>
              </label>
              <div className="view-field">
                <label htmlFor="person-color-mode">Färbe nach</label>
                <select
                  id="person-color-mode"
                  value={personColorMode}
                  onChange={(event) => setPersonColorMode(event.target.value as PersonColorMode)}
                >
                  <option value="gender">Geschlecht</option>
                  <option value="originPlace">Ortschaft</option>
                  <option value="occupation">Beruf</option>
                </select>
              </div>
              <label className="view-toggle">
                <input
                  aria-label="Lokale Ansicht"
                  checked={isLocalView}
                  disabled={selection?.type !== 'person' && !isLocalView}
                  type="checkbox"
                  onChange={(event) => handleLocalViewChange(event.target.checked)}
                />
                <span>Lokale Ansicht</span>
              </label>
              <label className="view-field view-field--distance">
                <span>Distanz</span>
                <select
                  aria-label="Distanz"
                  disabled={!isLocalView || !localAnchorId}
                  value={localDistance}
                  onChange={(event) => setLocalDistance(Number(event.target.value))}
                >
                  {[0, 1, 2, 3, 4, 5].map((distance) => (
                    <option key={distance} value={distance}>{distance}</option>
                  ))}
                </select>
              </label>
              <div aria-label="Blutlinienansicht" className="view-filter-group" role="group">
                <span className="view-filter-group-label">Blutlinie</span>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick(null)}
                >
                  Alle Personen
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('blood')}
                >
                  Nur Blutsverwandte
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('direct-ancestors')}
                >
                  Direkte Vorfahren
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('extended-direct-ancestors')}
                >
                  Erweiterte direkte Vorfahren
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('descendants')}
                >
                  Nachkommen
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('extended-descendants')}
                >
                  Erweiterte Nachkommen
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('direct-ancestors-and-descendants')}
                >
                  Direkte Vor und Nachfahren
                </button>
                <button
                  className="view-toggle view-filter-button"
                  type="button"
                  onClick={() => handleBloodlineModeClick('extended-direct-ancestors-and-descendants')}
                >
                  Erweiterte direkte Vor und Nachfahren
                </button>
              </div>
              <label className="view-toggle">
                <input
                  aria-label="Leafs ausblenden"
                  checked={hideLeaves}
                  type="checkbox"
                  onChange={(event) => setHideLeaves(event.target.checked)}
                />
                <span>Leafs ausblenden</span>
              </label>
              <label className="view-toggle">
                <input
                  checked={highlightParentCount}
                  type="checkbox"
                  onChange={(event) => setHighlightParentCount(event.target.checked)}
                />
                <span>Personen ohne genau zwei Eltern hervorheben</span>
              </label>
            </div>
          </div>
          {appliedBloodlineFilter?.mode === 'direct-ancestors' && (
            <AncestorCompleteness
              document={document}
              anchorId={appliedBloodlineFilter.anchorPersonId}
              selectedPersonId={selectedPerson?.id ?? null}
              onPersonClick={handleAncestorCompletenessNavigation}
            />
          )}
          <div
            ref={flowSurfaceRef}
            className={`flow-surface${viewMode === 'force' ? ' flow-surface--force' : ''}${
              viewMode === 'marriage' || viewMode === 'parents'
                ? ' flow-surface--marriage'
                : ''
            }`}
          >
            <PersonNodeAppearanceContext value={personNodeAppearance}>{isGenerationView ? (
              <GenerationTreeView
                document={visibleDocument}
                fullDocument={document}
                selection={selection}
                fitViewRequest={fitViewRequest}
                focusPersonId={focusPersonId}
                focusRequest={focusRequest}
                onSelectPerson={(personId) => {
                  searchCursorRef.current = searchMatches.findIndex((person) => person.id === personId)
                  if (isLocalView && personId) setLocalAnchorId(personId)
                  setSelection(personId ? { type: 'person', id: personId } : undefined)
                }}
              />
            ) : viewMode === 'force' ? (
              <ForceTreeView
                projection={projection}
                positionOverrides={viewChanged ? emptyPositionOverrides : forcePositions}
                onManualPositionChange={handleForcePositionChange}
                focusPersonId={focusPersonId}
                focusRequest={focusRequest}
                fitViewRequest={fitViewRequest}
              />
            ) : viewMode === 'marriage' ? marriageProjection ? (
              <MarriageLayoutView
                projection={marriageProjection}
                selection={selection}
                positionOverrides={marriagePositions}
                onPositionChange={handleMarriagePositionChange}
                onNodeClick={handleMarriageNodeClick}
                onRelationshipClick={(relationshipId) => {
                  setIsCreatingPerson(false)
                  setMergeSourceId(null)
                  setConnectionDraft(null)
                  setSelection({ type: 'relationship', id: relationshipId })
                }}
                onPaneClick={() => {
                  setIsCreatingPerson(false)
                  setMergeSourceId(null)
                  setConnectionDraft(null)
                  setSelection(undefined)
                }}
                onConnect={handleConnect}
                isValidConnection={(connection) => classifyCurrentConnection(connection).ok}
                focusPersonId={focusPersonId}
                focusRequest={focusRequest}
                fitViewRequest={fitViewRequest}
              />
            ) : (
              <div
                className="marriage-layout-status"
                role={marriageLayoutError ? 'alert' : 'status'}
              >
                {marriageLayoutError
                  ? `Eheansicht konnte nicht berechnet werden: ${marriageLayoutError}`
                  : 'Eheansicht wird angeordnet …'}
              </div>
            ) : viewMode === 'parents' && parentsProjection ? (
              <MarriageLayoutView
                projection={parentsProjection}
                selection={selection}
                positionOverrides={parentsLayoutPositions}
                onPositionChange={handleParentsLayoutPositionChange}
                onNodeClick={handleMarriageNodeClick}
                onRelationshipClick={(relationshipId) => {
                  setIsCreatingPerson(false)
                  setMergeSourceId(null)
                  setConnectionDraft(null)
                  setSelection({ type: 'relationship', id: relationshipId })
                }}
                onPaneClick={() => {
                  setIsCreatingPerson(false)
                  setMergeSourceId(null)
                  setConnectionDraft(null)
                  setSelection(undefined)
                }}
                onConnect={handleConnect}
                isValidConnection={(connection) => classifyCurrentConnection(connection).ok}
                focusPersonId={focusPersonId}
                focusRequest={focusRequest}
                fitViewRequest={fitViewRequest}
              />
            ) : (
            <CompactOverviewFlow
              enabled={compactOverview}
              fitRequest={fitViewRequest}
              focusPersonId={focusPersonId}
              focusRequest={focusRequest}
              nodes={projection.nodes}
              edges={projection.edges}
              nodeTypes={nodeTypes}
              connectionMode={ConnectionMode.Loose}
              fitView
              fitViewOptions={projection.fitViewOptions}
              minZoom={0.01}
              maxZoom={1.4}
              nodesConnectable
              nodesDraggable
              elevateEdgesOnSelect
              panOnDrag
              onNodesChange={handleNodesChange}
              onNodeClick={(_event, node) => {
                if (node.type === 'child-group') {
                  setIsCreatingPerson(false)
                  setMergeSourceId(null)
                  setConnectionDraft(null)
                  setSelection({ type: 'child-group', id: node.id })
                  return
                }

                if (mergeSourceId) {
                  handleMergeCandidate(node.id)
                  return
                }

                setIsCreatingPerson(false)
                setConnectionDraft(null)
                searchCursorRef.current = searchMatches.findIndex((person) => person.id === node.id)
                if (isLocalView) {
                  setLocalAnchorId(node.id)
                }
                setSelection({ type: 'person', id: node.id })
              }}
              onEdgeClick={(_event, edge) => {
                setIsCreatingPerson(false)
                setConnectionDraft(null)
                setSelection({ type: 'relationship', id: edge.id })
              }}
              onPaneClick={() => {
                setIsCreatingPerson(false)
                setMergeSourceId(null)
                setConnectionDraft(null)
                setSelection(undefined)
              }}
              onConnect={handleConnect}
              isValidConnection={(connection) => classifyCurrentConnection(connection).ok}
              proOptions={proOptions}
            >
              {!compactOverview && <FitViewOnRequest request={fitViewRequest} />}
              <CenterPersonOnSave
                personId={personToCenter}
                surfaceRef={flowSurfaceRef}
                onCentered={handlePersonCentered}
              />
              {!compactOverview && <FocusPersonOnRequest personId={focusPersonId} request={focusRequest} />}
              <Background color="#d9d0c2" gap={24} size={1} />
              {!compactOverview && <Controls showInteractive={false} position="bottom-left" />}
            </CompactOverviewFlow>
            )}</PersonNodeAppearanceContext>
            {viewMode === 'marriage' && marriageProjection &&
              (marriageLayoutProgress || marriageLayoutError) && (
                <div
                  className={`marriage-optimization-status${
                    marriageLayoutError ? ' marriage-optimization-status--error' : ''
                  }`}
                  role={marriageLayoutError ? 'alert' : 'status'}
                >
                  {marriageLayoutError
                    ? `Optimierung angehalten: ${marriageLayoutError}`
                    : marriageLayoutProgress ? (
                      <>
                        <span>
                          Runde {marriageLayoutProgress.round} ·{' '}
                          {marriageLayoutProgress.candidatesChecked}/
                          {marriageLayoutProgress.candidatesTotal} ·{' '}
                          {Math.round(marriageLayoutProgress.edgeLength).toLocaleString('de-CH')} px
                        </span>
                        <div
                          className="marriage-layout-progress"
                          role="progressbar"
                          aria-label="Fortschritt der Greedy-Optimierung"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={marriageLayoutProgressPercentage}
                          aria-valuetext={`Runde ${marriageLayoutProgress.round}, Ehe ${marriageLayoutProgress.marriageIndex} von ${marriageLayoutProgress.marriageCount}, ${marriageLayoutProgress.candidatesChecked} von ${marriageLayoutProgress.candidatesTotal} Geschwisterverschiebungen geprüft, Kantenlängensumme ${Math.round(marriageLayoutProgress.edgeLength)} Pixel`}
                        >
                          <span
                            className="marriage-layout-progress-fill"
                            style={{ width: `${marriageLayoutProgressPercentage}%` }}
                          />
                        </div>
                      </>
                    ) : null}
                </div>
              )}
            {visiblePersonCount === 0 && (
              <div className="empty-canvas" aria-live="polite">
                <div className="empty-canvas-icon" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                  <p className="empty-canvas-title">
                    {document.persons.length === 0 ? 'Keine Personen' : 'Keine Treffer in der Ansicht'}
                  </p>
                <p className="empty-canvas-copy">
                  {document.persons.length === 0
                    ? 'Erste Person anlegen.'
                    : 'Die aktiven Filter zeigen keine Personen.'}
                </p>
              </div>
            )}
          </div>
        </section>

        {!isGenerationView && <aside className="inspector-panel" aria-label="Detailinspektor">
          {viewMode === 'force' ? (
            <div className="inspector-placeholder inspector-placeholder--readonly">
              <span className="inspector-kicker">Federungsansicht</span>
              <h2>Nur Ansicht</h2>
              <p>Diese Ansicht ist schreibgeschützt.</p>
              <p>Nodes können verschoben werden, Stammbaumdaten bleiben unverändert.</p>
            </div>
          ) : selectedChildGroup ? (
            <ChildGroupInspector
              group={selectedChildGroup}
              onExpand={handleExpandChildGroup}
            />
          ) : isCreatingPerson || selection?.type === 'person' ? (
            <PersonInspector
              person={isCreatingPerson ? null : selectedPerson}
              onSave={handlePersonSave}
              onCancel={handlePersonCancel}
              onMerge={handleMergeStart}
              onRemove={handlePersonRemove}
              mergeMode={Boolean(mergeSourceId)}
            />
          ) : connectionDraft || selection?.type === 'relationship' ? (
            <RelationshipInspector
              relationship={inspectorRelationship}
              relationshipType={connectionDraft?.relationshipType}
              sourcePerson={sourcePerson}
              targetPerson={targetPerson}
              commonChildren={commonChildren}
              canCollapseChildren={Boolean(collapsibleChildGroup)}
              onCollapseChildren={collapsibleChildGroup ? handleCollapseChildren : undefined}
              onSave={handleRelationshipSave}
              onCancel={handleRelationshipCancel}
              onRemove={handleRelationshipRemove}
            />
          ) : selection ? (
            <div className="inspector-placeholder">
              <p className="section-label">Auswahl</p>
              <p>Details werden hier bearbeitet.</p>
            </div>
          ) : (
            <div className="inspector-placeholder inspector-placeholder--empty">
              <span className="inspector-kicker">Inspektor</span>
              <h2>Wähle ein Objekt</h2>
              <p>Personen und Beziehungen erscheinen hier mit ihren Details.</p>
            </div>
          )}
        </aside>}

        <DuplicatePairsPanel
          document={document}
          isExpanded={showDuplicates}
          onToggle={() => setShowDuplicates((expanded) => !expanded)}
          onPersonClick={handleDuplicatePersonNavigation}
        />
      </div>
    </main>
  )
}

export default App
