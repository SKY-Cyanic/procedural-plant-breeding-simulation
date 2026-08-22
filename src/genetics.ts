import { DNA, DnaKey, Plant, BreedingResult } from './types';
import { DNA_KEYS, DOMINANT_GENES, INCOMPLETE_DOMINANT_GENES, CODOMINANT_GENES, EPISTASIS_MAP, createRandomDNA } from './dna';
import { calculateFitnessScore } from './lib/fitness';

export function breedPlants(parent1: Plant, parent2: Plant): BreedingResult {
  const p1 = parent1.dna;
  const p2 = parent2.dna;
  
  const offspringDNA: Partial<DNA> = {};
  const mutations: DnaKey[] = [];
  const dominantGenes: DnaKey[] = [];
  const recessiveGenes: DnaKey[] = [];

  // Calculate combined mutation rate
  const combinedMutationRate = Math.max(p1.mutationRate, p2.mutationRate) + 
    Math.abs(p1.mutationRate - p2.mutationRate) * 0.5;
  const mutationIntensity = 1 + combinedMutationRate * 3;

  // Precompute epistasis suppressors for this cross
  const epistaticSuppressed = new Set<DnaKey>();
  for (const [controller, controlled] of Object.entries(EPISTASIS_MAP) as [DnaKey, DnaKey[]][]) {
    const controllerHigh = p1[controller] > 0.7 || p2[controller] > 0.7;
    if (controllerHigh && Math.random() < 0.5) {
      for (const c of controlled) epistaticSuppressed.add(c);
    }
  }

  for (const key of DNA_KEYS) {
    const v1 = p1[key];
    const v2 = p2[key];
    const isDominant = DOMINANT_GENES.includes(key);
    const isIncomplete = INCOMPLETE_DOMINANT_GENES.includes(key);
    const isCodominant = CODOMINANT_GENES.includes(key);
    const isEpistaticSuppressed = epistaticSuppressed.has(key);
    
    // Check locked genes from parents
    const isLockedP1 = parent1.lockedGenes?.includes(key);
    const isLockedP2 = parent2.lockedGenes?.includes(key);
    const isGeneLocked = isLockedP1 || isLockedP2;

    let selectedValue: number = 0.5;

    if (isLockedP1 && isLockedP2) {
      selectedValue = (v1 + v2) / 2;
    } else if (isLockedP1) {
      selectedValue = v1;
    } else if (isLockedP2) {
      selectedValue = v2;
    } else if (isEpistaticSuppressed) {
      // Epistasis: masked gene suppressed toward 0.3-0.5 range
      selectedValue = 0.3 + Math.random() * 0.2;
      recessiveGenes.push(key);
    } else if (isIncomplete) {
      // Incomplete dominance: blended phenotype, intermediate
      const blendRatio = 0.45 + Math.random() * 0.1; // ~0.5 center with slight variance
      selectedValue = v1 * blendRatio + v2 * (1 - blendRatio);
      // slight heterosis chance
      if (Math.random() < 0.08) selectedValue = Math.min(1, selectedValue + 0.07);
    } else if (isCodominant) {
      // Co-dominance: stochastic expression of both, with variegated blending + noise
      const codomRoll = Math.random();
      if (codomRoll < 0.4) selectedValue = v1;
      else if (codomRoll < 0.8) selectedValue = v2;
      else {
        // Both expressed: create distinct patchy value with noise
        selectedValue = (v1 + v2) / 2 + (Math.random() - 0.5) * 0.15;
      }
    } else {
      // Crossover with dominance
      const dominanceRoll = Math.random();
      if (isDominant) {
        // Dominant genes: higher value tends to express
        if (v1 > v2) {
          if (dominanceRoll < 0.7) {
            selectedValue = v1;
            dominantGenes.push(key);
          } else {
            selectedValue = v2;
            recessiveGenes.push(key);
          }
        } else {
          if (dominanceRoll < 0.7) {
            selectedValue = v2;
            dominantGenes.push(key);
          } else {
            selectedValue = v1;
            recessiveGenes.push(key);
          }
        }
      } else {
        // Recessive genes: blend or pick one
        const blendRoll = Math.random();
        if (blendRoll < 0.3) {
          selectedValue = v1;
        } else if (blendRoll < 0.6) {
          selectedValue = v2;
        } else if (blendRoll < 0.85) {
          selectedValue = (v1 + v2) / 2;
        } else {
          // Overdominance / heterosis - offspring exceeds both parents
          selectedValue = Math.max(v1, v2) + Math.abs(v1 - v2) * 0.3;
        }
      }
    }

    if (!isGeneLocked) {
      // Mutation
      const mutThreshold = combinedMutationRate * mutationIntensity;
      if (Math.random() < mutThreshold) {
        const mutStrength = (0.15 + Math.random() * 0.5) * mutationIntensity;
        const direction = Math.random() > 0.5 ? 1 : -1;
        selectedValue = selectedValue + direction * mutStrength;
        mutations.push(key);
      }

      // Special deformity cascade
      if ((key === 'mutationRate' || key === 'brainLike' || key === 'tumorGrowth') && 
          (p1[key] > 0.5 || p2[key] > 0.5)) {
        if (Math.random() < 0.4) {
          selectedValue = Math.min(1, selectedValue + 0.2);
        }
      }
    }

    offspringDNA[key] = Math.max(0, Math.min(1, selectedValue));
  }

  // Post-breeding extreme mutation events (skip for locked genes)
  const extremeMutationChance = combinedMutationRate * combinedMutationRate;
  if (Math.random() < extremeMutationChance) {
    // Mass mutation event
    const numMutations = Math.floor(Math.random() * 20) + 5;
    for (let i = 0; i < numMutations; i++) {
      const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
      if (parent1.lockedGenes?.includes(key) || parent2.lockedGenes?.includes(key)) continue;
      
      const current = offspringDNA[key] ?? 0.5;
      const extremeDelta = (Math.random() - 0.5) * 0.8;
      offspringDNA[key] = Math.max(0, Math.min(1, current + extremeDelta));
      if (!mutations.includes(key)) mutations.push(key);
    }
  }

  // Chromosomal aberration simulation (skip for locked genes)
  if (Math.random() < combinedMutationRate * 0.2) {
    // Large segment duplication or deletion
    const segmentStart = Math.floor(Math.random() * (DNA_KEYS.length - 10));
    const segmentLength = Math.floor(Math.random() * 10) + 5;
    const operation = Math.random() > 0.5 ? 'amplify' : 'delete';
    
    for (let i = segmentStart; i < Math.min(segmentStart + segmentLength, DNA_KEYS.length); i++) {
      const key = DNA_KEYS[i];
      if (parent1.lockedGenes?.includes(key) || parent2.lockedGenes?.includes(key)) continue;
      
      const current = offspringDNA[key] ?? 0.5;
      if (operation === 'amplify') {
        offspringDNA[key] = Math.min(1, current * 1.5);
      } else {
        offspringDNA[key] = current * 0.3;
      }
      if (!mutations.includes(key)) mutations.push(key);
    }
  }

  const finalDNA = offspringDNA as DNA;

  // Generate name based on characteristics
  const name = generatePlantName(finalDNA);

  const offspring: Plant = {
    id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    generation: Math.max(parent1.generation, parent2.generation) + 1,
    dna: finalDNA,
    parentIds: [parent1.id, parent2.id],
    createdAt: Date.now(),
    synergies: checkSynergies(finalDNA),
  };

  return {
    offspring,
    mutations,
    dominantGenes,
    recessiveGenes,
  };
}

