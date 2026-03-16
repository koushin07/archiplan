import { useCallback, useRef } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  type NodeTypes,
  type NodeMouseHandler,
} from '@xyflow/react';
import { useDiagramStore } from '../../store/useDiagramStore';
import { useUIStore } from '../../store/useUIStore';
import { useHistoryStore } from '../../store/useHistoryStore';
import { PASTE_OFFSET } from '../../constants/ui';
import LogicBoxNode from '../nodes/LogicBoxNode';
import ERDTableNode from '../nodes/ERDTableNode';
import FlowchartNode from '../nodes/FlowchartNode';
import GroupNode from '../nodes/GroupNode';
import Toolbar from './Toolbar';
import ContextMenu from './ContextMenu';
import SearchBar from './SearchBar';
import type { AppNode } from '../../types';

const nodeTypes: NodeTypes = {
  'logic-box': LogicBoxNode,
  'erd-table': ERDTableNode,
  'flowchart-process': FlowchartNode,
  'flowchart-decision': FlowchartNode,
  'flowchart-terminal': FlowchartNode,
  group: GroupNode,
};

export default function Canvas() {
  const nodes = useDiagramStore((s) => s.nodes);
  const edges = useDiagramStore((s) => s.edges);
  const onNodesChange = useDiagramStore((s) => s.onNodesChange);
  const onEdgesChange = useDiagramStore((s) => s.onEdgesChange);
  const onConnect = useDiagramStore((s) => s.onConnect);
  const setViewport = useDiagramStore((s) => s.setViewport);
  const deleteNode = useDiagramStore((s) => s.deleteNode);
  const addNode = useDiagramStore((s) => s.addNode);
  const setNodes = useDiagramStore((s) => s.setNodes);
  const setEdges = useDiagramStore((s) => s.setEdges);

  const openDetailPanel = useUIStore((s) => s.openDetailPanel);
  const closeDetailPanel = useUIStore((s) => s.closeDetailPanel);
  const openContextMenu = useUIStore((s) => s.openContextMenu);
  const closeContextMenu = useUIStore((s) => s.closeContextMenu);
  const toggleSearch = useUIStore((s) => s.toggleSearch);
  const selectedNodeId = useUIStore((s) => s.selectedNodeId);

  const pushSnapshot = useHistoryStore((s) => s.pushSnapshot);
  const undo = useHistoryStore((s) => s.undo);
  const redo = useHistoryStore((s) => s.redo);

  const clipboardRef = useRef<AppNode[]>([]);

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      openDetailPanel(node.id);
    },
    [openDetailPanel]
  );

  const onPaneClick = useCallback(() => {
    closeDetailPanel();
    closeContextMenu();
  }, [closeDetailPanel, closeContextMenu]);

  const onNodeContextMenu: NodeMouseHandler = useCallback(
    (event, node) => {
      event.preventDefault();
      openContextMenu(event.clientX, event.clientY, node.id);
    },
    [openContextMenu]
  );

  const onPaneContextMenu = useCallback(
    (event: React.MouseEvent | MouseEvent) => {
      event.preventDefault();
      closeContextMenu();
    },
    [closeContextMenu]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const isCmd = event.metaKey || event.ctrlKey;

      // Don't intercept when typing in an input/textarea
      const tag = (event.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (event.target as HTMLElement).contentEditable === 'true') {
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        const selectedEdges = edges.filter((e) => e.selected);
        if (selectedNodeId) {
          pushSnapshot({ nodes, edges });
          deleteNode(selectedNodeId);
          closeDetailPanel();
        } else if (selectedEdges.length > 0) {
          pushSnapshot({ nodes, edges });
          const selectedIds = new Set(selectedEdges.map((e) => e.id));
          setEdges(edges.filter((e) => !selectedIds.has(e.id)));
        }
      }

      if (event.key === 'Escape') {
        closeDetailPanel();
        closeContextMenu();
      }

      // Copy: Cmd+C
      if (isCmd && event.key === 'c') {
        if (selectedNodeId) {
          const node = nodes.find((n) => n.id === selectedNodeId);
          if (node) {
            clipboardRef.current = [node];
          }
        }
      }

      // Paste: Cmd+V
      if (isCmd && event.key === 'v') {
        if (clipboardRef.current.length > 0) {
          pushSnapshot({ nodes, edges });
          clipboardRef.current.forEach((node) => {
            const newNode: AppNode = {
              ...node,
              id: crypto.randomUUID(),
              position: { x: node.position.x + PASTE_OFFSET, y: node.position.y + PASTE_OFFSET },
            };
            addNode(newNode);
          });
        }
      }

      // Undo: Cmd+Z
      if (isCmd && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        const snapshot = undo({ nodes, edges });
        if (snapshot) {
          setNodes(snapshot.nodes);
          setEdges(snapshot.edges);
        }
      }

      // Redo: Cmd+Shift+Z
      if (isCmd && event.key === 'z' && event.shiftKey) {
        event.preventDefault();
        const snapshot = redo({ nodes, edges });
        if (snapshot) {
          setNodes(snapshot.nodes);
          setEdges(snapshot.edges);
        }
      }

      // Search: Cmd+F
      if (isCmd && event.key === 'f') {
        event.preventDefault();
        toggleSearch();
      }
    },
    [selectedNodeId, nodes, edges, deleteNode, closeDetailPanel, closeContextMenu, pushSnapshot, undo, redo, addNode, setNodes, setEdges, toggleSearch]
  );

  return (
    <div className="relative w-full h-full" onKeyDown={handleKeyDown} tabIndex={0}>
      <Toolbar />
      <SearchBar />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onNodeContextMenu={onNodeContextMenu}
        onPaneContextMenu={onPaneContextMenu}
        onMoveEnd={(_event, viewport) => setViewport(viewport)}
        nodeTypes={nodeTypes}
        fitView
        deleteKeyCode={null}
        className="!bg-[var(--bg-base)]"
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="rgba(255,255,255,0.04)" />
        <Controls />
        <MiniMap
          nodeStrokeWidth={2}
          pannable
          zoomable
        />
      </ReactFlow>
      <ContextMenu />
    </div>
  );
}
