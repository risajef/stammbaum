import { useContext, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import {
  ControlButton,
  Controls,
  Position,
  ReactFlow,
  getViewportForBounds,
  type Edge,
  type Node,
  type ReactFlowProps,
  type Viewport,
} from '@xyflow/react'

import { relationshipHandleIds } from '../graph/relationship-connection'
import { getPersonCategoryColor, PersonNodeAppearanceContext } from './PersonNode'

const cardWidth = 148
const cardHeight = 88
const detailZoom = 0.65
const minZoom = 0.01
const maxZoom = 1.4
const initialViewport = { x: 0, y: 0, zoom: minZoom }
const noNodes: Node[] = []
const noEdges: Edge[] = []

interface Size {
  width: number
  height: number
}

function nodeBounds(nodes: Node[]) {
  let left = Infinity
  let right = -Infinity
  let top = Infinity
  let bottom = -Infinity
  for (const { position: { x, y } } of nodes) {
    left = Math.min(left, x)
    right = Math.max(right, x + cardWidth)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y + cardHeight)
  }
  return { x: left, y: top, width: right - left, height: bottom - top }
}

function centerNode(node: Node, size: Size): Viewport {
  const zoom = 1.05
  return {
    x: size.width / 2 - (node.position.x + cardWidth / 2) * zoom,
    y: size.height / 2 - (node.position.y + cardHeight / 2) * zoom,
    zoom,
  }
}

function offscreenEndpoint(node: Node): Node {
  const width = node.measured?.width ?? node.width ?? cardWidth
  const isGroup = node.type === 'child-group'
  const height = node.measured?.height ?? node.height ?? (isGroup ? 72 : cardHeight)
  const handles: NonNullable<Node['handles']> = [
    { id: relationshipHandleIds.childTarget, type: 'target', position: Position.Top, x: width / 2, y: 0, width: 0, height: 0 },
    { id: relationshipHandleIds.parentSource, type: 'source', position: Position.Bottom, x: width / 2, y: height, width: 0, height: 0 },
  ]
  if (isGroup || node.data.gender === 'woman') {
    handles.push({
      id: relationshipHandleIds.marriageSide,
      type: isGroup ? 'target' : 'source',
      position: Position.Left, x: 0, y: height / 2, width: 0, height: 0,
    })
  }
  if (isGroup || node.data.gender === 'man') {
    handles.push({
      id: relationshipHandleIds.marriageSide,
      type: 'source',
      position: Position.Right, x: width, y: height / 2, width: 0, height: 0,
    })
  }

  // React Flow can attach its normal interactive edges without mounting the offscreen card.
  return { ...node, width, height, handles, hidden: true, selectable: false, draggable: false }
}

interface CanvasProps {
  nodes: Node[]
  edges: Edge[]
  nodesById: Map<string, Node>
  size: Size
  viewport: Viewport
}

function CompactGraph({ nodes, edges, nodesById, size, viewport }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { personColors } = useContext(PersonNodeAppearanceContext)
  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.ceil(size.width * ratio)
    canvas.height = Math.ceil(size.height * ratio)
    const context = canvas.getContext('2d')
    if (!context) return

    context.setTransform(viewport.zoom * ratio, 0, 0, viewport.zoom * ratio, viewport.x * ratio, viewport.y * ratio)
    context.strokeStyle = '#879e98'
    context.lineWidth = 0.7 / viewport.zoom
    context.beginPath()
    const highlightedEdges = new Path2D()
    let highlightColor: string | undefined
    for (const edge of edges) {
      const source = nodesById.get(edge.source)
      const target = nodesById.get(edge.target)
      if (!source || !target) continue
      const color = edge.data?.highlighted ? edge.style?.stroke : undefined
      const path = typeof color === 'string' ? highlightedEdges : context
      if (typeof color === 'string') highlightColor = color
      path.moveTo(source.position.x + cardWidth / 2, source.position.y + cardHeight / 2)
      path.lineTo(target.position.x + cardWidth / 2, target.position.y + cardHeight / 2)
    }
    context.stroke()
    if (highlightColor) {
      context.strokeStyle = highlightColor
      context.lineWidth = 2 / viewport.zoom
      context.stroke(highlightedEdges)
    }

    const markWidth = Math.max(cardWidth, 2 / viewport.zoom)
    const markHeight = Math.max(cardHeight, 2 / viewport.zoom)
    for (const node of nodes) {
      const category = getPersonCategoryColor(personColors, node.data)
      context.fillStyle = category?.['--person-accent'] ?? (
        personColors.mode === 'gender' && node.data.gender === 'woman' ? '#ae6251' :
          personColors.mode === 'gender' && node.data.gender === 'man' ? '#37665f' : '#89918d'
      )
      const x = node.position.x + (cardWidth - markWidth) / 2
      const y = node.position.y + (cardHeight - markHeight) / 2
      context.fillRect(x, y, markWidth, markHeight)
      if (node.selected) {
        context.strokeStyle = '#ab631c'
        context.strokeRect(x, y, markWidth, markHeight)
      }
    }
  }, [edges, nodes, nodesById, personColors, size, viewport])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Kompakte Gesamtansicht"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}
    />
  )
}

