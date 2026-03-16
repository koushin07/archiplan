import { db } from '../db/database';
import type { ArchiPlanExport } from './export';

export async function importArchiPlan(file: File): Promise<{ projectCount: number; diagramCount: number }> {
  const text = await file.text();
  const data: ArchiPlanExport = JSON.parse(text);

  if (data.version !== '1.0') {
    throw new Error(`Unsupported format version: ${data.version}`);
  }

  // Insert projects (skip duplicates by id)
  for (const project of data.projects) {
    const existing = await db.projects.get(project.id);
    if (!existing) {
      await db.projects.add({
        ...project,
        createdAt: new Date(project.createdAt),
        updatedAt: new Date(project.updatedAt),
      });
    }
  }

  // Insert diagrams (skip duplicates by id)
  for (const diagram of data.diagrams) {
    const existing = await db.diagrams.get(diagram.id);
    if (!existing) {
      await db.diagrams.add({
        ...diagram,
        createdAt: new Date(diagram.createdAt),
        updatedAt: new Date(diagram.updatedAt),
      });
    }
  }

  return {
    projectCount: data.projects.length,
    diagramCount: data.diagrams.length,
  };
}
