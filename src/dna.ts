import { DNA, DnaKey } from './types';

export const DNA_KEYS: DnaKey[] = [
  // STEM
  'stemHeight', 'stemBaseWidth', 'stemTaper', 'stemTwist', 'stemSegments',
  'stemElasticity', 'stemWaviness', 'stemThicknessVar', 'stemBarkTexture',
  'stemColorR', 'stemColorG', 'stemColorB', 'stemNodeSpacing', 'stemNodeSwelling',
  'stemHollow', 'stemSpineDensity', 'stemSpineLength', 'stemSegmentCurve',
  'stemGravityBend', 'stemAerialRoot',
  // BRANCH
  'branchCount', 'branchAngle', 'branchDepth', 'branchLengthRatio', 'branchThicknessRatio',
  'branchSymmetry', 'branchUpwardBias', 'branchDroop', 'branchSpiral', 'branchAlternate',
  'branchClustering', 'branchRegrowth', 'branchForkAngle', 'branchForkRatio',
  'branchBackbone', 'branchLateral', 'branchTerminal', 'branchSuckering',
  'branchDieback', 'branchCorkiness',
  // LEAF
  'leafSize', 'leafShape', 'leafTipPoint', 'leafBaseShape', 'leafMargin',
  'leafTeethSize', 'leafTeethSharpness', 'leafVeinPattern', 'leafVeinProminence',
  'leafSurface', 'leafColorR', 'leafColorG', 'leafColorB', 'leafChlorophyll',
  'leafOpacity', 'leafArrangement', 'leafDensity', 'leafFolding', 'leafWaxiness',
  'leafHairs', 'leafTendril', 'leafFractalDepth', 'leafFractalAngle', 'leafLobing',
  'leafLobeDepth', 'leafFleshy',
  // FLOWER
  'flowerPresence', 'flowerSize', 'flowerPetalCount', 'flowerPetalShape',
  'flowerPetalLength', 'flowerPetalWidth', 'flowerPetalCurve', 'flowerPetalTwist',
  'flowerSymmetry', 'flowerColorR', 'flowerColorG', 'flowerColorB',
  'flowerCenterSize', 'flowerCenterColorR', 'flowerCenterColorG', 'flowerCenterColorB',
  'flowerTeeth', 'flowerTeethSize', 'flowerNectarSpur', 'flowerStench',
  // ROOT
  'rootDepth', 'rootSpread', 'rootBranching', 'rootThickness', 'rootHairDensity',
  'rootNodules', 'rootColorR', 'rootColorG', 'rootColorB', 'rootAerial',
  // DEFORMITY
  'mutationRate', 'asymmetry', 'hypertrophy', 'atrophy', 'fasciation',
  'proliferation', 'variegation', 'tumorGrowth', 'parasiticTendency',
  'bioluminescence', 'crystalFormation', 'slimeProduction', 'eyeFormation',
  'mouthFormation', 'brainLike',
  // GROWTH
  'growthSpeed', 'apicalDominance', 'phototropism', 'gravitropism', 'thigmotropism',
  'circadianRhythm', 'dormancy', 'senescence', 'regeneration', 'longevity',
];

export const DOMINANT_GENES: DnaKey[] = [
  'stemHeight', 'stemBaseWidth', 'branchCount', 'branchDepth',
  'leafSize', 'leafChlorophyll', 'flowerPresence', 'flowerSize',
  'mutationRate', 'hypertrophy', 'brainLike', 'flowerTeeth',
  'bioluminescence', 'tumorGrowth', 'proliferation', 'fasciation',
  'asymmetry', 'eyeFormation', 'mouthFormation', 'stemSpineDensity',
];

export const INCOMPLETE_DOMINANT_GENES: DnaKey[] = [
  'leafSize', 'flowerSize', 'flowerPetalLength', 'flowerPetalWidth',
  'leafColorR', 'leafColorG', 'leafColorB', 'flowerColorR', 'flowerColorG', 'flowerColorB',
  'stemHeight', 'branchLengthRatio', 'leafFleshy', 'crystalFormation',
];

