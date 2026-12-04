import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  BaseEdge, ConnectionMode, Controls, EdgeText, Panel, ReactFlow, getSimpleBezierPath,
  useReactFlow, type Edge, type EdgeProps,
} from '@xyflow/react'

import type { FamilyTreeDocument } from '../domain/types'
import {
  createGenerationTreeProjector,
  type GenerationGraphNode,
  type GraphSelection,
  type RelationshipEdgeData,
} from '../graph/graph-projection'
import PersonNode from './PersonNode'

const nodeTypes = { person: PersonNode }
const proOptions = { hideAttribution: true }

function GenerationEdge({
  id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition,
  style, markerEnd, label, labelStyle, labelBgStyle, data,
}: EdgeProps<Edge<RelationshipEdgeData>>) {
  const [path, labelX, labelY] = getSimpleBezierPath({
    sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition,
  })
  return (
    <>
      <BaseEdge id={id} path={path} style={style} markerEnd={markerEnd} interactionWidth={0} />
      {label && (
        <g transform={`translate(${labelX} ${labelY}) scale(${data?.generationScale ?? 1})`}>
          <EdgeText x={0} y={0} label={label} labelStyle={labelStyle} labelBgStyle={labelBgStyle} labelBgPadding={[4, 2]} />
        </g>
      )}
    </>
  )
}

const edgeTypes = { generation: GenerationEdge }

interface GenerationTreeViewProps {
  document: FamilyTreeDocument
  fullDocument: FamilyTreeDocument
  selection: GraphSelection
  onSelectPerson: (personId: string | null) => void
  fitViewRequest: number
  focusPersonId: string | null
  focusRequest: number
}

function GenerationControls({ zoom, width, fitViewRequest, focusNode, focusRequest }: {
  zoom: number
  width: number
  fitViewRequest: number
  focusNode: GenerationGraphNode | undefined
  focusRequest: number
}) {
  const { getViewport, setViewport, setCenter, viewportInitialized } = useReactFlow()
  const handledFocusRequest = useRef(focusRequest)
  const previousOverview = useRef<{ width: number; zoom: number; fitViewRequest: number } | null>(null)
  const reset = useCallback(() => {
    void setViewport({ x: 0, y: 0, zoom })
  }, [setViewport, zoom])

  useEffect(() => {
    if (!viewportInitialized) return
    const previous = previousOverview.current
    previousOverview.current = { width, zoom, fitViewRequest }
    if (!previous || previous.width !== width || previous.fitViewRequest !== fitViewRequest) {
      reset()
    } else if (previous.zoom !== zoom) {
      const viewport = getViewport()
      void setViewport({ ...viewport, zoom: viewport.zoom * zoom / previous.zoom })
    }
  }, [fitViewRequest, getViewport, reset, setViewport, viewportInitialized, width, zoom])

  useEffect(() => {
    if (!viewportInitialized || !focusNode || focusRequest === handledFocusRequest.current) return
    handledFocusRequest.current = focusRequest
    void setCenter(
      focusNode.position.x + focusNode.width / 2,
      focusNode.position.y + focusNode.height / 2,
      { zoom: Math.max(zoom, 1 / focusNode.data.generationScale) },
    )
  }, [focusNode, focusRequest, setCenter, viewportInitialized, zoom])

  return (
    <>
      <Controls showInteractive={false} showFitView={false} position="bottom-left" />
      <Panel position="bottom-right">
        <button className="toolbar-button" type="button" onClick={reset}>Ganze Breite</button>
      </Panel>
    </>
  )
}

export default function GenerationTreeView({
  document, fullDocument, selection, onSelectPerson, fitViewRequest, focusPersonId, focusRequest,
}: GenerationTreeViewProps) {
  const container = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const project = useMemo(() => createGenerationTreeProjector(document, fullDocument), [document, fullDocument])
  const projection = useMemo(() => project(Math.max(1, width), selection), [project, selection, width])

  useLayoutEffect(() => {
    const element = container.current
    if (!element) return
    const measure = () => setWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="generation-tree-view" ref={container}>
      {width > 0 && (
        <ReactFlow
          nodes={projection.nodes}
          edges={projection.edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          connectionMode={ConnectionMode.Loose}
          defaultViewport={{ x: 0, y: 0, zoom: projection.zoom }}
          minZoom={Math.min(0.01, projection.zoom / 10)}
          maxZoom={projection.maxZoom}
          nodesConnectable={false}
          nodesDraggable={false}
          edgesReconnectable={false}
          edgesFocusable={false}
          deleteKeyCode={null}
          multiSelectionKeyCode={null}
          selectionKeyCode={null}
          onNodesChange={(changes) => {
            const selections = changes.filter((change) => change.type === 'select')
            if (selections.length > 0) {
              onSelectPerson(selections.find((change) => change.selected)?.id ?? null)
            }
          }}
          proOptions={proOptions}
        >
          <GenerationControls
            zoom={projection.zoom}
            width={width}
            fitViewRequest={fitViewRequest}
            focusNode={projection.nodes.find((node) => node.id === focusPersonId)}
            focusRequest={focusRequest}
          />
        </ReactFlow>
      )}
    </div>
  )
}
