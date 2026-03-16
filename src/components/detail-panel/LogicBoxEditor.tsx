import { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight, GripVertical } from 'lucide-react';
import type { LogicBoxData, Field, FieldType } from '../../types';
import RichTextEditor from './RichTextEditor';
import AttachmentsSection from './AttachmentsSection';
import { INPUT_STYLE, COLOR_PICKER_OPTIONS } from '../../constants/styles';

const FIELD_TYPES: FieldType[] = ['text', 'number', 'email', 'select', 'date', 'boolean', 'textarea'];

interface Props {
  data: LogicBoxData;
  onChange: (data: Partial<LogicBoxData>) => void;
}

export default function LogicBoxEditor({ data, onChange }: Props) {
  const [expandedFields, setExpandedFields] = useState<Set<string>>(new Set());

  const toggleFieldExpand = (fieldId: string) => {
    setExpandedFields((prev) => {
      const next = new Set(prev);
      if (next.has(fieldId)) next.delete(fieldId);
      else next.add(fieldId);
      return next;
    });
  };

  const addField = () => {
    const newField: Field = { id: crypto.randomUUID(), name: '', type: 'text', required: false };
    onChange({ fields: [...(data.fields || []), newField] });
  };

  const updateField = (fieldId: string, updates: Partial<Field>) => {
    onChange({ fields: data.fields.map((f) => (f.id === fieldId ? { ...f, ...updates } : f)) });
  };

  const removeField = (fieldId: string) => {
    onChange({ fields: data.fields.filter((f) => f.id !== fieldId) });
  };

  return (
    <div className="space-y-6">
      {/* Label */}
      <div>
        <SectionLabel>Label</SectionLabel>
        <input
          type="text"
          value={data.label}
          onChange={(e) => onChange({ label: e.target.value })}
          style={INPUT_STYLE}
          placeholder="Step name..."
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-indigo)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-default)'; }}
        />
      </div>

      {/* Color */}
      <div>
        <SectionLabel>Color</SectionLabel>
        <div className="flex gap-2">
          {COLOR_PICKER_OPTIONS.map((c) => (
            <button
              key={c.name}
              onClick={() => onChange({ color: c.name })}
              className="transition-transform duration-150"
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: c.css,
                border: data.color === c.name ? '2px solid var(--text-primary)' : '2px solid transparent',
                transform: data.color === c.name ? 'scale(1.15)' : 'scale(1)',
                boxShadow: data.color === c.name ? `0 0 8px ${c.css}` : 'none',
              }}
              title={c.name}
            />
          ))}
        </div>
      </div>

      {/* Fields */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <SectionLabel>Fields</SectionLabel>
          <button
            onClick={addField}
            className="flex items-center gap-1 text-[11px] font-medium transition-colors duration-150"
            style={{ color: 'var(--accent-indigo)' }}
          >
            <Plus size={12} /> Add field
          </button>
        </div>

        <div className="space-y-1.5">
          {(data.fields || []).map((field) => (
            <div
              key={field.id}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
              }}
            >
              <div className="flex items-center gap-1 px-2 py-1.5">
                <GripVertical size={12} style={{ color: 'var(--text-muted)', cursor: 'grab', flexShrink: 0 }} />
                <button onClick={() => toggleFieldExpand(field.id)} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }}>
                  {expandedFields.has(field.id) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                </button>
                <input
                  type="text"
                  value={field.name}
                  onChange={(e) => updateField(field.id, { name: e.target.value })}
                  className="flex-1 text-xs bg-transparent border-none focus:outline-none"
                  style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}
                  placeholder="Field name..."
                />
                <select
                  value={field.type}
                  onChange={(e) => updateField(field.id, { type: e.target.value as FieldType })}
                  className="text-[10px] rounded px-1.5 py-0.5"
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {FIELD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <label className="flex items-center gap-0.5 cursor-pointer" style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(field.id, { required: e.target.checked })}
                    className="w-3 h-3 accent-[var(--accent-indigo)]"
                  />
                  Req
                </label>
                <button
                  onClick={() => removeField(field.id)}
                  className="p-0.5 transition-colors duration-100"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-rose)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  <Trash2 size={12} />
                </button>
              </div>

              {expandedFields.has(field.id) && (
                <div className="px-3 pb-2.5 pt-1.5" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <label className="block mb-1" style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    field_logic
                  </label>
                  <textarea
                    value={field.logic || ''}
                    onChange={(e) => updateField(field.id, { logic: e.target.value })}
                    className="w-full text-xs rounded-md p-2 focus:outline-none"
                    style={{
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      fontFamily: 'var(--font-sans)',
                      resize: 'vertical',
                    }}
                    rows={2}
                    placeholder="e.g., Auto-populated from mapbox..."
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-indigo)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                  />
                  {field.type === 'select' && (
                    <div className="mt-2">
                      <label className="block mb-0.5" style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        options
                      </label>
                      <input
                        type="text"
                        value={(field.options || []).join(', ')}
                        onChange={(e) =>
                          updateField(field.id, {
                            options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                          })
                        }
                        className="w-full text-xs rounded-md px-2 py-1 focus:outline-none"
                        style={{
                          background: 'var(--bg-input)',
                          border: '1px solid var(--border-subtle)',
                          color: 'var(--text-primary)',
                          fontFamily: 'var(--font-mono)',
                        }}
                        placeholder="Option 1, Option 2, ..."
                        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-indigo)'; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {(data.fields || []).length === 0 && (
            <div className="text-xs italic py-3 text-center" style={{ color: 'var(--text-muted)' }}>
              No fields yet
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      <div>
        <SectionLabel>Logic / Notes</SectionLabel>
        <RichTextEditor content={data.notes || ''} onChange={(notes) => onChange({ notes })} />
      </div>

      {/* Attachments */}
      <AttachmentsSection attachments={data.attachments || []} onChange={(attachments) => onChange({ attachments })} />
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <label
      className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
      style={{ color: 'var(--text-tertiary)' }}
    >
      {children}
    </label>
  );
}
