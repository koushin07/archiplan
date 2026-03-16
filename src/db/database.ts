import Dexie, { type EntityTable } from 'dexie';
import type { Project, Diagram } from '../types';

const db = new Dexie('ArchiPlanDB') as Dexie & {
  projects: EntityTable<Project, 'id'>;
  diagrams: EntityTable<Diagram, 'id'>;
};

db.version(1).stores({
  projects: 'id, name, updatedAt',
  diagrams: 'id, projectId, name, type, updatedAt',
});

export { db };
