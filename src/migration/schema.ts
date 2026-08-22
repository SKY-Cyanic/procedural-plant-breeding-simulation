import { DNA, Plant, EnvironmentalFactors } from '@/types';
import { DNA_KEYS } from '@/dna';

export const CURRENT_SCHEMA_VERSION = 2;
export const SCHEMA_VERSION_KEY = 'mutagen_schema_version';

export interface PersistedStateV1 {
  plants: Plant[];
  breedCount: number;
  maxGeneration: number;
  history?: unknown[];
  unlockedCodexIds?: string[];
}

export interface PersistedStateV2 {
  version: 2;
  exportedAt: string;
  breedCount: number;
  maxGeneration: number;
  plants: Plant[];
  unlockedCodexIds: string[];
  envFactors?: EnvironmentalFactors;
  windSpeed?: number;
}

export function ensureDnaCompleteness(dna: Partial<DNA>): DNA {
  const defaults: Record<string, number> = {};
  for (const k of DNA_KEYS) defaults[k] = 0.5;
  // sensible defaults for older snapshots missing keys
  const merged = { ...defaults, ...dna } as DNA;
  // clamp
  for (const k of DNA_KEYS) {
    const v = merged[k];
    if (typeof v !== 'number' || Number.isNaN(v)) merged[k] = 0.5;
    else merged[k] = Math.max(0, Math.min(1, v));
  }
  return merged;
}

export function normalizePlant(raw: unknown): Plant | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (typeof p['id'] !== 'string' || typeof p['name'] !== 'string') return null;
  if (!p['dna'] || typeof p['dna'] !== 'object') return null;
  const dna = ensureDnaCompleteness(p['dna'] as Partial<DNA>);
  return {
    id: p['id'] as string,
    name: p['name'] as string,
    generation: typeof p['generation'] === 'number' ? (p['generation'] as number) : 0,
    dna,
    parentIds: Array.isArray(p['parentIds']) ? (p['parentIds'] as [string | null, string | null]) : [null, null],
    createdAt: typeof p['createdAt'] === 'number' ? (p['createdAt'] as number) : Date.now(),
    growthProgress: typeof p['growthProgress'] === 'number' ? (p['growthProgress'] as number) : 1.0,
    isDead: Boolean(p['isDead']),
    notes: typeof p['notes'] === 'string' ? (p['notes'] as string) : undefined,
    synergies: Array.isArray(p['synergies']) ? (p['synergies'] as string[]) : undefined,
    lockedGenes: Array.isArray(p['lockedGenes']) ? (p['lockedGenes'] as string[]) : undefined,
  };
}
