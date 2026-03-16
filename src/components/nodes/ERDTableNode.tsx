import { memo } from 'react';
import type { Node, NodeProps } from '@xyflow/react';
import { Key, Link } from 'lucide-react';
import type { ERDTableData } from '../../types';
import { MAX_VISIBLE_COLUMNS } from '../../constants/ui';
import NodeHandles from '../shared/NodeHandles';

function ERDTableNode({ data, selected }: NodeProps<Node<ERDTableData>>) {
  const columns = data.columns ?? [];

  return (
    <div
      style={{
        minWidth: 200,
        background: 'var(--bg-card)',
        border: `1px solid ${selected ? 'var(--accent-amber)' : 'var(--border-default)'}`,
        borderRadius: 'var(--radius-md)',
        boxShadow: selected
          ? '0 0 0 1px var(--accent-amber), var(--shadow-glow-amber)'
          : 'var(--shadow-sm)',
        transition: 'all 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
        overflow: 'hidden',
      }}
    >
      <NodeHandles />

      {/* Table header */}
      <div
        style={{
          padding: '8px 14px',
          background: 'var(--accent-amber-dim)',
          borderBottom: '1px solid rgba(251, 191, 36, 0.15)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--accent-amber)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {data.tableName || 'untitled_table'}
        </span>
      </div>

      {/* Columns */}
      {columns.length > 0 ? (
        <div>
          {columns.slice(0, MAX_VISIBLE_COLUMNS).map((col, i) => (
            <div
              key={col.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 14px',
                borderBottom: i < Math.min(columns.length, MAX_VISIBLE_COLUMNS) - 1 ? '1px solid var(--border-subtle)' : 'none',
              }}
            >
              {col.isPrimaryKey && <Key size={10} style={{ color: 'var(--accent-amber)', flexShrink: 0 }} />}
              {col.isForeignKey && !col.isPrimaryKey && <Link size={10} style={{ color: 'var(--accent-indigo)', flexShrink: 0 }} />}
              {!col.isPrimaryKey && !col.isForeignKey && <span style={{ width: 10, flexShrink: 0 }} />}
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                }}
              >
                {col.name}
              </span>
              <span
                style={{
                  fontSize: 10,
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  flexShrink: 0,
                }}
              >
                {col.dataType}
              </span>
            </div>
          ))}
          {columns.length > MAX_VISIBLE_COLUMNS && (
            <div
              style={{
                padding: '4px 14px',
                fontSize: 10,
                color: 'var(--text-muted)',
                textAlign: 'center',
                fontFamily: 'var(--font-mono)',
              }}
            >
              +{columns.length - MAX_VISIBLE_COLUMNS} more
            </div>
          )}
        </div>
      ) : (
        <div
          style={{
            padding: '8px 14px',
            fontSize: 11,
            color: 'var(--text-muted)',
            fontStyle: 'italic',
          }}
        >
          No columns
        </div>
      )}
    </div>
  );
}

export default memo(ERDTableNode);
