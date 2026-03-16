import type { MarkdownParseResult } from './types';
import type { RawDiagram } from './types';
import { parseMermaidFlowchart, parseMermaidERD, parseMermaidClass } from './parseMermaid';
import { parseTablesAsERD, parseStepsAsFlowchart, parseBulletsAsLogicFlow } from './parseProse';
import { layoutDiagram } from './layoutNodes';

export async function parseMarkdownFile(file: File): Promise<MarkdownParseResult> {
  const text = await file.text();
  const suggestedProjectName = file.name.replace(/\.md$/i, '').replace(/[-_]/g, ' ');

  const rawDiagrams: RawDiagram[] = [];

  // Extract ```mermaid ... ``` blocks
  const mermaidBlockRegex = /```mermaid\s*\n([\s\S]*?)```/g;
  let match: RegExpExecArray | null;
  while ((match = mermaidBlockRegex.exec(text)) !== null) {
    const code = match[1].trim();
    const firstLine = code.split('\n')[0].trim().toLowerCase();

    try {
      // Validate with mermaid parser (dynamic import to keep bundle small)
      const { default: mermaid } = await import('mermaid');
      mermaid.initialize({ startOnLoad: false });
      await mermaid.parse(code);
    } catch {
      // Validation failed — still try regex extraction as fallback
    }

    if (firstLine.startsWith('flowchart') || firstLine.startsWith('graph')) {
      rawDiagrams.push(parseMermaidFlowchart(code));
    } else if (firstLine.startsWith('erdiagram') || firstLine.startsWith('er')) {
      rawDiagrams.push(parseMermaidERD(code));
    } else if (firstLine.startsWith('classdiagram') || firstLine.startsWith('class')) {
      rawDiagrams.push(parseMermaidClass(code));
    }
  }

  // If no mermaid blocks, try prose heuristics
  if (rawDiagrams.length === 0) {
    const erdResult = parseTablesAsERD(text);
    if (erdResult) rawDiagrams.push(erdResult);

    const flowResult = parseStepsAsFlowchart(text);
    if (flowResult) rawDiagrams.push(flowResult);

    const logicResult = parseBulletsAsLogicFlow(text);
    if (logicResult && rawDiagrams.length === 0) rawDiagrams.push(logicResult);
  }

  // Fallback: create a single logic-box with the content
  if (rawDiagrams.length === 0) {
    rawDiagrams.push({
      name: 'Imported Content',
      type: 'logic-flow',
      nodes: [{
        id: 'fallback-0',
        type: 'logic-box',
        data: {
          label: suggestedProjectName,
          color: '#818cf8',
          fields: [],
          notes: text.slice(0, 2000),
          attachments: [],
        },
      }],
      edges: [],
    });
  }

  // Apply layout to each diagram
  const diagrams = rawDiagrams.map((raw) => layoutDiagram(raw));

  return { suggestedProjectName, diagrams };
}
