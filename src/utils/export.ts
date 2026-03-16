import { db } from '../db/database';
import type { Project, Diagram } from '../types';

export interface ArchiPlanExport {
  version: '1.0';
  exportedAt: string;
  projects: Project[];
  diagrams: Diagram[];
}

export async function exportAllProjects(): Promise<ArchiPlanExport> {
  const projects = await db.projects.toArray();
  const diagrams = await db.diagrams.toArray();
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    projects,
    diagrams,
  };
}

export async function exportProject(projectId: string): Promise<ArchiPlanExport> {
  const project = await db.projects.get(projectId);
  if (!project) throw new Error('Project not found');
  const diagrams = await db.diagrams.where('projectId').equals(projectId).toArray();
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    projects: [project],
    diagrams,
  };
}

export function downloadJson(data: ArchiPlanExport, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportDiagramAsSvg(svgElement: SVGElement, filename: string) {
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgElement);
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportDiagramAsPng(
  dataUrl: string,
  filename: string
) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}
