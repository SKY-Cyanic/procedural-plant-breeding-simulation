import { PersistedStateV1, PersistedStateV2, CURRENT_SCHEMA_VERSION, normalizePlant } from './schema';
import { Plant } from '@/types';

export interface MigrationResult {
  plants: Plant[];
  breedCount: number;
  maxGeneration: number;
  unlockedCodexIds: string[];
  migrated: boolean;
  warnings: string[];
}

export function migratePersistedState(input: unknown): MigrationResult {
  const warnings: string[] = [];
  if (!input || typeof input !== 'object') {
    return { plants: [], breedCount: 0, maxGeneration: 0, unlockedCodexIds: [], migrated: false, warnings: ['empty input'] };
  }
  const obj = input as Record<string, unknown>;

  // V2 path
  if (obj['version'] === CURRENT_SCHEMA_VERSION && Array.isArray(obj['plants'])) {
    const plants = (obj['plants'] as unknown[])
      .map(normalizePlant)
      .filter((p): p is Plant => p !== null);
    if (plants.length !== (obj['plants'] as unknown[]).length) warnings.push('some plants failed to normalize (v2)');
    return {
      plants,
      breedCount: typeof obj['breedCount'] === 'number' ? (obj['breedCount'] as number) : plants.length,
      maxGeneration: typeof obj['maxGeneration'] === 'number' ? (obj['maxGeneration'] as number) : Math.max(0, ...plants.map(p => p.generation)),
      unlockedCodexIds: Array.isArray(obj['unlockedCodexIds']) ? (obj['unlockedCodexIds'] as string[]) : [],
      migrated: false,
      warnings,
    };
  }

  // V1 / legacy export: { plants, breedCount, maxGeneration } without version
  if (Array.isArray(obj['plants'])) {
    const plants = (obj['plants'] as unknown[])
      .map(normalizePlant)
      .filter((p): p is Plant => p !== null);
    if (plants.length !== (obj['plants'] as unknown[]).length) warnings.push('some plants failed to normalize (v1)');
    // ensure synergies computed if missing
    return {
      plants,
      breedCount: typeof obj['breedCount'] === 'number' ? (obj['breedCount'] as number) : plants.length,
      maxGeneration: typeof obj['maxGeneration'] === 'number' ? (obj['maxGeneration'] as number) : Math.max(0, ...plants.map(p => p.generation)),
      unlockedCodexIds: Array.isArray(obj['unlockedCodexIds']) ? (obj['unlockedCodexIds'] as string[]) : [],
      migrated: true,
      warnings,
    };
  }

  // Fallback: maybe raw plant array
  if (Array.isArray(input)) {
    const plants = (input as unknown[]).map(normalizePlant).filter((p): p is Plant => p !== null);
    return { plants, breedCount: plants.length, maxGeneration: Math.max(0, ...plants.map(p => p.generation)), unlockedCodexIds: [], migrated: true, warnings: ['input was raw array'] };
  }

  return { plants: [], breedCount: 0, maxGeneration: 0, unlockedCodexIds: [], migrated: false, warnings: ['unrecognized format'] };
}

export function createPersistedStateV2(args: {
  plants: Plant[];
  breedCount: number;
  maxGeneration: number;
  unlockedCodexIds: string[];
  envFactors?: PersistedStateV2['envFactors'];
  windSpeed?: number;
}): PersistedStateV2 {
  return {
    version: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    plants: args.plants,
    breedCount: args.breedCount,
    maxGeneration: args.maxGeneration,
    unlockedCodexIds: args.unlockedCodexIds,
    envFactors: args.envFactors,
    windSpeed: args.windSpeed,
  };
}
