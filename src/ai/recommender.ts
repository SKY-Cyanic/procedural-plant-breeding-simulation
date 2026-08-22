import { Plant, DNA, DnaKey } from '@/types';
import { DNA_KEYS } from '@/dna';
import { calculateGeneticDistance } from '@/genetics';
import { calculateFitnessScore } from '@/lib/fitness';

export interface BreedRecommendation {
  parent1: Plant;
  parent2: Plant;
  expectedDeformity: number;
  expectedFitness: number;
  score: number;
  reason: string;
}

export interface RecommenderTarget {
  gene: DnaKey;
  direction: 'max' | 'min';
  weight?: number;
}

/**
 * Recommend top N breeding pairs for a given target gene.
 * Scores by predicted offspring bias toward target + fitness + diversity.
 */
export function recommendPairs(
  plants: Plant[],
  target: RecommenderTarget,
  topN = 3
): BreedRecommendation[] {
  if (plants.length < 2) return [];
  const alive = plants.filter((p) => !p.isDead);
  const candidates: BreedRecommendation[] = [];

  for (let i = 0; i < alive.length; i++) {
    for (let j = i + 1; j < alive.length; j++) {
      const a = alive[i];
      const b = alive[j];
      const avg = (a.dna[target.gene] + b.dna[target.gene]) / 2;
      const predicted = target.direction === 'max' ? Math.min(1, avg * 1.15 + 0.05) : Math.max(0, avg * 0.85 - 0.05);
      const scoreBias = target.direction === 'max' ? predicted : 1 - predicted;
      const fitness = (calculateFitnessScore(a.dna) + calculateFitnessScore(b.dna)) / 2;
      const diversity = 1 - calculateGeneticDistance(a.dna, b.dna) * 0.5; // slight preference for diverse
      const score = scoreBias * (target.weight ?? 1) * 0.6 + fitness * 0.3 + diversity * 0.1;

      let reason = '';
      if (scoreBias > 0.7) reason = `${String(target.gene)} ${target.direction === 'max' ? '극대화' : '극소화'} 적합`;
      else if (fitness > 0.6) reason = '높은 생존 적합도';
      else reason = '유전적 다양성 확보';

      // Rough deformity expectation
      const expectedDeformity = (a.dna.mutationRate + b.dna.mutationRate) / 2 + (a.dna.brainLike + b.dna.brainLike) / 4;

      candidates.push({
        parent1: a,
        parent2: b,
        expectedDeformity,
        expectedFitness: fitness,
        score,
        reason,
      });
    }
  }

  candidates.sort((x, y) => y.score - x.score);
  return candidates.slice(0, topN);
}

export function suggestTargetGenes(dna: DNA): RecommenderTarget[] {
  // Heuristic: suggest genes near extremes or with high synergy potential
  const sorted = [...DNA_KEYS].map((k) => ({ k, v: dna[k] })).sort((a, b) => Math.abs(b.v - 0.5) - Math.abs(a.v - 0.5));
  return sorted.slice(0, 5).map((s) => ({ gene: s.k, direction: s.v > 0.5 ? 'max' : 'min' }));
}
