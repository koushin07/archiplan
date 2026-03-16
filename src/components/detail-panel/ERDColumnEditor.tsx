import { Plus, Trash2, Key, Link } from 'lucide-react';
import type { ERDTableData, ERDColumn } from '../../types';

const DATA_TYPES = [
  'INT', 'BIGINT', 'VARCHAR', 'TEXT', 'BOOLEAN', 'DATE', 'DATETIME',
  'TIMESTAMP', 'FLOAT', 'DECIMAL', 'JSON', 'UUID',
];

interface Props {
  data: ERDTableData;
  onChange: (data: Partial<ERDTableData>) => void;
}

export default function ERDColumnEditor({ data, onChange }: Props) {
  const addColumn = () => {
    const newCol: ERDColumn = {
      id: crypto.randomUUID(),
      name: '',
      dataType: 'VARCHAR',
      isPrimaryKey: false,
      isForeignKey: false,
      isNullable: true,
    };
    onChange({ columns: [...(data.columns || []), newCol] });
  };

  const updateColumn = (colId: string, updates: Partial<ERDColumn>) => {
    onChange({ columns: data.columns.map((c) => (c.id === colId ? { ...c, ...updates } : c)) });
  };

  const removeColumn = (colId: string) => {
    onChange({ columns: data.columns.filter((c) => c.id !== colId) });
  };

  return (
    <div className="space-y-6">
      {/* Table Name */}
      <div>
        <label
          className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Table Name
        </label>
        <input
          type="text"
          value={data.tableName}
          onChange={(e) => onChange({ tableName: e.target.value })}
          className="w-full text-sm focus:outline-none"
          style={{
            padding: '6px 10px',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--accent-amber)',
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            transition: 'border-color 150ms ease',
          }}
          placeholder="table_name"
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-amber)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-default)'; }}
        />
      </div>

      {/* Columns */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Columns
          </label>
          <button
            onClick={addColumn}
            className="flex items-center gap-1 text-[11px] font-medium"
            style={{ color: 'var(--accent-indigo)' }}
          >
            <Plus size={12} /> Add column
          </button>
        </div>

        <div className="space-y-1.5">
          {(data.columns || []).map((col) => (
            <div
              key={col.id}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 10px',
              }}
            >
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={col.name}
                  onChange={(e) => updateColumn(col.id, { name: e.target.value })}
                  className="flex-1 text-xs bg-transparent border-none focus:outline-none"
                  style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}
                  placeholder="column_name"
                />
                <select
                  value={col.dataType}
                  onChange={(e) => updateColumn(col.id, { dataType: e.target.value })}
                  className="text-[10px] rounded px-1.5 py-0.5"
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {DATA_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-3 mt-1.5">
                <label className="flex items-center gap-1 cursor-pointer" style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
                  <input
                    type="checkbox"
                    checked={col.isPrimaryKey}
                    onChange={(e) => updateColumn(col.id, { isPrimaryKey: e.target.checked })}
                    className="w-3 h-3 accent-[var(--accent-amber)]"
                  />
                  <Key size={10} style={{ color: 'var(--accent-amber)' }} /> PK
                </label>
                <label className="flex items-center gap-1 cursor-pointer" style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
                  <input
                    type="checkbox"
                    checked={col.isForeignKey}
                    onChange={(e) => updateColumn(col.id, { isForeignKey: e.target.checked })}
                    className="w-3 h-3 accent-[var(--accent-indigo)]"
                  />
                  <Link size={10} style={{ color: 'var(--accent-indigo)' }} /> FK
                </label>
                <label className="flex items-center gap-1 cursor-pointer" style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>
                  <input
                    type="checkbox"
                    checked={col.isNullable}
                    onChange={(e) => updateColumn(col.id, { isNullable: e.target.checked })}
                    className="w-3 h-3 accent-[var(--text-secondary)]"
                  />
                  NULL
                </label>
                <button
                  onClick={() => removeColumn(col.id)}
                  className="ml-auto p-0.5 transition-colors duration-100"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-rose)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}

          {(data.columns || []).length === 0 && (
            <div className="text-xs italic py-3 text-center" style={{ color: 'var(--text-muted)' }}>
              No columns yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
