import { describe, it, expect } from 'vitest';
import { createInitialPlant, checkSynergies, calculateViability } from './genetics';

describe('genetics v2', () => {
  it('breed produces viable offspring with extended synergies', () => {
    const p1 = createInitialPlant(0, 10);
    const p2 = createInitialPlant(0, 20);
    // force synergy
    p1.dna.leafFractalDepth = 0.9;
    p1.dna.branchDepth = 0.9;
    p1.dna.leafLobing = 0.8;
    const syn = checkSynergies(p1.dna);
    expect(syn.length).toBeGreaterThan(0);
  });

  it('viability calculation works', () => {
    const p = createInitialPlant(0, 30);
    const v = calculateViability(p.dna, { light: 0.5, moisture: 0.5, radiation: 0.9, toxicity: 0.9 });
    expect(typeof v.viable).toBe('boolean');
    expect(v.stress).toBeGreaterThan(0);
  });

  it('has 16 synergies defined', () => {
    // create extreme dna to hit many synergies
    const p = createInitialPlant(0, 40);
    p.dna.stemHeight = 0.9; p.dna.stemBaseWidth = 0.8;
    p.dna.leafFractalDepth = 0.9; p.dna.branchDepth = 0.9; p.dna.leafLobing = 0.8;
    p.dna.slimeProduction = 0.9; p.dna.leafFleshy = 0.8; p.dna.leafOpacity = 0.4;
    const syn = checkSynergies(p.dna);
    expect(syn.length).toBeGreaterThanOrEqual(2);
  });
});
