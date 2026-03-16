import { memo } from 'react';
import type { Node, NodeProps } from '@xyflow/react';
import type { FlowchartData } from '../../types';
import NodeHandles from '../shared/NodeHandles';

const SHAPE_STYLES: Record<string, { border: string; accent: string; bg: string }> = {
  process: {
    border: 'var(--border-default)',
    accent: 'var(--accent-indigo)',
    bg: 'var(--bg-card)',
  },
  decision: {
    border: 'rgba(251, 191, 36, 0.3)',
    accent: 'var(--accent-amber)',
    bg: 'var(--bg-card)',
  },
  terminal: {
    border: 'rgba(52, 211, 153, 0.3)',
    accent: 'var(--accent-emerald)',
    bg: 'var(--bg-card)',
  },
};

function FlowchartNode({ data, selected }: NodeProps<Node<FlowchartData>>) {
  const s = SHAPE_STYLES[data.shape] || SHAPE_STYLES.process;

  if (data.shape === 'decision') {
    return (
      <div style={{ position: 'relative', width: 110, height: 110 }}>
        <NodeHandles />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px solid ${selected ? s.accent : s.border}`,
            background: s.bg,
            transform: 'rotate(45deg)',
            borderRadius: 'var(--radius-sm)',
            boxShadow: selected
              ? `0 0 0 1px ${s.accent}, 0 0 16px var(--accent-amber-dim)`
              : 'var(--shadow-sm)',
            transition: 'all 200ms ease',
          }}
        >
          <span
            style={{
              transform: 'rotate(-45deg)',
              fontSize: 12,
              fontWeight: 500,
              color: 'var(--text-primary)',
              textAlign: 'center',
              padding: 4,
              maxWidth: 70,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-sans)',
            }}
          >
            {data.label || 'Condition'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minWidth: 120,
        maxWidth: 200,
        border: `1px solid ${selected ? s.accent : s.border}`,
        background: s.bg,
        borderRadius: data.shape === 'terminal' ? 100 : 'var(--radius-md)',
        padding: '8px 18px',
        textAlign: 'center',
        boxShadow: selected
          ? `0 0 0 1px ${s.accent}, 0 0 16px ${data.shape === 'terminal' ? 'var(--accent-emerald-dim)' : 'var(--accent-indigo-dim)'}`
          : 'var(--shadow-sm)',
        transition: 'all 200ms ease',
        cursor: 'pointer',
      }}
    >
      <NodeHandles />
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-sans)',
        }}
      >
        {data.label || 'Untitled'}
      </span>
    </div>
  );
}

export default memo(FlowchartNode);
