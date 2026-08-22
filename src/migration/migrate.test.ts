import { describe, it, expect } from 'vitest';
import { createRandomDNA } from '@/dna';
import { migratePersistedState, createPersistedStateV2 } from './migrate';
import { DNA_KEYS } from '@/dna';

describe('migration', () => {
  it('migrates V1 export without version', () => {
    const dna = createRandomDNA(1);
    const plants = [
      { id: 'p1', name: 'A', generation: 0, dna, parentIds: [null, null], createdAt: Date.now() },
      { id: 'p2', name: 'B', generation: 1, dna, parentIds: ['p1', null], createdAt: Date.now() },
    ];
    const v1 = { plants, breedCount: 5, maxGeneration: 1 };
    const res = migratePersistedState(v1);
    expect(res.migrated).toBe(true);
    expect(res.plants).toHaveLength(2);
    expect(res.breedCount).toBe(5);
  });

  it('passes through V2 unchanged', () => {
    const dna = createRandomDNA(2);
    const plants = [{ id: 'p1', name: 'A', generation: 0, dna, parentIds: [null, null], createdAt: Date.now() } as never];
    const v2 = createPersistedStateV2({ plants: plants as never, breedCount: 1, maxGeneration: 0, unlockedCodexIds: ['a'] });
    const res = migratePersistedState(v2);
    expect(res.migrated).toBe(false);
    expect(res.unlockedCodexIds).toEqual(['a']);
  });

  it('fills missing DNA keys', () => {
    const partial = { stemHeight: 0.9 } as never;
    const raw = { id: 'p1', name: 'A', generation: 0, dna: partial, parentIds: [null, null], createdAt: Date.now() };
    const res = migratePersistedState({ plants: [raw] });
    expect(res.plants[0].dna.stemHeight).toBeCloseTo(0.9);
    // missing key should be default 0.5
    expect(res.plants[0].dna.leafSize).toBeDefined();
    for (const k of DNA_KEYS) expect(typeof res.plants[0].dna[k]).toBe('number');
  });

  it('handles raw array input', () => {
    const dna = createRandomDNA(3);
    const raw = [{ id: 'p1', name: 'A', generation: 0, dna, parentIds: [null, null], createdAt: Date.now() }];
    const res = migratePersistedState(raw as unknown);
    expect(res.plants).toHaveLength(1);
  });
});
