import { Box, Table, Diamond, Circle, Square, Group } from 'lucide-react';
import { useDiagramStore } from '../../store/useDiagramStore';
import { useProjectStore } from '../../store/useProjectStore';
import type { AppNode, DiagramType, LogicBoxData, ERDTableData, FlowchartData, GroupData } from '../../types';

function createNode(type: AppNode['type'], data: AppNode['data'], offset = 0): AppNode {
  return {
    id: crypto.randomUUID(),
    type,
    position: { x: 200 + offset, y: 200 + offset },
    data,
  };
}

function defaultLogicBox(): AppNode {
  const data: LogicBoxData = { label: 'New Step', color: 'indigo', fields: [], notes: '', attachments: [] };
  return createNode('logic-box', data as any, Math.random() * 40);
}

function defaultERDTable(): AppNode {
  const data: ERDTableData = { tableName: 'new_table', columns: [] };
  return createNode('erd-table', data as any, Math.random() * 40);
}

function defaultFlowchartProcess(): AppNode {
  const data: FlowchartData = { label: 'Process', shape: 'process' };
  return createNode('flowchart-process', data as any, Math.random() * 40);
}

function defaultFlowchartDecision(): AppNode {
  const data: FlowchartData = { label: 'Condition?', shape: 'decision' };
  return createNode('flowchart-decision', data as any, Math.random() * 40);
}

function defaultFlowchartTerminal(): AppNode {
  const data: FlowchartData = { label: 'Start', shape: 'terminal' };
  return createNode('flowchart-terminal', data as any, Math.random() * 40);
}

function defaultGroup(): AppNode {
  const data: GroupData = { label: 'Group', color: 'gray' };
  return {
    id: crypto.randomUUID(),
    type: 'group',
    position: { x: 100 + Math.random() * 40, y: 100 + Math.random() * 40 },
    data: data as any,
    style: { width: 400, height: 300 },
  };
}

const toolbarConfig: Record<DiagramType, { label: string; icon: React.ReactNode; create: () => AppNode }[]> = {
  'logic-flow': [
    { label: 'Add Box', icon: <Box size={14} />, create: defaultLogicBox },
    { label: 'Add Group', icon: <Group size={14} />, create: defaultGroup },
  ],
  erd: [
    { label: 'Add Table', icon: <Table size={14} />, create: defaultERDTable },
  ],
  flowchart: [
    { label: 'Process', icon: <Square size={14} />, create: defaultFlowchartProcess },
    { label: 'Decision', icon: <Diamond size={14} />, create: defaultFlowchartDecision },
    { label: 'Terminal', icon: <Circle size={14} />, create: defaultFlowchartTerminal },
    { label: 'Group', icon: <Group size={14} />, create: defaultGroup },
  ],
};

export default function Toolbar() {
  const addNode = useDiagramStore((s) => s.addNode);
  const diagram = useProjectStore((s) => s.getActiveDiagram());

  if (!diagram) return null;

  const tools = toolbarConfig[diagram.type] ?? [];

  return (
    <div
      className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-0.5 rounded-xl px-1.5 py-1 animate-slide-down"
      style={{
        background: 'rgba(26, 30, 40, 0.85)',
        border: '1px solid var(--border-default)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {tools.map((tool) => (
        <button
          key={tool.label}
          onClick={() => addNode(tool.create())}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-150"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--accent-indigo-dim)';
            e.currentTarget.style.color = 'var(--accent-indigo)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          title={tool.label}
        >
          {tool.icon}
          {tool.label}
        </button>
      ))}
    </div>
  );
}