export function createInitialPlant(generation: number = 0, seed?: number): Plant {
  const dna = createRandomDNA(seed);
  return {
    id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: generatePlantName(dna),
    generation,
    dna,
    parentIds: [null, null],
    createdAt: Date.now(),
    synergies: checkSynergies(dna),
  };
}

function generatePlantName(dna: DNA): string {
  const prefixes: string[] = [];
  const suffixes: string[] = [];

  if (dna.brainLike > 0.3) prefixes.push('뇌수', '뇌질', '신경', '시냅스');
  if (dna.tumorGrowth > 0.3) prefixes.push('종양', '융기', '혹', '덩어리');
  if (dna.flowerTeeth > 0.3) prefixes.push('이빨', '침엽', '칼날', '송곳');
  if (dna.bioluminescence > 0.3) prefixes.push('발광', '형광', '빛', '섬광');
  if (dna.eyeFormation > 0.2) prefixes.push('안구', '눈동자', '시선', '빗장');
  if (dna.mouthFormation > 0.2) prefixes.push('입', '균열', '아가미', '협박');
  if (dna.fasciation > 0.3) prefixes.push('편화', '띠', '판', '넓적');
  if (dna.proliferation > 0.4) prefixes.push('과다', '폭증', '번식', '증식');
  if (dna.crystalFormation > 0.3) prefixes.push('결정', '광물', '석화', '각화');
  if (dna.slimeProduction > 0.3) prefixes.push('점액', '끈적', '점질', '점성');
  if (dna.parasiticTendency > 0.3) prefixes.push('기생', '흡수', '포식', '침식');
  if (dna.hypertrophy > 0.4) prefixes.push('비대', '거대', '팽창', '부풂');
  if (dna.asymmetry > 0.6) prefixes.push('괴형', '뒤틀', '기형', '돌연');
  if (dna.stemSpineDensity > 0.4) prefixes.push('가시', '첨예', '침', '가시돋힌');
  if (dna.leafFractalDepth > 0.4) prefixes.push('프랙탈', '무한', '재귀', '반복');
  if (dna.mutationRate > 0.5) prefixes.push('돌연변이', '변종', '괴종', '이형');

  if (prefixes.length === 0) {
    if (dna.stemHeight > 0.7) prefixes.push('거대', '높은', '우람');
    else if (dna.stemHeight < 0.3) prefixes.push('왜소', '낮은', '축소');
    else prefixes.push('미지', '이형', '괴이', '돌연');
  }

  if (dna.flowerPresence > 0.3) suffixes.push('화', '꽃', '매화', '화초');
  else if (dna.leafDensity > 0.5) suffixes.push('엽', '잎', '초', '풀');
  else suffixes.push('목', '나무', '초', '근');

  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  
  const descriptors = ['의', '성', '질', '체', '종', '형'];
  const descriptor = descriptors[Math.floor(Math.random() * descriptors.length)];
  
  return `${prefix}${descriptor} ${suffix}`;
}