interface CompactOverviewFlowProps extends ReactFlowProps {
  enabled: boolean
  fitRequest: number
  focusPersonId: string | null
  focusRequest: number
}

function LargeOverviewFlow({
  nodes = noNodes,
  edges = noEdges,
  fitRequest,
  focusPersonId,
  focusRequest,
  children,
  ...props
}: Omit<CompactOverviewFlowProps, 'enabled'>) {
  const surfaceRef = useRef<HTMLDivElement>(null)
  const lastFitRequest = useRef<number | null>(null)
  const lastFocusRequest = useRef(focusRequest)
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })
  const [viewport, setViewport] = useState<Viewport>(initialViewport)
  const ready = size.width > 0 && size.height > 0
  const compact = !ready || viewport.zoom < detailZoom

  const nodesById = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes])
  const bounds = useMemo(() => nodeBounds(nodes), [nodes])

  useLayoutEffect(() => {
    const surface = surfaceRef.current
    if (!surface) return
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = surface
      setSize((old) => old.width === width && old.height === height ? old : { width, height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(surface)
    return () => observer.disconnect()
  }, [])

  function fit() {
    setViewport(getViewportForBounds(bounds, size.width, size.height, minZoom, maxZoom, 0.2))
  }

  useLayoutEffect(() => {
    if (!ready || lastFitRequest.current === fitRequest) return
    lastFitRequest.current = fitRequest
    setViewport(getViewportForBounds(bounds, size.width, size.height, minZoom, maxZoom, 0.2))
  }, [bounds, fitRequest, ready, size])

  useLayoutEffect(() => {
    if (!ready || lastFocusRequest.current === focusRequest || !focusPersonId) return
    const node = nodesById.get(focusPersonId)
    if (!node) return
    lastFocusRequest.current = focusRequest
    setViewport(centerNode(node, size))
  }, [focusPersonId, focusRequest, nodesById, ready, size])

  const visible = useMemo(() => {
    if (compact) return { nodes: noNodes, edges: noEdges }
    const margin = 180
    const minX = (-viewport.x - margin) / viewport.zoom - cardWidth
    const minY = (-viewport.y - margin) / viewport.zoom - cardHeight
    const maxX = (size.width - viewport.x + margin) / viewport.zoom
    const maxY = (size.height - viewport.y + margin) / viewport.zoom
    const inView = nodes.filter(({ position: { x, y }, dragging }) => (
      dragging || (x >= minX && x <= maxX && y >= minY && y <= maxY)
    ))
    const ids = new Set(inView.map(({ id }) => id))
    const visibleEdges = edges.filter(({ source, target }) => ids.has(source) || ids.has(target))
    const offscreenIds = new Set<string>()
    for (const { source, target } of visibleEdges) {
      if (!ids.has(source)) offscreenIds.add(source)
      if (!ids.has(target)) offscreenIds.add(target)
    }
    const endpoints = [...offscreenIds].flatMap((id) => {
      const node = nodesById.get(id)
      return node ? [offscreenEndpoint(node)] : []
    })
    return { nodes: [...inView, ...endpoints], edges: visibleEdges }
  }, [compact, edges, nodes, nodesById, size, viewport])

  function zoomIntoOverview(event: MouseEvent<HTMLDivElement>) {
    if (!compact || !(event.target instanceof Element) || !event.target.closest('.react-flow__pane')) return
    const rect = surfaceRef.current?.getBoundingClientRect()
    if (!rect) return
    const x = (event.clientX - rect.left - viewport.x) / viewport.zoom
    const y = (event.clientY - rect.top - viewport.y) / viewport.zoom
    let closest: Node | undefined
    let distance = Infinity
    for (const node of nodes) {
      const score = (x - node.position.x - cardWidth / 2) ** 2 + (y - node.position.y - cardHeight / 2) ** 2
      if (score < distance) {
        closest = node
        distance = score
      }
    }
    if (closest) setViewport(centerNode(closest, size))
  }

  return (
    <div ref={surfaceRef} onDoubleClickCapture={zoomIntoOverview} style={{ position: 'absolute', inset: 0 }}>
      <ReactFlow
        {...props}
        fitView={false}
        nodes={visible.nodes}
        edges={visible.edges}
        viewport={viewport}
        onViewportChange={setViewport}
        zoomOnDoubleClick={!compact}
      >
        {children}
        <Controls showInteractive={false} showFitView={false} position="bottom-left">
          <ControlButton onClick={fit} aria-label="Gesamten Baum zeigen" title="Gesamten Baum zeigen">⊡</ControlButton>
        </Controls>
        {compact && ready &&
          <CompactGraph nodes={nodes} edges={edges} nodesById={nodesById} size={size} viewport={viewport} />}
      </ReactFlow>
    </div>
  )
}

export default function CompactOverviewFlow({
  enabled,
  fitRequest,
  focusPersonId,
  focusRequest,
  ...props
}: CompactOverviewFlowProps) {
  if (!enabled) return <ReactFlow {...props} />
  return <LargeOverviewFlow {...props} fitRequest={fitRequest} focusPersonId={focusPersonId} focusRequest={focusRequest} />
}