export const CODOMINANT_GENES: DnaKey[] = [
  'variegation', 'leafVeinPattern', 'leafVeinProminence', 'stemBarkTexture',
  'branchSymmetry', 'leafSurface', 'flowerSymmetry', 'branchCorkiness',
];

/** Epistasis map: controller -> controlled genes (controller masks/suppresses) */
export const EPISTASIS_MAP: Partial<Record<DnaKey, DnaKey[]>> = {
  mutationRate: ['asymmetry', 'hypertrophy', 'tumorGrowth', 'brainLike'],
  dormancy: ['growthSpeed', 'proliferation', 'regeneration'],
  apicalDominance: ['branchCount', 'branchDepth', 'branchLateral', 'branchSuckering'],
  atrophy: ['hypertrophy', 'proliferation'],
};

export function createRandomDNA(seed?: number): DNA {
  const rng = seed !== undefined ? seededRandom(seed) : Math.random;
  
  const dna: DNA = {
    // STEM
    stemHeight: rng(),
    stemBaseWidth: 0.1 + rng() * 0.4,
    stemTaper: rng(),
    stemTwist: rng() * 2 - 1,
    stemSegments: rng(),
    stemElasticity: rng(),
    stemWaviness: rng(),
    stemThicknessVar: rng(),
    stemBarkTexture: rng(),
    stemColorR: 0.15 + rng() * 0.35,
    stemColorG: 0.2 + rng() * 0.4,
    stemColorB: 0.1 + rng() * 0.2,
    stemNodeSpacing: 0.3 + rng() * 0.7,
    stemNodeSwelling: rng(),
    stemHollow: rng() * 0.5,
    stemSpineDensity: rng() * rng(),
    stemSpineLength: rng(),
    stemSegmentCurve: rng() * 2 - 1,
    stemGravityBend: rng(),
    stemAerialRoot: rng() * rng(),
    // BRANCH
    branchCount: rng(),
    branchAngle: rng(),
    branchDepth: rng(),
    branchLengthRatio: 0.3 + rng() * 0.5,
    branchThicknessRatio: 0.3 + rng() * 0.5,
    branchSymmetry: rng(),
    branchUpwardBias: rng(),
    branchDroop: rng(),
    branchSpiral: rng(),
    branchAlternate: rng(),
    branchClustering: rng(),
    branchRegrowth: rng(),
    branchForkAngle: rng(),
    branchForkRatio: 0.4 + rng() * 0.3,
    branchBackbone: rng(),
    branchLateral: rng(),
    branchTerminal: rng(),
    branchSuckering: rng(),
    branchDieback: rng() * 0.5,
    branchCorkiness: rng() * rng(),
    // LEAF
    leafSize: rng(),
    leafShape: rng(),
    leafTipPoint: rng(),
    leafBaseShape: rng(),
    leafMargin: rng(),
    leafTeethSize: rng(),
    leafTeethSharpness: rng(),
    leafVeinPattern: rng(),
    leafVeinProminence: rng(),
    leafSurface: rng(),
    leafColorR: rng() * 0.4,
    leafColorG: 0.2 + rng() * 0.6,
    leafColorB: rng() * 0.3,
    leafChlorophyll: 0.3 + rng() * 0.7,
    leafOpacity: 0.5 + rng() * 0.5,
    leafArrangement: rng(),
    leafDensity: rng(),
    leafFolding: rng(),
    leafWaxiness: rng(),
    leafHairs: rng() * rng(),
    leafTendril: rng() * rng(),
    leafFractalDepth: rng() * rng(),
    leafFractalAngle: rng(),
    leafLobing: rng(),
    leafLobeDepth: rng(),
    leafFleshy: rng() * rng(),
    // FLOWER
    flowerPresence: rng() > 0.3 ? rng() : 0,
    flowerSize: rng(),
    flowerPetalCount: rng(),
    flowerPetalShape: rng(),
    flowerPetalLength: rng(),
    flowerPetalWidth: rng(),
    flowerPetalCurve: rng() * 2 - 1,
    flowerPetalTwist: rng(),
    flowerSymmetry: rng(),
    flowerColorR: 0.5 + rng() * 0.5,
    flowerColorG: 0.2 + rng() * 0.5,
    flowerColorB: 0.3 + rng() * 0.4,
    flowerCenterSize: rng(),
    flowerCenterColorR: rng() * 0.5,
    flowerCenterColorG: rng() * 0.5,
    flowerCenterColorB: rng() * 0.3,
    flowerTeeth: rng() * rng() * rng(),
    flowerTeethSize: rng(),
    flowerNectarSpur: rng() * rng(),
    flowerStench: rng() * rng(),
    // ROOT
    rootDepth: rng(),
    rootSpread: rng(),
    rootBranching: rng(),
    rootThickness: rng(),
    rootHairDensity: rng(),
    rootNodules: rng() * rng(),
    rootColorR: 0.3 + rng() * 0.3,
    rootColorG: 0.15 + rng() * 0.25,
    rootColorB: 0.05 + rng() * 0.15,
    rootAerial: rng() * rng(),
    // DEFORMITY
    mutationRate: rng() * 0.3,
    asymmetry: rng() * rng(),
    hypertrophy: rng() * rng() * rng(),
    atrophy: rng() * rng() * rng(),
    fasciation: rng() * rng() * rng(),
    proliferation: rng() * rng() * rng(),
    variegation: rng() * rng(),
    tumorGrowth: rng() * rng() * rng(),
    parasiticTendency: rng() * rng() * rng(),
    bioluminescence: rng() * rng() * rng(),
    crystalFormation: rng() * rng() * rng(),
    slimeProduction: rng() * rng() * rng(),
    eyeFormation: rng() * rng() * rng() * rng(),
    mouthFormation: rng() * rng() * rng() * rng(),
    brainLike: rng() * rng() * rng() * rng(),
    // GROWTH
    growthSpeed: rng(),
    apicalDominance: rng(),
    phototropism: rng(),
    gravitropism: rng(),
    thigmotropism: rng(),
    circadianRhythm: rng(),
    dormancy: rng() * 0.5,
    senescence: rng() * 0.5,
    regeneration: rng(),
    longevity: rng(),
  };

  return dna;
}

