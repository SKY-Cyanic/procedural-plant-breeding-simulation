import { Plant } from '@/types';
import { calculateDeformityScore } from '@/genetics';

export function computeStats(plants: Plant[]) {
  if (plants.length === 0) return { maxDeformity: 0, maxDeformityPlant: null as Plant | null, mutants: 0, avgDeformity: 0 };
  let maxD = 0;
  let maxP: Plant | null = null;
  let totalD = 0;
  let mutants = 0;
  for (const p of plants) {
    const d = calculateDeformityScore(p.dna);
    totalD += d;
    if (d > maxD) {
      maxD = d;
      maxP = p;
    }
    if (p.dna.mutationRate > 0.3) mutants++;
  }
  return { maxDeformity: maxD, maxDeformityPlant: maxP, mutants, avgDeformity: totalD / plants.length };
}
