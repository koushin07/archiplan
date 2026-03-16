import { create } from 'zustand';
import { db } from '../db/database';
import type { Project, Diagram, DiagramType } from '../types';

interface ProjectState {
  projects: Project[];
  diagrams: Diagram[];
  activeProjectId: string | null;
  activeDiagramId: string | null;

  loadProjects: () => Promise<void>;
  createProject: (name: string) => Promise<Project>;
  renameProject: (id: string, name: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  loadDiagrams: (projectId: string) => Promise<void>;
  createDiagram: (projectId: string, name: string, type: DiagramType) => Promise<Diagram>;
  renameDiagram: (id: string, name: string) => Promise<void>;
  deleteDiagram: (id: string) => Promise<void>;
  saveDiagram: (diagram: Diagram) => Promise<void>;

  setActiveProject: (id: string | null) => void;
  setActiveDiagram: (id: string | null) => void;
  getActiveDiagram: () => Diagram | undefined;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  diagrams: [],
  activeProjectId: null,
  activeDiagramId: null,

  loadProjects: async () => {
    const projects = await db.projects.orderBy('updatedAt').reverse().toArray();
    set({ projects });
  },

  createProject: async (name: string) => {
    const project: Project = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.projects.add(project);
    set((s) => ({ projects: [project, ...s.projects] }));
    return project;
  },

  renameProject: async (id: string, name: string) => {
    await db.projects.update(id, { name, updatedAt: new Date() });
    set((s) => ({
      projects: s.projects.map((p) => (p.id === id ? { ...p, name, updatedAt: new Date() } : p)),
    }));
  },

  deleteProject: async (id: string) => {
    await db.diagrams.where('projectId').equals(id).delete();
    await db.projects.delete(id);
    set((s) => ({
      projects: s.projects.filter((p) => p.id !== id),
      diagrams: s.diagrams.filter((d) => d.projectId !== id),
      activeProjectId: s.activeProjectId === id ? null : s.activeProjectId,
      activeDiagramId: null,
    }));
  },

  loadDiagrams: async (projectId: string) => {
    const diagrams = await db.diagrams.where('projectId').equals(projectId).toArray();
    set({ diagrams });
  },

  createDiagram: async (projectId: string, name: string, type: DiagramType) => {
    const diagram: Diagram = {
      id: crypto.randomUUID(),
      projectId,
      name,
      type,
      nodes: [],
      edges: [],
      viewport: { x: 0, y: 0, zoom: 1 },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.diagrams.add(diagram);
    set((s) => ({ diagrams: [...s.diagrams, diagram] }));
    return diagram;
  },

  renameDiagram: async (id: string, name: string) => {
    await db.diagrams.update(id, { name, updatedAt: new Date() });
    set((s) => ({
      diagrams: s.diagrams.map((d) => (d.id === id ? { ...d, name, updatedAt: new Date() } : d)),
    }));
  },

  deleteDiagram: async (id: string) => {
    await db.diagrams.delete(id);
    set((s) => ({
      diagrams: s.diagrams.filter((d) => d.id !== id),
      activeDiagramId: s.activeDiagramId === id ? null : s.activeDiagramId,
    }));
  },

  saveDiagram: async (diagram: Diagram) => {
    const updated = { ...diagram, updatedAt: new Date() };
    await db.diagrams.put(updated);
    set((s) => ({
      diagrams: s.diagrams.map((d) => (d.id === diagram.id ? updated : d)),
    }));
  },

  setActiveProject: (id) => set({ activeProjectId: id }),
  setActiveDiagram: (id) => set({ activeDiagramId: id }),
  getActiveDiagram: () => {
    const { diagrams, activeDiagramId } = get();
    return diagrams.find((d) => d.id === activeDiagramId);
  },
}));
