import type { ERDTableData, ERDColumn, FlowchartData, LogicBoxData, Field } from '../../types';
import type { RawDiagram, RawNode, RawEdge } from './types';

export function parseTablesAsERD(text: string): RawDiagram | null {
  // Find markdown pipe tables with optional heading above
  const tableRegex = /(?:^#{1,6}\s+(.+)\n)?(?:\n*)\|(.+)\|\n\|[-| :]+\|\n((?:\|.+\|\n?)+)/gm;
  const nodes: RawNode[] = [];
  const edges: RawEdge[] = [];
  const tableNodeIds = new Map<string, string>();

  let match: RegExpExecArray | null;
  while ((match = tableRegex.exec(text)) !== null) {
    const [, heading, headerRow] = match;
    const tableName = heading?.trim() || `Table${nodes.length + 1}`;
    const nodeId = `erd-${tableName.replace(/\s+/g, '_')}`;
    tableNodeIds.set(tableName, nodeId);

    const headers = headerRow.split('|').map((h) => h.trim()).filter(Boolean);
    const columns: ERDColumn[] = headers.map((name) => ({
      id: crypto.randomUUID(),
      name,
      dataType: inferDataType(name),
      isPrimaryKey: name.toLowerCase() === 'id',
      isForeignKey: name.endsWith('_id'),
      isNullable: name.toLowerCase() !== 'id',
    }));

    // If no columns from headers, try to parse from rows
    if (columns.length === 0) continue;

    nodes.push({
      id: nodeId,
      type: 'erd-table',
      data: { tableName, columns } as ERDTableData,
    });
  }

  if (nodes.length === 0) return null;

  // Create FK edges between tables
  for (const node of nodes) {
    const data = node.data as ERDTableData;
    for (const col of data.columns) {
      if (col.isForeignKey) {
        const refTable = col.name.replace(/_id$/, '');
        // Try exact match, singular, or capitalized
        const refNodeId = findTableNode(refTable, tableNodeIds);
        if (refNodeId && refNodeId !== node.id) {
          edges.push({
            id: `e-${node.id}-${refNodeId}`,
            source: node.id,
            target: refNodeId,
            data: { edgeType: 'one-to-many' },
          });
          // Set FK reference
          const refNode = nodes.find((n) => n.id === refNodeId);
          if (refNode) {
            const refCol = (refNode.data as ERDTableData).columns.find((c) => c.isPrimaryKey);
            if (refCol) col.references = { tableNodeId: refNodeId, columnId: refCol.id };
          }
        }
      }
    }
  }

  return { name: 'ERD from Tables', type: 'erd', nodes, edges };
}

export function parseStepsAsFlowchart(text: string): RawDiagram | null {
  const nodes: RawNode[] = [];
  const edges: RawEdge[] = [];

  // Match numbered lists: "1. Step text" or "Step 1: text"
  const numberedRegex = /^\s*(?:(\d+)[.)]\s+|Step\s+(\d+)[:.]\s+)(.+)$/gm;
  const steps: { num: number; text: string; subItems: string[] }[] = [];

  let match: RegExpExecArray | null;
  while ((match = numberedRegex.exec(text)) !== null) {
    const stepText = match[3].trim();
    steps.push({ num: steps.length, text: stepText, subItems: [] });
  }

  if (steps.length < 3) return null;

  // Collect sub-bullets under each step
  const lines = text.split('\n');
  let currentStep = -1;
  for (const line of lines) {
    const numMatch = line.match(/^\s*(?:\d+[.)]\s+|Step\s+\d+[:.]\s+)/);
    if (numMatch) {
      currentStep++;
      continue;
    }
    const subMatch = line.match(/^\s+[-*]\s+(.+)/);
    if (subMatch && currentStep >= 0 && currentStep < steps.length) {
      steps[currentStep].subItems.push(subMatch[1].trim());
    }
  }

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const isFirst = i === 0;
    const isLast = i === steps.length - 1;
    const isDecision = /\b(if|whether|check|decide|valid|condition)\b/i.test(step.text);

    let shape: FlowchartData['shape'] = 'process';
    if (isFirst || isLast) shape = 'terminal';
    else if (isDecision) shape = 'decision';

    const nodeType = shape === 'decision' ? 'flowchart-decision' : shape === 'terminal' ? 'flowchart-terminal' : 'flowchart-process';
    nodes.push({
      id: `step-${i}`,
      type: nodeType,
      data: { label: step.text, shape, description: step.subItems.join('\n') || undefined } as FlowchartData,
    });

    // Sequential edge
    if (i > 0) {
      const prevNode = nodes[i - 1];
      const prevIsDecision = (prevNode.data as FlowchartData).shape === 'decision';
      edges.push({
        id: `e-step-${i - 1}-step-${i}`,
        source: `step-${i - 1}`,
        target: `step-${i}`,
        data: prevIsDecision ? { label: 'Yes' } : undefined,
      });
    }

    // If previous was a decision and this step has sub-bullets, create a No branch
    if (i > 0) {
      const prevData = nodes[i - 1].data as FlowchartData;
      if (prevData.shape === 'decision' && steps[i - 1].subItems.length > 0) {
        const noLabel = steps[i - 1].subItems[0];
        const noNodeId = `step-${i - 1}-no`;
        nodes.push({
          id: noNodeId,
          type: 'flowchart-process',
          data: { label: noLabel, shape: 'process' } as FlowchartData,
        });
        edges.push({
          id: `e-step-${i - 1}-no`,
          source: `step-${i - 1}`,
          target: noNodeId,
          data: { label: 'No' },
        });
      }
    }
  }

  return { name: 'Flowchart from Steps', type: 'flowchart', nodes, edges };
}

