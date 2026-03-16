import type { Node, Edge } from '@xyflow/react';

// ─── Project & Diagram ───────────────────────────────────

export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export type DiagramType = 'logic-flow' | 'erd' | 'flowchart';

export interface Diagram {
  id: string;
  projectId: string;
  name: string;
  type: DiagramType;
  nodes: AppNode[];
  edges: AppEdge[];
  viewport: { x: number; y: number; zoom: number };
  createdAt: Date;
  updatedAt: Date;
}

// ─── Node Types ──────────────────────────────────────────

export type AppNodeType =
  | 'logic-box'
  | 'erd-table'
  | 'flowchart-process'
  | 'flowchart-decision'
  | 'flowchart-terminal'
  | 'group';

export interface LogicBoxData {
  [key: string]: unknown;
  label: string;
  color: string;
  fields: Field[];
  notes: string;
  attachments: Attachment[];
}

export interface Field {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
  options?: string[];
  logic?: string;
}

export type FieldType =
  | 'text'
  | 'number'
  | 'email'
  | 'select'
  | 'date'
  | 'boolean'
  | 'textarea';

export interface Attachment {
  id: string;
  name: string;
  type: 'image';
  data: string;
  createdAt: Date;
}

export interface ERDTableData {
  [key: string]: unknown;
  tableName: string;
  columns: ERDColumn[];
}

export interface ERDColumn {
  id: string;
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  references?: { tableNodeId: string; columnId: string };
}

export interface FlowchartData {
  [key: string]: unknown;
  label: string;
  shape: 'process' | 'decision' | 'terminal';
  description?: string;
}

export interface GroupData {
  [key: string]: unknown;
  label: string;
  color: string;
}

export type AppNodeData = LogicBoxData | ERDTableData | FlowchartData | GroupData;

export type AppNode = Node<AppNodeData, AppNodeType>;

// ─── Edge Types ──────────────────────────────────────────

export type AppEdgeType = 'default' | 'one-to-one' | 'one-to-many' | 'many-to-many';

export interface AppEdgeData {
  [key: string]: unknown;
  label?: string;
  edgeType?: AppEdgeType;
}

export type AppEdge = Edge<AppEdgeData>;

// ─── Helpers ─────────────────────────────────────────────

export function isLogicBoxData(data: AppNodeData): data is LogicBoxData {
  return 'fields' in data && 'notes' in data;
}

export function isERDTableData(data: AppNodeData): data is ERDTableData {
  return 'tableName' in data && 'columns' in data;
}

export function isFlowchartData(data: AppNodeData): data is FlowchartData {
  return 'shape' in data;
}

export function isGroupData(data: AppNodeData): data is GroupData {
  return 'label' in data && 'color' in data && !('fields' in data) && !('shape' in data) && !('tableName' in data);
}
