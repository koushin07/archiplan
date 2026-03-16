import { create } from 'zustand';
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
} from '@xyflow/react';
import type { AppNode, AppEdge, AppNodeData, Diagram } from '../types';
import { useProjectStore } from './useProjectStore';

let saveTimeout: ReturnType<typeof setTimeout> | null = null;

function debouncedSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    const { nodes, edges, viewport } = useDiagramStore.getState();
    const diagram = useProjectStore.getState().getActiveDiagram();
    if (diagram) {
      useProjectStore.getState().saveDiagram({
        ...diagram,
        nodes,
        edges,
        viewport,
      });
    }
  }, 500);
}

interface DiagramState {
  nodes: AppNode[];
  edges: AppEdge[];
  viewport: { x: number; y: number; zoom: number };

  onNodesChange: OnNodesChange<AppNode>;
  onEdgesChange: OnEdgesChange<AppEdge>;
  onConnect: OnConnect;

  loadDiagram: (diagram: Diagram) => void;
  addNode: (node: AppNode) => void;
  updateNodeData: (nodeId: string, data: Partial<AppNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;
  setViewport: (viewport: { x: number; y: number; zoom: number }) => void;
  setNodes: (nodes: AppNode[]) => void;
  setEdges: (edges: AppEdge[]) => void;
}

export const useDiagramStore = create<DiagramState>((set, get) => ({
  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) });
    debouncedSave();
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) });
    debouncedSave();
  },

  onConnect: (connection: Connection) => {
    const newEdge: AppEdge = {
      ...connection,
      id: `e-${connection.source}-${connection.target}-${Date.now()}`,
      type: 'default',
    };
    set({ edges: addEdge(newEdge, get().edges) });
    debouncedSave();
  },

  loadDiagram: (diagram: Diagram) => {
    set({
      nodes: diagram.nodes,
      edges: diagram.edges,
      viewport: diagram.viewport,
    });
  },

  addNode: (node: AppNode) => {
    set((s) => ({ nodes: [...s.nodes, node] }));
    debouncedSave();
  },

  updateNodeData: (nodeId: string, data: Partial<AppNodeData>) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } as AppNodeData } : n
      ),
    }));
    debouncedSave();
  },

  deleteNode: (nodeId: string) => {
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== nodeId),
      edges: s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
    }));
    debouncedSave();
  },

  deleteEdge: (edgeId: string) => {
    set((s) => ({ edges: s.edges.filter((e) => e.id !== edgeId) }));
    debouncedSave();
  },

  setViewport: (viewport) => {
    set({ viewport });
    debouncedSave();
  },

  setNodes: (nodes) => {
    set({ nodes });
    debouncedSave();
  },

  setEdges: (edges) => {
    set({ edges });
    debouncedSave();
  },
}));
