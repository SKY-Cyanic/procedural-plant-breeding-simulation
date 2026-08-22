import { DNA } from '@/types';
import { calculateDeformityScore } from '@/genetics';

/**
 * Fitness score (0-1) combining deformity, bioluminescence, floral traits.
 * Higher is not always better — depends on target archetype.
 */
export function calculateFitnessScore(dna: DNA): number {
  const deformity = calculateDeformityScore(dna);
  const floral = dna.flowerPresence * 0.4 + dna.flowerSize * 0.3 + dna.leafChlorophyll * 0.3;
  const resilience = (1 - dna.parasiticTendency) * 0.5 + dna.regeneration * 0.5;
  const rarity = dna.bioluminescence * 0.2 + dna.crystalFormation * 0.15 + dna.brainLike * 0.15;
  // weighted fitness: blend of traits, deformity penalized unless rarity high
  return Math.max(0, Math.min(1, floral * 0.35 + resilience * 0.35 + rarity * 0.2 + (1 - deformity * 0.5) * 0.1));
}

export function fitnessLabel(score: number): string {
  if (score > 0.8) return 'S-TIER';
  if (score > 0.6) return 'A-TIER';
  if (score > 0.4) return 'B-TIER';
  if (score > 0.2) return 'C-TIER';
  return 'D-TIER';
}
