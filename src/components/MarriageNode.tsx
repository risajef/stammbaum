import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'

import {
  marriageLayoutHandleIds,
  type MarriageNodeData,
} from '../graph/graph-projection'

type MarriageGraphNode = Node<MarriageNodeData, 'marriage'>

function MarriageNode({ data, selected }: NodeProps<MarriageGraphNode>) {
  return (
    <div
      className={`marriage-node nopan${selected ? ' marriage-node--selected' : ''}`}
      data-testid={`marriage-node-${data.marriageId}`}
      aria-label={`Heirat: ${data.title}`}
      title={data.title}
    >
      <Handle
        className="marriage-node-handle"
        type="target"
        position={Position.Left}
        id={marriageLayoutHandleIds.marriagePartnerLeft}
        isConnectable={false}
      />
      <Handle
        className="marriage-node-handle"
        type="target"
        position={Position.Right}
        id={marriageLayoutHandleIds.marriagePartnerRight}
        isConnectable={false}
      />
      <Handle
        className="marriage-node-handle"
        type="source"
        position={Position.Bottom}
        id={marriageLayoutHandleIds.marriageChildren}
        isConnectable={false}
      />
      <span aria-hidden="true">{data.label}</span>
    </div>
  )
}

export default MarriageNode
