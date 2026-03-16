import { memo } from 'react';
import type { Node, NodeProps } from '@xyflow/react';
import type { GroupData } from '../../types';

function GroupNode({ data, selected }: NodeProps<Node<GroupData>>) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 'var(--radius-lg)',
        border: `1.5px dashed ${selected ? 'var(--accent-indigo)' : 'var(--border-strong)'}`,
        background: selected
          ? 'rgba(129, 140, 248, 0.03)'
          : 'rgba(255, 255, 255, 0.015)',
        transition: 'all 200ms ease',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: -10,
          left: 12,
          fontSize: 11,
          fontWeight: 600,
          fontFamily: 'var(--font-sans)',
          color: selected ? 'var(--accent-indigo)' : 'var(--text-tertiary)',
          background: 'var(--bg-base)',
          padding: '1px 8px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-subtle)',
          letterSpacing: '0.02em',
        }}
      >
        {data.label || 'Group'}
      </div>
    </div>
  );
}

export default memo(GroupNode);