export function createMutatedDNA(parent: DNA, mutationIntensity: number = 1): DNA {
  const child: Partial<DNA> = {};
  const mutations: DnaKey[] = [];
  
  for (const key of DNA_KEYS) {
    const baseValue = parent[key];
    const mutRate = parent.mutationRate * mutationIntensity;
    
    if (Math.random() < mutRate) {
      const mutationStrength = 0.1 + Math.random() * 0.4 * mutationIntensity;
      const direction = Math.random() > 0.5 ? 1 : -1;
      let newValue = baseValue + direction * mutationStrength;
      newValue = Math.max(0, Math.min(1, newValue));
      child[key] = newValue;
      mutations.push(key);
    } else {
      child[key] = baseValue;
    }
  }

  // Extra mutation cascade for high mutation rates
  if (parent.mutationRate > 0.5 && Math.random() < 0.3) {
    const extraMutations = Math.floor(Math.random() * 10) + 5;
    for (let i = 0; i < extraMutations; i++) {
      const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
      const current = child[key] ?? parent[key];
      const delta = (Math.random() - 0.5) * 0.6;
      child[key] = Math.max(0, Math.min(1, current + delta));
    }
  }

  return child as DNA;
}

export function dnaToArray(dna: DNA): number[] {
  return DNA_KEYS.map(k => dna[k]);
}

export function getDnaValue(dna: DNA, key: DnaKey): number {
  return dna[key];
}

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