export function parseBulletsAsLogicFlow(text: string): RawDiagram | null {
  const colors = ['#818cf8', '#fbbf24', '#34d399', '#fb7185', '#22d3ee', '#a78bfa', '#f97316', '#f472b6'];
  const nodes: RawNode[] = [];
  const edges: RawEdge[] = [];

  // Match headings or top-level bullets
  const sections: { title: string; items: string[] }[] = [];
  const lines = text.split('\n');
  let current: { title: string; items: string[] } | null = null;

  for (const line of lines) {
    const headingMatch = line.match(/^#{1,3}\s+(.+)/);
    const topBullet = line.match(/^[-*]\s+(.+)/);
    const nestedBullet = line.match(/^\s{2,}[-*]\s+(.+)/);

    if (headingMatch) {
      if (current) sections.push(current);
      current = { title: headingMatch[1].trim(), items: [] };
    } else if (topBullet && !nestedBullet) {
      if (current) sections.push(current);
      current = { title: topBullet[1].trim(), items: [] };
    } else if (nestedBullet && current) {
      current.items.push(nestedBullet[1].trim());
    }
  }
  if (current) sections.push(current);

  if (sections.length < 2) return null;

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    const fields: Field[] = section.items.map((item) => {
      const colonMatch = item.match(/^(.+?):\s*(.+)/);
      return {
        id: crypto.randomUUID(),
        name: colonMatch ? colonMatch[1].trim() : item,
        type: 'text' as const,
        required: false,
      };
    });

    const nodeId = `logic-${i}`;
    nodes.push({
      id: nodeId,
      type: 'logic-box',
      data: {
        label: section.title,
        color: colors[i % colors.length],
        fields,
        notes: '',
        attachments: [],
      } as LogicBoxData,
    });

    if (i > 0) {
      edges.push({
        id: `e-logic-${i - 1}-logic-${i}`,
        source: `logic-${i - 1}`,
        target: nodeId,
      });
    }
  }

  return { name: 'Logic Flow', type: 'logic-flow', nodes, edges };
}

function inferDataType(name: string): string {
  const lower = name.toLowerCase();
  if (lower === 'id' || lower.endsWith('_id')) return 'integer';
  if (lower.endsWith('_at') || lower.includes('date') || lower.includes('time')) return 'timestamp';
  if (lower.startsWith('is_') || lower.startsWith('has_')) return 'boolean';
  if (lower.includes('count') || lower.includes('amount') || lower.includes('price') || lower.includes('quantity')) return 'decimal';
  if (lower.includes('email')) return 'varchar(255)';
  return 'varchar';
}

function findTableNode(refTable: string, tableNodeIds: Map<string, string>): string | undefined {
  // Try direct, plural, capitalized
  const variations = [
    refTable,
    refTable + 's',
    refTable.charAt(0).toUpperCase() + refTable.slice(1),
    refTable.charAt(0).toUpperCase() + refTable.slice(1) + 's',
  ];
  for (const v of variations) {
    const id = tableNodeIds.get(v);
    if (id) return id;
  }
  // Case-insensitive search
  for (const [key, id] of tableNodeIds) {
    if (key.toLowerCase() === refTable.toLowerCase() || key.toLowerCase() === refTable.toLowerCase() + 's') {
      return id;
    }
  }
  return undefined;
}
