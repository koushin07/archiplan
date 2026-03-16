import { Handle, Position } from '@xyflow/react';
import { HANDLE_STYLE } from '../../constants/styles';

/**
 * Renders all 8 bidirectional handles (source + target at each of 4 positions).
 * Used by LogicBoxNode, ERDTableNode, and FlowchartNode.
 */
export default function NodeHandles() {
  return (
    <>
      <Handle type="target" position={Position.Top} id="top-target" style={{ ...HANDLE_STYLE, top: -4 }} />
      <Handle type="source" position={Position.Top} id="top-source" style={{ ...HANDLE_STYLE, top: -4 }} />
      <Handle type="target" position={Position.Left} id="left-target" style={{ ...HANDLE_STYLE, left: -4 }} />
      <Handle type="source" position={Position.Left} id="left-source" style={{ ...HANDLE_STYLE, left: -4 }} />
      <Handle type="target" position={Position.Bottom} id="bottom-target" style={{ ...HANDLE_STYLE, bottom: -4 }} />
      <Handle type="source" position={Position.Bottom} id="bottom-source" style={{ ...HANDLE_STYLE, bottom: -4 }} />
      <Handle type="target" position={Position.Right} id="right-target" style={{ ...HANDLE_STYLE, right: -4 }} />
      <Handle type="source" position={Position.Right} id="right-source" style={{ ...HANDLE_STYLE, right: -4 }} />
    </>
  );
}
