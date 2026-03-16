import { memo } from 'react';
import type { Node, NodeProps } from '@xyflow/react';
import { Paperclip } from 'lucide-react';
import type { LogicBoxData } from '../../types';
import { NODE_COLORS } from '../../constants/styles';
import { MAX_VISIBLE_FIELDS } from '../../constants/ui';
import { stripHtml } from '../../utils/text';
import NodeHandles from '../shared/NodeHandles';

function LogicBoxNode({ data, selected }: NodeProps<Node<LogicBoxData>>) {
  const colors = NODE_COLORS[data.color] || NODE_COLORS.indigo;
  const fields = data.fields ?? [];
  const attachmentCount = data.attachments?.length ?? 0;
  const notesText = data.notes ? stripHtml(data.notes) : '';
  const hasContent = fields.length > 0 || notesText.length > 0;

  const visibleFields = fields.slice(0, MAX_VISIBLE_FIELDS);
  const overflowCount = fields.length - MAX_VISIBLE_FIELDS;

  return (
    <div
      style={{
        minWidth: 180,
        maxWidth: 260,
        background: 'var(--bg-card)',
        border: `1px solid ${selected ? colors.accent : 'var(--border-default)'}`,
        borderRadius: 'var(--radius-md)',
        boxShadow: selected
          ? `0 0 0 1px ${colors.accent}, 0 0 20px ${colors.bg}`
          : 'var(--shadow-sm)',
        transition: 'all 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
        overflow: 'hidden',
      }}
    >
      {/* Colored top accent bar */}
      <div style={{ height: 3, background: colors.accent, opacity: 0.7 }} />

      <NodeHandles />

      {/* Header: label + attachment badge */}
      <div style={{ padding: '8px 12px 6px', display: 'flex', alignItems: 'center', gap: 6 }}>
        <div
          style={{
            flex: 1,
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {data.label || 'Untitled'}
        </div>
        {attachmentCount > 0 && (
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              fontSize: 10,
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)',
              flexShrink: 0,
            }}
          >
            <Paperclip size={10} />
            {attachmentCount}
          </span>
        )}
      </div>

      {/* Fields preview */}
      {visibleFields.length > 0 && (
        <div
          style={{
            margin: '0 12px 8px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          {visibleFields.map((field, i) => (
            <div
              key={field.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 8px',
                borderBottom: i < visibleFields.length - 1 ? '1px solid var(--border-subtle)' : 'none',
              }}
            >
              <span
                style={{
                  flex: 1,
                  fontSize: 10,
                  color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {field.name || 'unnamed'}
              </span>
              <span
                style={{
                  fontSize: 9,
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)',
                  flexShrink: 0,
                  padding: '0 4px',
                  borderRadius: 3,
                  background: 'var(--bg-card)',
                }}
              >
                {field.type}
              </span>
              {field.required && (
                <span style={{ fontSize: 9, color: colors.accent, fontWeight: 700, flexShrink: 0 }}>*</span>
              )}
            </div>
          ))}
          {overflowCount > 0 && (
            <div
              style={{
                padding: '2px 8px',
                fontSize: 9,
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                textAlign: 'center',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              +{overflowCount} more
            </div>
          )}
        </div>
      )}

      {/* Notes preview (only when no fields) */}
      {fields.length === 0 && notesText.length > 0 && (
        <div
          style={{
            margin: '0 12px 8px',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            fontSize: 10,
            color: 'var(--text-tertiary)',
            fontFamily: 'var(--font-sans)',
            lineHeight: 1.4,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {notesText.slice(0, 80)}
        </div>
      )}

      {/* Empty hint */}
      {!hasContent && (
        <div
          style={{
            padding: '0 12px 8px',
            fontSize: 10,
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Click to add details
        </div>
      )}
    </div>
  );
}

export default memo(LogicBoxNode);
