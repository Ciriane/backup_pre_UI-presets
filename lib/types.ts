export type ProjectStatus = 'draft' | 'diagnosis' | 'pending_parts' | 'in_progress' | 'completed';
export type Domain = 'bicycle' | 'pc' | 'home_appliance' | 'other';

export interface Project {
  id: string;
  name: string;
  domain: Domain;
  goal: 'repair' | 'upgrade' | 'maintenance';
  locale: string;
  country: string;
  userNotes?: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductProfile {
  projectId: string;
  productCategory: string;
  manufacturer: string;
  model: string;
  variant?: string;
  year?: number;
  identifiers?: Record<string, string>;
  measurements?: Record<string, { value: number; unit: string }>;
}

export interface CompatibilityRun {
  runId: string;
  projectId: string;
  actionKey: string;
  verdict: 'compatible' | 'incompatible' | 'conditional' | 'insufficient_data';
  confidenceLevel: 'low' | 'medium' | 'high';
  missingFields: string[];
  rationale: string;
  createdAt: string;
}

export interface Offer {
  offerId: string;
  title: string;
  price: number;
  currency: string;
  availability: 'in_stock' | 'limited' | 'out_of_stock';
  channel: 'online' | 'store';
  merchant: string;
  buyUrl: string;
}
