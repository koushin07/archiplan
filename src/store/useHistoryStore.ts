import { create } from 'zustand';
import type { AppNode, AppEdge } from '../types';
import { MAX_HISTORY } from '../constants/ui';

export interface Snapshot {
  nodes: AppNode[];
  edges: AppEdge[];
}

interface HistoryState {
  past: Snapshot[];
  future: Snapshot[];

  pushSnapshot: (snapshot: Snapshot) => void;
  undo: (current: Snapshot) => Snapshot | null;
  redo: (current: Snapshot) => Snapshot | null;
  clear: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],

  pushSnapshot: (snapshot: Snapshot) => {
    set((s) => ({
      past: [...s.past.slice(-MAX_HISTORY), snapshot],
      future: [],
    }));
  },

  undo: (current: Snapshot) => {
    const { past } = get();
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    set((s) => ({
      past: s.past.slice(0, -1),
      future: [...s.future, current],
    }));
    return previous;
  },

  redo: (current: Snapshot) => {
    const { future } = get();
    if (future.length === 0) return null;
    const next = future[future.length - 1];
    set((s) => ({
      future: s.future.slice(0, -1),
      past: [...s.past, current],
    }));
    return next;
  },

  clear: () => set({ past: [], future: [] }),
  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));
