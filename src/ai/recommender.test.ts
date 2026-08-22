import { describe, it, expect } from 'vitest';
import { createInitialPlant } from '@/genetics';
import { recommendPairs } from './recommender';

describe('recommender', () => {
  it('returns top pairs', () => {
    const plants = [createInitialPlant(0, 1), createInitialPlant(0, 2), createInitialPlant(0, 3), createInitialPlant(0, 4)];
    const recs = recommendPairs(plants, { gene: 'bioluminescence', direction: 'max' }, 2);
    expect(recs).toHaveLength(2);
    expect(recs[0].score).toBeGreaterThanOrEqual(recs[1].score);
  });
  it('handles less than 2 plants', () => {
    expect(recommendPairs([], { gene: 'stemHeight', direction: 'max' })).toEqual([]);
  });
});
