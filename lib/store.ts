import { randomUUID } from 'crypto';
import type { CompatibilityRun, Offer, ProductProfile, Project } from './types';

const projects = new Map<string, Project>();
const productProfiles = new Map<string, ProductProfile>();
const compatibilityRuns = new Map<string, CompatibilityRun[]>();
const incidents: Array<{ id: string; projectId: string; category: string; severity: string; description: string }> = [];

const seededOffers: Offer[] = [
  {
    offerId: randomUUID(),
    title: 'Bottom Bracket BB86 compatible 24mm',
    price: 39.99,
    currency: 'USD',
    availability: 'in_stock',
    channel: 'online',
    merchant: 'Cycle Components Hub',
    buyUrl: 'https://merchant.example/bb86-24'
  },
  {
    offerId: randomUUID(),
    title: 'Kit de herramientas extracción pedalier',
    price: 24.5,
    currency: 'USD',
    availability: 'limited',
    channel: 'store',
    merchant: 'Taller Central Bikes',
    buyUrl: 'https://merchant.example/toolkit-bb'
  }
];

export function createProject(input: Omit<Project, 'id' | 'status' | 'createdAt' | 'updatedAt'>) {
  const now = new Date().toISOString();
  const project: Project = { id: randomUUID(), status: 'draft', createdAt: now, updatedAt: now, ...input };
  projects.set(project.id, project);
  return project;
}

export function getProject(id: string) {
  return projects.get(id);
}

export function updateProject(id: string, partial: Partial<Project>) {
  const existing = projects.get(id);
  if (!existing) return undefined;
  const next = { ...existing, ...partial, id, updatedAt: new Date().toISOString() };
  projects.set(id, next);
  return next;
}

export function upsertProduct(projectId: string, product: Omit<ProductProfile, 'projectId'>) {
  const profile: ProductProfile = { projectId, ...product };
  productProfiles.set(projectId, profile);
  return profile;
}

export function createCompatibilityRun(projectId: string, actionKey: string) {
  const product = productProfiles.get(projectId);
  const missingFields: string[] = [];

  if (!product?.measurements?.bb_shell_width) missingFields.push('bb_shell_width');
  if (!product?.measurements?.crank_spindle_diameter) missingFields.push('crank_spindle_diameter');

  const verdict = missingFields.length > 0 ? 'insufficient_data' : 'conditional';
  const run: CompatibilityRun = {
    runId: randomUUID(),
    projectId,
    actionKey,
    verdict,
    confidenceLevel: missingFields.length > 0 ? 'low' : 'medium',
    missingFields,
    rationale:
      missingFields.length > 0
        ? 'Faltan mediciones críticas para confirmar compatibilidad de forma segura.'
        : 'Mediciones base detectadas; se recomienda confirmar estándar de rosca o press-fit antes de comprar.',
    createdAt: new Date().toISOString()
  };

  const list = compatibilityRuns.get(projectId) ?? [];
  list.push(run);
  compatibilityRuns.set(projectId, list);
  return run;
}

export function listOffers() {
  return seededOffers;
}

export function createIncident(projectId: string, category: string, severity: string, description: string) {
  const item = { id: randomUUID(), projectId, category, severity, description };
  incidents.push(item);
  return item;
}
