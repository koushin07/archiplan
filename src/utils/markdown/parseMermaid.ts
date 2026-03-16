import type { FlowchartData, ERDTableData, ERDColumn, LogicBoxData, Field, AppEdgeType } from '../../types';
import type { RawDiagram, RawNode, RawEdge } from './types';

export function parseMermaidFlowchart(code: string): RawDiagram {
  const nodes: RawNode[] = [];
  const edges: RawEdge[] = [];
  const seenNodes = new Set<string>();

  const addNode = (id: string, label: string, shape: FlowchartData['shape']) => {
    if (seenNodes.has(id)) return;
    seenNodes.add(id);
    nodes.push({
      id,
      type: shape === 'decision' ? 'flowchart-decision' : shape === 'terminal' ? 'flowchart-terminal' : 'flowchart-process',
      data: { label: label || id, shape } as FlowchartData,
    });
  };

  // Parse edges first: A -->|label| B, A --> B, A --- B, A ==> B, A -.-> B
  const edgeRegex = /(\w+)\s*(?:-->|==>|-\.->|---)\s*(?:\|([^|]*)\|\s*)?(\w+)/g;
  let match: RegExpExecArray | null;
  while ((match = edgeRegex.exec(code)) !== null) {
    const [, source, label, target] = match;
    edges.push({
      id: `e-${source}-${target}`,
      source,
      target,
      data: label ? { label: label.trim() } : undefined,
    });
  }

  // Parse node definitions
  const lines = code.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();

    // Skip directive lines
    if (/^(flowchart|graph)\s/i.test(trimmed)) continue;
    if (/^(subgraph|end|style|class)\b/i.test(trimmed)) continue;

    // Terminal: ID([Label]) or ID(([Label]))
    let nodeMatch = trimmed.match(/(\w+)\(\(\s*([^)]*?)\s*\)\)/);
    if (nodeMatch) { addNode(nodeMatch[1], nodeMatch[2], 'terminal'); continue; }
    nodeMatch = trimmed.match(/(\w+)\(\[\s*([^\]]*?)\s*\]\)/);
    if (nodeMatch) { addNode(nodeMatch[1], nodeMatch[2], 'terminal'); continue; }

    // Decision: ID{Label} or ID{{Label}}
    nodeMatch = trimmed.match(/(\w+)\{\{\s*([^}]*?)\s*\}\}/);
    if (nodeMatch) { addNode(nodeMatch[1], nodeMatch[2], 'decision'); continue; }
    nodeMatch = trimmed.match(/(\w+)\{\s*([^}]*?)\s*\}/);
    if (nodeMatch) { addNode(nodeMatch[1], nodeMatch[2], 'decision'); continue; }

    // Process: ID[Label]
    nodeMatch = trimmed.match(/(\w+)\[\s*([^\]]*?)\s*\]/);
    if (nodeMatch) { addNode(nodeMatch[1], nodeMatch[2], 'process'); continue; }
  }

  // Ensure nodes referenced in edges exist
  for (const edge of edges) {
    addNode(edge.source, edge.source, 'process');
    addNode(edge.target, edge.target, 'process');
  }

  return { name: 'Flowchart', type: 'flowchart', nodes, edges };
}

export function parseMermaidERD(code: string): RawDiagram {
  const nodes: RawNode[] = [];
  const edges: RawEdge[] = [];
  const tableNodeIds = new Map<string, string>();

  // Parse entity blocks: ENTITY_NAME { ... }
  const entityRegex = /(\w+)\s*\{([^}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = entityRegex.exec(code)) !== null) {
    const [, tableName, body] = match;
    const nodeId = `erd-${tableName}`;
    tableNodeIds.set(tableName, nodeId);

    const columns: ERDColumn[] = [];
    const colLines = body.trim().split('\n');
    for (const colLine of colLines) {
      const parts = colLine.trim().split(/\s+/);
      if (parts.length < 2) continue;
      const [dataType, colName, ...constraints] = parts;
      const constraintStr = constraints.join(' ').toUpperCase();
      columns.push({
        id: crypto.randomUUID(),
        name: colName,
        dataType,
        isPrimaryKey: constraintStr.includes('PK'),
        isForeignKey: constraintStr.includes('FK'),
        isNullable: !constraintStr.includes('PK') && !constraintStr.includes('FK'),
      });
    }

    nodes.push({
      id: nodeId,
      type: 'erd-table',
      data: { tableName, columns } as ERDTableData,
    });
  }

  // Parse relationships: ENTITY1 ||--o{ ENTITY2 : "label"
  const relRegex = /(\w+)\s+(\|[|o}{\s-]+)\s+(\w+)\s*:\s*"?([^"\n]*)"?/g;
  while ((match = relRegex.exec(code)) !== null) {
    const [, source, relStr, target, label] = match;
    const sourceId = tableNodeIds.get(source);
    const targetId = tableNodeIds.get(target);
    if (!sourceId || !targetId) continue;

    let edgeType: AppEdgeType = 'one-to-many';
    if (relStr.includes('}o') || relStr.includes('o{')) edgeType = 'many-to-many';
    else if (relStr.includes('||') && !relStr.includes('{') && !relStr.includes('}')) edgeType = 'one-to-one';

    edges.push({
      id: `e-${source}-${target}`,
      source: sourceId,
      target: targetId,
      data: { label: label.trim(), edgeType },
    });
  }

  // Resolve FK references
  for (const node of nodes) {
    const data = node.data as ERDTableData;
    for (const col of data.columns) {
      if (col.isForeignKey && col.name.endsWith('_id')) {
        const refTable = col.name.replace(/_id$/, '');
        // Try plural and singular
        const refNodeId = tableNodeIds.get(refTable) || tableNodeIds.get(refTable + 's');
        if (refNodeId) {
          const refNode = nodes.find((n) => n.id === refNodeId);
          if (refNode) {
            const refCol = (refNode.data as ERDTableData).columns.find((c) => c.isPrimaryKey);
            if (refCol) {
              col.references = { tableNodeId: refNodeId, columnId: refCol.id };
            }
          }
        }
      }
    }
  }

  return { name: 'ERD', type: 'erd', nodes, edges };
}

