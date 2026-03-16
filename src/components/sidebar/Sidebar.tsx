import { useEffect, useRef, useState } from 'react';
import {
  FolderPlus,
  ChevronRight,
  PanelLeftClose,
  Download,
  Upload,
  FileText,
} from 'lucide-react';
import { useProjectStore } from '../../store/useProjectStore';
import { useDiagramStore } from '../../store/useDiagramStore';
import { useUIStore } from '../../store/useUIStore';
import { exportAllProjects, downloadJson } from '../../utils/export';
import { importArchiPlan } from '../../utils/import';
import { parseMarkdownFile } from '../../utils/markdown/parseMarkdown';
import type { DiagramType, Diagram } from '../../types';
import SidebarButton from './SidebarButton';
import ProjectItem from './ProjectItem';

export default function Sidebar() {
  const {
    projects,
    diagrams,
    activeProjectId,
    activeDiagramId,
    loadProjects,
    loadDiagrams,
    createProject,
    deleteProject,
    renameProject,
    createDiagram,
    deleteDiagram,
    renameDiagram,
    setActiveProject,
    setActiveDiagram,
    saveDiagram,
  } = useProjectStore();

  const loadDiagram = useDiagramStore((s) => s.loadDiagram);
  const sidebarOpen = useUIStore((s) => s.sidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const closeDetailPanel = useUIStore((s) => s.closeDetailPanel);

  const [expandedProjects, setExpandedProjects] = useState<Set<string>>(new Set());
  const importInputRef = useRef<HTMLInputElement>(null);
  const markdownInputRef = useRef<HTMLInputElement>(null);

  // Inline editing state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingDiagramId, setEditingDiagramId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    if (activeProjectId) {
      loadDiagrams(activeProjectId);
      setExpandedProjects((prev) => new Set(prev).add(activeProjectId));
    }
  }, [activeProjectId, loadDiagrams]);

  const toggleExpand = (projectId: string) => {
    setExpandedProjects((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) next.delete(projectId);
      else next.add(projectId);
      return next;
    });
  };

  const handleCreateProject = async () => {
    const project = await createProject('New Project');
    setActiveProject(project.id);
    setEditingProjectId(project.id);
    setEditName('New Project');
  };

  const handleCreateDiagram = async (projectId: string, type: DiagramType) => {
    setActiveProject(projectId);
    const label = type === 'logic-flow' ? 'New Flow' : type === 'erd' ? 'New ERD' : 'New Flowchart';
    const diagram = await createDiagram(projectId, label, type);
    setActiveDiagram(diagram.id);
    loadDiagram(diagram);
    setEditingDiagramId(diagram.id);
    setEditName(label);
  };

  const handleSelectDiagram = (projectId: string, diagramId: string) => {
    setActiveProject(projectId);
    setActiveDiagram(diagramId);
    const diagram = diagrams.find((d: Diagram) => d.id === diagramId) ||
      useProjectStore.getState().diagrams.find((d: Diagram) => d.id === diagramId);
    if (diagram) {
      loadDiagram(diagram);
      closeDetailPanel();
    }
  };

  const handleExport = async () => {
    const data = await exportAllProjects();
    downloadJson(data, `archiplan-export-${Date.now()}.archiplan`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importArchiPlan(file);
      await loadProjects();
    } catch (err) {
      console.error('Import failed:', err);
    }
    if (importInputRef.current) importInputRef.current.value = '';
  };

  const handleMarkdownImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await parseMarkdownFile(file);
      let projectId = activeProjectId;
      if (!projectId) {
        const project = await createProject(result.suggestedProjectName);
        projectId = project.id;
        setActiveProject(projectId);
      }
      for (const parsed of result.diagrams) {
        const diagram = await createDiagram(projectId, parsed.name, parsed.type);
        await saveDiagram({ ...diagram, nodes: parsed.nodes, edges: parsed.edges });
      }
      if (result.diagrams.length > 0) await loadDiagrams(projectId);
    } catch (err) {
      console.error('Markdown import failed:', err);
    }
    if (markdownInputRef.current) markdownInputRef.current.value = '';
  };

  const commitProjectRename = (projectId: string) => {
    const trimmed = editName.trim();
    if (trimmed) renameProject(projectId, trimmed);
    setEditingProjectId(null);
  };

  const commitDiagramRename = (diagramId: string) => {
    const trimmed = editName.trim();
    if (trimmed) renameDiagram(diagramId, trimmed);
    setEditingDiagramId(null);
  };

  if (!sidebarOpen) {
    return (
      <button
        onClick={toggleSidebar}
        className="absolute top-3 left-3 z-20 p-2 rounded-lg transition-all duration-200 hover:scale-105"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-default)',
          color: 'var(--text-secondary)',
          boxShadow: 'var(--shadow-md)',
        }}
        title="Open sidebar"
      >
        <ChevronRight size={16} />
      </button>
    );
  }

  return (
    <div
      className="w-64 h-full flex flex-col shrink-0 animate-slide-left"
      style={{
        background: 'var(--bg-elevated)',
        borderRight: '1px solid var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold"
            style={{
              background: 'var(--accent-indigo-dim)',
              color: 'var(--accent-indigo)',
              border: '1px solid rgba(129, 140, 248, 0.2)',
            }}
          >
            A
          </div>
          <h1
            className="text-sm font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            ArchiPlan
          </h1>
        </div>
        <div className="flex items-center gap-0.5">
          <SidebarButton onClick={handleCreateProject} title="New project">
            <FolderPlus size={15} />
          </SidebarButton>
          <SidebarButton onClick={handleExport} title="Export all">
            <Download size={15} />
          </SidebarButton>
          <SidebarButton onClick={() => importInputRef.current?.click()} title="Import">
            <Upload size={15} />
          </SidebarButton>
          <input
            ref={importInputRef}
            type="file"
            accept=".archiplan,.json"
            onChange={handleImport}
            className="hidden"
          />
          <SidebarButton onClick={() => markdownInputRef.current?.click()} title="Import Markdown">
            <FileText size={15} />
          </SidebarButton>
          <input
            ref={markdownInputRef}
            type="file"
            accept=".md"
            onChange={handleMarkdownImport}
            className="hidden"
          />
          <SidebarButton onClick={toggleSidebar} title="Close sidebar">
            <PanelLeftClose size={15} />
          </SidebarButton>
        </div>
      </div>

      {/* Project list */}
      <div className="flex-1 overflow-y-auto py-2 px-2">
        {projects.length === 0 && (
          <div className="px-3 py-8 text-center">
            <div
              className="w-10 h-10 mx-auto mb-3 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--accent-indigo-dim)' }}
            >
              <FolderPlus size={18} style={{ color: 'var(--accent-indigo)' }} />
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>
              No projects yet.
              <br />
              Create one to get started.
            </p>
          </div>
        )}

        {projects.map((project, i) => (
          <ProjectItem
            key={project.id}
            project={project}
            index={i}
            expanded={expandedProjects.has(project.id)}
            isActive={activeProjectId === project.id}
            activeDiagramId={activeDiagramId}
            diagrams={activeProjectId === project.id ? diagrams : []}
            editingProjectId={editingProjectId}
            editingDiagramId={editingDiagramId}
            editName={editName}
            onToggle={() => {
              toggleExpand(project.id);
              if (!expandedProjects.has(project.id)) {
                setActiveProject(project.id);
              }
            }}
            onCreateDiagram={(type) => handleCreateDiagram(project.id, type)}
            onSelectDiagram={(diagramId) => handleSelectDiagram(project.id, diagramId)}
            onDeleteProject={() => deleteProject(project.id)}
            onDeleteDiagram={(id) => deleteDiagram(id)}
            onStartEditProject={() => {
              setEditingProjectId(project.id);
              setEditName(project.name);
            }}
            onStartEditDiagram={(diagramId, name) => {
              setEditingDiagramId(diagramId);
              setEditName(name);
            }}
            onEditNameChange={setEditName}
            onCommitProjectRename={() => commitProjectRename(project.id)}
            onCommitDiagramRename={(diagramId) => commitDiagramRename(diagramId)}
            onCancelEdit={() => { setEditingProjectId(null); setEditingDiagramId(null); }}
          />
        ))}
      </div>

      {/* Footer */}
      <div
        className="px-4 py-2 text-[10px] flex items-center justify-between"
        style={{
          borderTop: '1px solid var(--border-subtle)',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <span>v0.1.0</span>
        <span>{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
      </div>
    </div>
  );
}
