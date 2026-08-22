import { describe, it, expect, beforeEach } from 'vitest';
import { usePlantStore } from './usePlantStore';

describe('usePlantStore', () => {
  beforeEach(() => {
    localStorage.clear();
    // reset store
    const s = usePlantStore.getState();
    s.setUnlockedCodexIds([]);
  });

  it('breeds selected plants', () => {
    const s0 = usePlantStore.getState();
    const [p1, p2] = s0.plants.slice(0, 2);
    usePlantStore.setState({ selectedPlant1: p1, selectedPlant2: p2 });
    const before = usePlantStore.getState().plants.length;
    const result = usePlantStore.getState().breed();
    expect(result).not.toBeNull();
    expect(usePlantStore.getState().plants.length).toBe(before + 1);
    expect(result!.offspring.generation).toBeGreaterThan(0);
  });

  it('enforces lock limit', () => {
    const p = usePlantStore.getState().plants[0];
    const r1 = usePlantStore.getState().toggleLockGene(p.id, 'stemHeight');
    expect(r1.error).toBeUndefined();
    const r2 = usePlantStore.getState().toggleLockGene(p.id, 'leafSize');
    expect(r2.error).toBeUndefined();
    const r3 = usePlantStore.getState().toggleLockGene(p.id, 'branchCount');
    expect(r3.error).toBeDefined();
  });

  it('export/import roundtrip', () => {
    const json = usePlantStore.getState().exportState();
    const parsed = JSON.parse(json);
    expect(parsed.version).toBe(2);
    const res = usePlantStore.getState().importState(json);
    expect(res.ok).toBe(true);
  });
});
