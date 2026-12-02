import { useCallback, useEffect, useState } from 'react'
import {
  Background,
  ConnectionMode,
  Controls,
  ReactFlow,
  useReactFlow,
  type Connection,
  type NodeChange,
  type NodePositionChange,
  type Node,
} from '@xyflow/react'

import type {
  ChildGroupNodeData,
  GraphSelection,
  MarriageNodeData,
  MarriageLayoutProjection,
  PersonNodeData,
} from '../graph/graph-projection'
import type { Position } from '../domain/types'
import ChildGroupNode from './ChildGroupNode'
import MarriageNode from './MarriageNode'
import PersonNode from './PersonNode'

const nodeTypes = { person: PersonNode, 'child-group': ChildGroupNode, marriage: MarriageNode }
const proOptions = { hideAttribution: true }
type MarriageGraphNode = MarriageLayoutProjection['nodes'][number]
type MarriageGraphEdge = MarriageLayoutProjection['edges'][number]

interface MarriageLayoutViewProps {
  projection: MarriageLayoutProjection
  selection: GraphSelection
  positionOverrides: ReadonlyMap<string, Position>
  onPositionChange: (nodeId: string, position: Position) => void
  onNodeClick: (node: MarriageGraphNode) => void
  onRelationshipClick: (relationshipId: string) => void
  onPaneClick: () => void
  onConnect: (connection: Connection) => void
  isValidConnection: (connection: Connection | MarriageGraphEdge) => boolean
  focusPersonId?: string | null
  focusRequest?: number
  fitViewRequest?: number
}

const isPositionChange = (
  change: NodeChange<MarriageGraphNode>,
): change is NodePositionChange => change.type === 'position' && Boolean(change.position)

function FocusPersonOnRequest({
  personId,
  request,
}: {
  personId: string | null | undefined
  request: number
}) {
  const { getNode, setCenter } = useReactFlow()

  useEffect(() => {
    if (!personId || request === 0) return
    const node = getNode(personId)
    if (!node) return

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

function FitViewOnRequest({ request }: { request: number }) {
  const { fitView } = useReactFlow()

  useEffect(() => {
    if (request === 0) return
    void fitView({ padding: 0.2, minZoom: 0.01, maxZoom: 1.4 })
  }, [fitView, request])

  return null
}

function MarriageLayoutView({
  projection,
  selection,
  positionOverrides,
  onPositionChange,
  onNodeClick,
  onRelationshipClick,
  onPaneClick,
  onConnect,
  isValidConnection,
  focusPersonId = null,
  focusRequest = 0,
  fitViewRequest = 0,
}: MarriageLayoutViewProps) {
  const [nodes, setNodes] = useState<MarriageLayoutProjection['nodes']>(projection.nodes)

  useEffect(() => {
    setNodes(projection.nodes)
  }, [projection.nodes])

  const visibleNodes: MarriageLayoutProjection['nodes'] = nodes.map((node) => {
    const position = positionOverrides.get(node.id) ?? node.position
    if (typeof node.data.personId === 'string') {
      const personNode = node as Node<PersonNodeData>
      const selected = selection?.type === 'person' && selection.id === personNode.id
      return {
        ...personNode,
        position,
        selected,
        data: { ...personNode.data, selected },
      }
    }
    if (typeof node.data.groupId === 'string') {
      const childGroupNode = node as Node<ChildGroupNodeData>
      const selected = selection?.type === 'child-group' && selection.id === childGroupNode.id
      return { ...childGroupNode, position, selected }
    }

    const marriageNode = node as Node<MarriageNodeData>
    const selected = selection?.type === 'relationship' &&
      selection.id === marriageNode.data.marriageId
    return { ...marriageNode, position, selected }
  })
  const visibleEdges = projection.edges.map((edge) => {
    const selectedRelationshipId = selection?.type === 'relationship' ? selection.id : null
    const selected = Boolean(
      selectedRelationshipId &&
      (edge.data?.relationshipId === selectedRelationshipId ||
        edge.data?.representedRelationshipIds?.includes(selectedRelationshipId)),
    )
    const classNames = (edge.className ?? '').split(/\s+/).filter(
      (className) => className && className !== 'relationship-edge--selected',
    )
    if (selected) classNames.push('relationship-edge--selected')
    return { ...edge, selected, className: classNames.join(' ') }
  })

  const handleNodesChange = useCallback((changes: NodeChange<MarriageGraphNode>[]) => {
    const positionChanges = changes.filter(isPositionChange)
    if (positionChanges.length === 0) return

    setNodes((current) => current.map((node) => {
      const change = positionChanges.find((candidate) => candidate.id === node.id)
      return change?.position ? { ...node, position: change.position } : node
    }))
    positionChanges.forEach((change) => {
      if (change.position) onPositionChange(change.id, change.position)
    })
  }, [onPositionChange])

  return (
    <div className="marriage-layout-view" data-testid="marriage-layout-view">
      <ReactFlow
        nodes={visibleNodes}
        edges={visibleEdges}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={projection.fitViewOptions}
        minZoom={0.01}
        maxZoom={1.4}
        nodesConnectable
        nodesDraggable
        elementsSelectable
        edgesReconnectable={false}
        panOnDrag
        onNodesChange={handleNodesChange}
        onNodeClick={(_event, node) => onNodeClick(node)}
        onEdgeClick={(_event, edge) => {
          const relationshipId = edge.data?.relationshipId
          if (relationshipId) onRelationshipClick(relationshipId)
        }}
        onPaneClick={onPaneClick}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        proOptions={proOptions}
      >
        <FitViewOnRequest request={fitViewRequest} />
        <FocusPersonOnRequest personId={focusPersonId} request={focusRequest} />
        <Background color="#d9d0c2" gap={24} size={1} />
        <Controls showInteractive={false} position="bottom-left" />
      </ReactFlow>
    </div>
  )
}

export default MarriageLayoutView
