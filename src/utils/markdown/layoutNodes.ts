import type { AppNode, AppEdge } from '../../types';
import type { RawDiagram, ParsedDiagram } from './types';

interface LayoutConfig {
  nodeWidth: number;
  nodeHeight: number;
  gapX: number;
  gapY: number;
  cols: number;
}

const LAYOUT_CONFIGS: Record<string, LayoutConfig> = {
  erd: { nodeWidth: 250, nodeHeight: 200, gapX: 80, gapY: 80, cols: 3 },
  'logic-flow': { nodeWidth: 220, nodeHeight: 180, gapX: 60, gapY: 60, cols: 4 },
};

function gridLayout(nodes: AppNode[], edges: AppEdge[], config: LayoutConfig): void {
  // Sort nodes so those with more connections come first
  const edgeCount = new Map<string, number>();
  for (const edge of edges) {
    edgeCount.set(edge.source, (edgeCount.get(edge.source) || 0) + 1);
    edgeCount.set(edge.target, (edgeCount.get(edge.target) || 0) + 1);
  }
  nodes.sort((a, b) => (edgeCount.get(b.id) || 0) - (edgeCount.get(a.id) || 0));

  for (let i = 0; i < nodes.length; i++) {
    nodes[i].position = {
      x: (i % config.cols) * (config.nodeWidth + config.gapX) + 50,
      y: Math.floor(i / config.cols) * (config.nodeHeight + config.gapY) + 50,
    };
  }
}

function treeBFSLayout(nodes: AppNode[], edges: AppEdge[]): void {
  if (nodes.length === 0) return;

  const incoming = new Set(edges.map((e) => e.target));
  const root = nodes.find((n) => !incoming.has(n.id)) || nodes[0];

  const adj = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adj.has(edge.source)) adj.set(edge.source, []);
    adj.get(edge.source)!.push(edge.target);
  }

  const levels = new Map<string, number>();
  const queue = [root.id];
  levels.set(root.id, 0);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const depth = levels.get(current)!;
    for (const child of adj.get(current) || []) {
      if (!levels.has(child)) {
        levels.set(child, depth + 1);
        queue.push(child);
      }
    }
  }

  // Assign depth 0 to any unvisited nodes
  for (const node of nodes) {
    if (!levels.has(node.id)) levels.set(node.id, 0);
  }

  // Group by level
  const byLevel = new Map<number, string[]>();
  for (const [id, depth] of levels) {
    if (!byLevel.has(depth)) byLevel.set(depth, []);
    byLevel.get(depth)!.push(id);
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  for (const [depth, ids] of byLevel) {
    const totalWidth = ids.length * 250;
    const startX = -(totalWidth / 2) + 125;
    ids.forEach((id, i) => {
      const node = nodeMap.get(id);
      if (node) {
        node.position = { x: startX + i * 250, y: depth * 150 + 50 };
      }
    });
  }
}

export function layoutDiagram(raw: RawDiagram): ParsedDiagram {
  // Remap IDs from temporary parsing IDs to UUIDs
  const idMap = new Map<string, string>();
  for (const node of raw.nodes) {
    const newId = crypto.randomUUID();
    idMap.set(node.id, newId);
  }

  const isFlowchart = raw.type === 'flowchart';
  const sourceHandle = isFlowchart ? 'bottom-source' : 'right-source';
  const targetHandle = isFlowchart ? 'top-target' : 'left-target';

  const nodes: AppNode[] = raw.nodes.map((n) => ({
    id: idMap.get(n.id)!,
    type: n.type,
    position: { x: 0, y: 0 },
    data: n.data,
  }));

  const edges: AppEdge[] = raw.edges.map((e) => ({
    id: crypto.randomUUID(),
    source: idMap.get(e.source) || e.source,
    target: idMap.get(e.target) || e.target,
    sourceHandle: e.sourceHandle || sourceHandle,
    targetHandle: e.targetHandle || targetHandle,
    data: e.data,
  }));

  if (isFlowchart) {
    treeBFSLayout(nodes, edges);
  } else {
    const config = LAYOUT_CONFIGS[raw.type] || LAYOUT_CONFIGS['logic-flow'];
    gridLayout(nodes, edges, config);
  }

  return {
    name: raw.name,
    type: raw.type,
    nodes,
    edges,
  };
}
