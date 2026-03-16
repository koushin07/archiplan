import {
  ChevronRight,
  ChevronDown,
  Trash2,
  GitBranch,
  Table,
  Workflow,
} from 'lucide-react';
import type { DiagramType, Diagram, Project } from '../../types';
import InlineEditInput from '../shared/InlineEditInput';

const DIAGRAM_ICONS: Record<DiagramType, React.ReactNode> = {
  'logic-flow': <Workflow size={14} style={{ color: 'var(--accent-indigo)' }} />,
  erd: <Table size={14} style={{ color: 'var(--accent-amber)' }} />,
  flowchart: <GitBranch size={14} style={{ color: 'var(--accent-emerald)' }} />,
};

const CREATE_BUTTONS: readonly { type: DiagramType; label: string; color: string }[] = [
  { type: 'logic-flow', label: '+ Flow', color: 'var(--accent-indigo)' },
  { type: 'erd', label: '+ ERD', color: 'var(--accent-amber)' },
  { type: 'flowchart', label: '+ Chart', color: 'var(--accent-emerald)' },
];

interface ProjectItemProps {
  project: Project;
  index: number;
  expanded: boolean;
  isActive: boolean;
  activeDiagramId: string | null;
  diagrams: Diagram[];
  editingProjectId: string | null;
  editingDiagramId: string | null;
  editName: string;
  onToggle: () => void;
  onCreateDiagram: (type: DiagramType) => void;
  onSelectDiagram: (id: string) => void;
  onDeleteProject: () => void;
  onDeleteDiagram: (id: string) => void;
  onStartEditProject: () => void;
  onStartEditDiagram: (diagramId: string, name: string) => void;
  onEditNameChange: (name: string) => void;
  onCommitProjectRename: () => void;
  onCommitDiagramRename: (diagramId: string) => void;
  onCancelEdit: () => void;
}

export default function ProjectItem({
  project,
  index,
  expanded,
  isActive,
  activeDiagramId,
  diagrams,
  editingProjectId,
  editingDiagramId,
  editName,
  onToggle,
  onCreateDiagram,
  onSelectDiagram,
  onDeleteProject,
  onDeleteDiagram,
  onStartEditProject,
  onStartEditDiagram,
  onEditNameChange,
  onCommitProjectRename,
  onCommitDiagramRename,
  onCancelEdit,
}: ProjectItemProps) {
  const isEditingProject = editingProjectId === project.id;

  return (
    <div className="mb-0.5" style={{ animationDelay: `${index * 50}ms` }}>
      <div
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-pointer group transition-all duration-150"
        style={{
          background: isActive ? 'var(--accent-indigo-dim)' : 'transparent',
          ...(isActive ? { border: '1px solid rgba(129, 140, 248, 0.12)' } : { border: '1px solid transparent' }),
        }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = 'var(--bg-card-hover)';
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = 'transparent';
        }}
      >
        <button onClick={onToggle} className="p-0.5" style={{ color: 'var(--text-tertiary)' }}>
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>

        {isEditingProject ? (
          <InlineEditInput
            value={editName}
            onChange={onEditNameChange}
            onCommit={onCommitProjectRename}
            onCancel={onCancelEdit}
            accentColor="var(--accent-indigo)"
          />
        ) : (
          <span
            onClick={onToggle}
            onDoubleClick={(e) => { e.stopPropagation(); onStartEditProject(); }}
            className="flex-1 text-[13px] font-medium truncate"
            style={{ color: isActive ? 'var(--accent-indigo)' : 'var(--text-primary)' }}
            title="Double-click to rename"
          >
            {project.name}
          </span>
        )}

        <button
          onClick={(e) => { e.stopPropagation(); onDeleteProject(); }}
          className="p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          style={{ color: 'var(--text-tertiary)' }}
          title="Delete project"
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-rose)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-tertiary)'; }}
        >
          <Trash2 size={13} />
        </button>
      </div>

      {expanded && (
        <div className="ml-3 pl-3 animate-fade-in" style={{ borderLeft: '1px solid var(--border-subtle)' }}>
          {/* Create diagram buttons — always on top */}
          {isActive && (
            <div className="flex items-center gap-1.5 px-1 py-1.5 mb-0.5">
              {CREATE_BUTTONS.map(({ type, label, color }) => (
                <button
                  key={type}
                  onClick={() => onCreateDiagram(type)}
                  className="text-[10px] px-2.5 py-1 rounded-md font-semibold transition-all duration-150"
                  style={{
                    color,
                    background: 'transparent',
                    border: `1px dashed ${color}40`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${color}15`;
                    e.currentTarget.style.borderStyle = 'solid';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.borderStyle = 'dashed';
                  }}
                  title={`Create new ${type === 'logic-flow' ? 'logic flow' : type} diagram`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Diagram list */}
          {diagrams.map((diagram) => {
            const isEditingDiagram = editingDiagramId === diagram.id;

            return (
              <div
                key={diagram.id}
                onClick={() => { if (!isEditingDiagram) onSelectDiagram(diagram.id); }}
                className="flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer group transition-all duration-150"
                style={{
                  background: activeDiagramId === diagram.id ? 'var(--bg-card)' : 'transparent',
                  ...(activeDiagramId === diagram.id ? { border: '1px solid var(--border-default)' } : { border: '1px solid transparent' }),
                }}
                onMouseEnter={(e) => {
                  if (activeDiagramId !== diagram.id) e.currentTarget.style.background = 'var(--bg-card-hover)';
                }}
                onMouseLeave={(e) => {
                  if (activeDiagramId !== diagram.id) e.currentTarget.style.background = 'transparent';
                }}
              >
                {DIAGRAM_ICONS[diagram.type]}

                {isEditingDiagram ? (
                  <InlineEditInput
                    value={editName}
                    onChange={onEditNameChange}
                    onCommit={() => onCommitDiagramRename(diagram.id)}
                    onCancel={onCancelEdit}
                  />
                ) : (
                  <span
                    onDoubleClick={(e) => { e.stopPropagation(); onStartEditDiagram(diagram.id, diagram.name); }}
                    className="text-xs truncate flex-1 font-medium"
                    style={{
                      color: activeDiagramId === diagram.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                    title="Double-click to rename"
                  >
                    {diagram.name}
                  </span>
                )}

                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteDiagram(diagram.id); }}
                  className="p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                  style={{ color: 'var(--text-tertiary)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent-rose)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-tertiary)'; }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })}

          {diagrams.length === 0 && !isActive && (
            <div className="px-2 py-2 text-[11px] italic" style={{ color: 'var(--text-muted)' }}>
              No diagrams yet
            </div>
          )}
        </div>
      )}
    </div>
  );
}
