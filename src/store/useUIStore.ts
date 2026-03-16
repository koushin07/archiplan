import { create } from 'zustand';

interface UIState {
  selectedNodeId: string | null;
  detailPanelOpen: boolean;
  sidebarOpen: boolean;
  searchQuery: string;
  searchOpen: boolean;
  contextMenu: { x: number; y: number; nodeId?: string } | null;

  selectNode: (nodeId: string | null) => void;
  openDetailPanel: (nodeId: string) => void;
  closeDetailPanel: () => void;
  toggleSidebar: () => void;
  setSearchQuery: (query: string) => void;
  toggleSearch: () => void;
  openContextMenu: (x: number, y: number, nodeId?: string) => void;
  closeContextMenu: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedNodeId: null,
  detailPanelOpen: false,
  sidebarOpen: true,
  searchQuery: '',
  searchOpen: false,
  contextMenu: null,

  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),

  openDetailPanel: (nodeId) =>
    set({ selectedNodeId: nodeId, detailPanelOpen: true }),

  closeDetailPanel: () =>
    set({ selectedNodeId: null, detailPanelOpen: false }),

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setSearchQuery: (query) => set({ searchQuery: query }),

  toggleSearch: () =>
    set((s) => ({ searchOpen: !s.searchOpen, searchQuery: s.searchOpen ? '' : s.searchQuery })),

  openContextMenu: (x, y, nodeId) =>
    set({ contextMenu: { x, y, nodeId } }),

  closeContextMenu: () => set({ contextMenu: null }),
}));