export function parseMermaidClass(code: string): RawDiagram {
  const nodes: RawNode[] = [];
  const edges: RawEdge[] = [];
  const colors = ['#818cf8', '#fbbf24', '#34d399', '#fb7185', '#22d3ee', '#a78bfa', '#f97316', '#f472b6'];

  // Parse class blocks: class ClassName { ... } or just ClassName { ... }
  const classRegex = /(?:class\s+)?(\w+)\s*\{([^}]*)\}/g;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = classRegex.exec(code)) !== null) {
    const [, className, body] = match;
    if (className === 'classDiagram') continue;

    const fields: Field[] = [];
    const memberLines = body.trim().split('\n');
    for (const memberLine of memberLines) {
      const trimmed = memberLine.trim().replace(/[+\-#~]/g, '').trim();
      if (!trimmed) continue;

      // Parse "Type name" or "name: Type" or just "name()" for methods
      let fieldName = trimmed;
      let fieldType: Field['type'] = 'text';

      const colonMatch = trimmed.match(/^(\w+)\s*:\s*(\w+)/);
      const spaceMatch = trimmed.match(/^(\w+)\s+(\w+)/);
      if (colonMatch) {
        fieldName = colonMatch[1];
        fieldType = mapFieldType(colonMatch[2]);
      } else if (spaceMatch) {
        fieldName = spaceMatch[2];
        fieldType = mapFieldType(spaceMatch[1]);
      }

      fields.push({
        id: crypto.randomUUID(),
        name: fieldName.replace(/\(\)$/, ''),
        type: fieldType,
        required: false,
      });
    }

    nodes.push({
      id: className,
      type: 'logic-box',
      data: {
        label: className,
        color: colors[idx % colors.length],
        fields,
        notes: '',
        attachments: [],
      } as LogicBoxData,
    });
    idx++;
  }

  // Parse relationships: A --|> B, A ..> B, A --> B, A -- B
  const relRegex = /(\w+)\s+(?:<\|--|--|\.\.>|-->|--\*|--o|<\.\.)\s+(\w+)/g;
  while ((match = relRegex.exec(code)) !== null) {
    const [, source, target] = match;
    edges.push({
      id: `e-${source}-${target}`,
      source,
      target,
    });
  }
  // Also try reverse arrow patterns: A --|> B
  const relRegex2 = /(\w+)\s+(--|\.\.)[>|*o]\s+(\w+)/g;
  while ((match = relRegex2.exec(code)) !== null) {
    const [, source, , target] = match;
    const existsAlready = edges.some((e) => e.source === source && e.target === target);
    if (!existsAlready) {
      edges.push({ id: `e-${source}-${target}`, source, target });
    }
  }

  return { name: 'Logic Flow', type: 'logic-flow', nodes, edges };
}

function mapFieldType(raw: string): Field['type'] {
  const lower = raw.toLowerCase();
  if (['int', 'integer', 'long', 'float', 'double', 'decimal', 'number'].includes(lower)) return 'number';
  if (['bool', 'boolean'].includes(lower)) return 'boolean';
  if (['date', 'datetime', 'timestamp'].includes(lower)) return 'date';
  if (['email'].includes(lower)) return 'email';
  return 'text';
}
