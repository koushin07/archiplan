import { X } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useDiagramStore } from '../../store/useDiagramStore';
import { isLogicBoxData, isERDTableData, isFlowchartData } from '../../types';
import LogicBoxEditor from './LogicBoxEditor';
import ERDColumnEditor from './ERDColumnEditor';
import FlowchartEditor from './FlowchartEditor';

export default function DetailPanel() {
  const detailPanelOpen = useUIStore((s) => s.detailPanelOpen);
  const selectedNodeId = useUIStore((s) => s.selectedNodeId);
  const closeDetailPanel = useUIStore((s) => s.closeDetailPanel);
  const nodes = useDiagramStore((s) => s.nodes);
  const updateNodeData = useDiagramStore((s) => s.updateNodeData);

  if (!detailPanelOpen || !selectedNodeId) return null;

  const node = nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const data = node.data;

  return (
    <div
      className="w-80 h-full flex flex-col shrink-0 overflow-hidden animate-slide-right"
      style={{
        background: 'var(--bg-elevated)',
        borderLeft: '1px solid var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{
              background: isLogicBoxData(data)
                ? 'var(--accent-indigo)'
                : isERDTableData(data)
                ? 'var(--accent-amber)'
                : 'var(--accent-emerald)',
            }}
          />
          <h2
            className="text-[13px] font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            Node Details
          </h2>
        </div>
        <button
          onClick={closeDetailPanel}
          className="p-1.5 rounded-md transition-all duration-150"
          style={{ color: 'var(--text-tertiary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--bg-card-hover)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--text-tertiary)';
          }}
        >
          <X size={15} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isLogicBoxData(data) && (
          <LogicBoxEditor
            data={data}
            onChange={(updated) => updateNodeData(selectedNodeId, updated)}
          />
        )}
        {isERDTableData(data) && (
          <ERDColumnEditor
            data={data}
            onChange={(updated) => updateNodeData(selectedNodeId, updated)}
          />
        )}
        {isFlowchartData(data) && (
          <FlowchartEditor
            data={data}
            onChange={(updated) => updateNodeData(selectedNodeId, updated)}
          />
        )}
      </div>
    </div>
  );
}
