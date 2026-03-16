import type { AppNode, AppEdge, AppNodeType, AppNodeData, AppEdgeData, DiagramType } from '../../types';

export interface RawNode {
  id: string;
  type: AppNodeType;
  data: AppNodeData;
}

export interface RawEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  data?: AppEdgeData;
}

export interface RawDiagram {
  name: string;
  type: DiagramType;
  nodes: RawNode[];
  edges: RawEdge[];
}

export interface ParsedDiagram {
  name: string;
  type: DiagramType;
  nodes: AppNode[];
  edges: AppEdge[];
}

export interface MarkdownParseResult {
  suggestedProjectName: string;
  diagrams: ParsedDiagram[];
}
