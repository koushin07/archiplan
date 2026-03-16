import type { FlowchartData } from '../../types';
import { INPUT_STYLE } from '../../constants/styles';

interface Props {
  data: FlowchartData;
  onChange: (data: Partial<FlowchartData>) => void;
}

export default function FlowchartEditor({ data, onChange }: Props) {
  return (
    <div className="space-y-6">
      {/* Label */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-tertiary)' }}>
          Label
        </label>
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

      {/* Shape */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-tertiary)' }}>
          Shape
        </label>
        <select
          value={data.shape}
          onChange={(e) => onChange({ shape: e.target.value as FlowchartData['shape'] })}
          style={{
            ...INPUT_STYLE,
            appearance: 'auto',
            cursor: 'pointer',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-indigo)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-default)'; }}
        >
          <option value="process">Process (Rectangle)</option>
          <option value="decision">Decision (Diamond)</option>
          <option value="terminal">Terminal (Rounded)</option>
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-tertiary)' }}>
          Description
        </label>
        <textarea
          value={data.description || ''}
          onChange={(e) => onChange({ description: e.target.value })}
          style={{
            ...INPUT_STYLE,
            resize: 'vertical' as const,
          }}
          rows={4}
          placeholder="Describe this step..."
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent-indigo)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border-default)'; }}
        />
      </div>
    </div>
  );
}