export function calculateGeneticDistance(dna1: DNA, dna2: DNA): number {
  let sum = 0;
  for (const key of DNA_KEYS) {
    sum += Math.abs(dna1[key] - dna2[key]);
  }
  return sum / DNA_KEYS.length;
}

export function calculateDeformityScore(dna: DNA): number {
  return (
    dna.mutationRate * 0.15 +
    dna.asymmetry * 0.12 +
    dna.hypertrophy * 0.1 +
    dna.fasciation * 0.1 +
    dna.tumorGrowth * 0.12 +
    dna.brainLike * 0.1 +
    dna.eyeFormation * 0.08 +
    dna.mouthFormation * 0.08 +
    dna.flowerTeeth * 0.08 +
    dna.proliferation * 0.07
  );
}

export function checkSynergies(dna: DNA): string[] {
  const synergies: string[] = [];

  // 1. 백화현상 (Albinism)
  if (dna.leafColorR > 0.75 && dna.leafColorG > 0.75 && dna.leafColorB > 0.75 && dna.leafChlorophyll < 0.3) {
    synergies.push('백화현상 (Albinism)');
  }
  // 2. 거인증 (Gigantism)
  if (dna.stemHeight > 0.85 && dna.stemBaseWidth > 0.7) {
    synergies.push('거인증 (Gigantism)');
  }
  // 3. 소인증 (Dwarfism)
  if (dna.stemHeight < 0.25 && dna.leafSize < 0.3) {
    synergies.push('소인증 (Dwarfism)');
  }
  // 4. 헬리오스 개화 (Helios Radiance)
  if (dna.flowerPresence > 0.8 && dna.flowerSize > 0.8 && dna.leafChlorophyll > 0.75) {
    synergies.push('헬리오스 개화 (Helios Radiance)');
  }
  // 5. 피빛 가시 (Bloody Thorns)
  if (dna.stemSpineDensity > 0.8 && dna.stemSpineLength > 0.75 && dna.parasiticTendency > 0.6) {
    synergies.push('피빛 가시 (Bloody Thorns)');
  }
  // 6. 만성 종양 (Chronic Tumors)
  if (dna.tumorGrowth > 0.8 && dna.hypertrophy > 0.75) {
    synergies.push('만성 종양 (Chronic Tumors)');
  }
  // 7. 생체 냉광 (Cryo-Glow)
  if (dna.bioluminescence > 0.8 && dna.flowerColorB > 0.7 && dna.flowerColorR < 0.3) {
    synergies.push('생체 냉광 (Cryo-Glow)');
  }
  // 8. 프랙탈 정점 (Fractal Apex)
  if (dna.leafFractalDepth > 0.75 && dna.branchDepth > 0.7 && dna.leafLobing > 0.6) {
    synergies.push('프랙탈 정점 (Fractal Apex)');
  }
  // 9. 점액 폭포 (Slimefall)
  if (dna.slimeProduction > 0.75 && dna.leafFleshy > 0.6 && dna.leafOpacity < 0.6) {
    synergies.push('점액 폭포 (Slimefall)');
  }
  // 10. 석화 군락 (Crystal Grove)
  if (dna.crystalFormation > 0.7 && dna.bioluminescence > 0.4 && dna.leafWaxiness > 0.6) {
    synergies.push('석화 군락 (Crystal Grove)');
  }
  // 11. 신경 덩굴 (Neural Vine)
  if (dna.brainLike > 0.6 && dna.leafTendril > 0.5 && dna.eyeFormation > 0.4) {
    synergies.push('신경 덩굴 (Neural Vine)');
  }
  // 12. 황폐화 (Witherveil)
  if (dna.atrophy > 0.6 && dna.branchDieback > 0.5 && dna.senescence > 0.6) {
    synergies.push('황폐화 (Witherveil)');
  }
  // 13. 판게아 줄기 (Pangea Stem)
  if (dna.fasciation > 0.7 && dna.stemBaseWidth > 0.65 && dna.stemHollow > 0.5) {
    synergies.push('판게아 줄기 (Pangea Stem)');
  }
  // 14. 포자 폭풍 (Spore Storm)
  if (dna.proliferation > 0.7 && dna.flowerStench > 0.5 && dna.branchSuckering > 0.6) {
    synergies.push('포자 폭풍 (Spore Storm)');
  }
  // 15. 심연의 눈 (Abyssal Eye)
  if (dna.eyeFormation > 0.6 && dna.mouthFormation > 0.5 && dna.parasiticTendency > 0.5) {
    synergies.push('심연의 눈 (Abyssal Eye)');
  }
  // 16. 고사 공명 (Arboreal Resonance) — high longevity + regeneration
  if (dna.longevity > 0.75 && dna.regeneration > 0.7 && dna.growthSpeed > 0.5) {
    synergies.push('고사 공명 (Arboreal Resonance)');
  }

  return synergies;
}

export function calculateViability(dna: DNA, env?: import('./types').EnvironmentalFactors): { viable: boolean; fitness: number; stress: number } {
  const fitness = calculateFitnessScore(dna);
  const deformity = calculateDeformityScore(dna);
  let envStress = 0;
  if (env) {
    envStress += Math.max(0, env.radiation - 0.5) * 0.4;
    envStress += Math.max(0, env.toxicity - 0.5) * 0.5;
    envStress += Math.abs(env.light - 0.5) * 0.1 + Math.abs(env.moisture - 0.5) * 0.1;
  }
  const stress = deformity * 0.6 + envStress;
  // Low fitness + high deformity leads to viability chance drop, but not deterministic
  const viable = fitness > 0.15 && stress < 0.9;
  return { viable, fitness, stress };
}
