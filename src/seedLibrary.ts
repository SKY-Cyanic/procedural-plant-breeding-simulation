import { DNA } from './types';
import { createRandomDNA } from './dna';

/**
 * Seed Library — preset DNA profiles.
 * Each preset biases specific gene categories toward extreme values
 * to produce predictable archetypes.
 */

export type LucideIconName = 
  | 'Skull' | 'Brain' | 'Bone' | 'Leaf' | 'Sparkles' | 'Eye' 
  | 'Scissors' | 'Gem' | 'Sprout' | 'CircleX' | 'Droplets' | 'Flower2';

export interface SeedPreset {
  id: string;
  name: string;
  nameKr: string;
  description: string;
  icon: LucideIconName;
  image: string;
  generate: () => DNA;
  color: string;
}

function applyBiases(base: DNA, biases: Partial<DNA>): DNA {
  return { ...base, ...biases };
}

export const SEED_PRESETS: SeedPreset[] = [
  {
    id: 'extreme-deformity',
    name: 'Extreme Deformity',
    nameKr: '극단적 기형',
    description: '모든 기형 유전자를 최대로 끌어올린 극한 표본',
    icon: 'Skull',
    image: '/presets/deformity.jpg',
    color: '#e52020',
    generate: () => applyBiases(createRandomDNA(), {
      mutationRate: 0.9,
      asymmetry: 0.95,
      hypertrophy: 0.9,
      fasciation: 0.85,
      tumorGrowth: 0.95,
      proliferation: 0.9,
      brainLike: 0.95,
      eyeFormation: 0.85,
      mouthFormation: 0.85,
      slimeProduction: 0.8,
      crystalFormation: 0.6,
      bioluminescence: 0.5,
      parasiticTendency: 0.7,
      flowerTeeth: 0.9,
      flowerTeethSize: 0.9,
    })
  },
  {
    id: 'brain-form',
    name: 'Brain Morphology',
    nameKr: '뇌수형',
    description: '뇌수 같은 주름 구조가 극대화된 형태',
    icon: 'Brain',
    image: '/presets/brain.jpg',
    color: '#952fc6',
    generate: () => applyBiases(createRandomDNA(), {
      brainLike: 0.98,
      proliferation: 0.85,
      fasciation: 0.9,
      hypertrophy: 0.7,
      leafFractalDepth: 0.8,
      leafLobing: 0.9,
      leafLobeDepth: 0.85,
      asymmetry: 0.5,
      flowerPresence: 0.3,
      mutationRate: 0.6,
    })
  },
  {
    id: 'teeth-flower',
    name: 'Dentate Bloom',
    nameKr: '이빨꽃형',
    description: '꽃잎에 날카로운 이빨이 돋아난 기형 꽃',
    icon: 'Bone',
    image: '/presets/teeth.jpg',
    color: '#df6500',
    generate: () => applyBiases(createRandomDNA(), {
      flowerPresence: 1,
      flowerSize: 0.9,
      flowerTeeth: 0.98,
      flowerTeethSize: 0.95,
      flowerPetalCount: 0.85,
      flowerPetalLength: 0.9,
      flowerPetalWidth: 0.6,
      flowerPetalTwist: 0.7,
      flowerStench: 0.8,
      mouthFormation: 0.6,
      eyeFormation: 0.4,
    })
  },
  {
    id: 'fractal-leaf',
    name: 'Fractal Foliage',
    nameKr: '프랙탈잎형',
    description: '무한 재귀 구조로 끝없이 분기하는 잎',
    icon: 'Leaf',
    image: '/presets/fractal.jpg',
    color: '#3f8500',
    generate: () => applyBiases(createRandomDNA(), {
      leafFractalDepth: 0.95,
      leafFractalAngle: 0.7,
      leafDensity: 0.9,
      leafSize: 0.6,
      leafChlorophyll: 0.9,
      branchDepth: 0.8,
      branchCount: 0.7,
      proliferation: 0.5,
      brainLike: 0.4,
    })
  },
  {
    id: 'bioluminescent',
    name: 'Bioluminescent',
    nameKr: '발광형',
    description: '생체 발광으로 빛나는 기형 식물',
    icon: 'Sparkles',
    image: '/presets/biolum.jpg',
    color: '#00d4ff',
    generate: () => applyBiases(createRandomDNA(), {
      bioluminescence: 0.98,
      flowerPresence: 0.9,
      flowerSize: 0.8,
      flowerColorR: 0.3,
      flowerColorG: 0.8,
      flowerColorB: 1.0,
      flowerCenterColorR: 1.0,
      flowerCenterColorG: 0.9,
      flowerCenterColorB: 0.3,
      leafChlorophyll: 0.8,
      crystalFormation: 0.7,
    })
  },
  {
    id: 'eye-bearer',
    name: 'Eye Bearer',
    nameKr: '안구형',
    description: '잎 and 꽃에 안구가 돋아난 표본',
    icon: 'Eye',
    image: '/presets/eye.jpg',
    color: '#4d1368',
    generate: () => applyBiases(createRandomDNA(), {
      eyeFormation: 0.98,
      flowerPresence: 0.8,
      flowerSize: 0.85,
      flowerCenterSize: 0.9,
      brainLike: 0.5,
      asymmetry: 0.4,
      tumorGrowth: 0.4,
      leafSize: 0.7,
      leafDensity: 0.7,
    })
  },
  {
    id: 'mouth-crack',
    name: 'Mouth Fissure',
    nameKr: '입/균열형',
    description: '잎과 꽃에 입 모양의 균열이 형성된 표본',
    icon: 'Scissors',
    image: '/presets/mouth.jpg',
    color: '#650b0b',
    generate: () => applyBiases(createRandomDNA(), {
      mouthFormation: 0.98,
      flowerTeeth: 0.85,
      flowerTeethSize: 0.9,
      flowerPresence: 0.9,
      flowerStench: 0.95,
      parasiticTendency: 0.7,
      tumorGrowth: 0.5,
      slimeProduction: 0.6,
    })
  },
  {
    id: 'crystalline',
    name: 'Crystalline',
    nameKr: '결정형',
    description: '잎 and 꽃에 광물 결정이 형성된 표본',
    icon: 'Gem',
    image: '/presets/crystal.jpg',
    color: '#00d4ff',
    generate: () => applyBiases(createRandomDNA(), {
      crystalFormation: 0.98,
      bioluminescence: 0.6,
      leafWaxiness: 0.9,
      stemBarkTexture: 0.8,
      stemHollow: 0.7,
      flowerPresence: 0.6,
      leafSize: 0.7,
    })
  },
  {
    id: 'spiny-beast',
    name: 'Spiny Beast',
    nameKr: '가시 괴수형',
    description: '줄기와 잎에 가시가 빽빽하게 돋아난 형태',
    icon: 'Sprout',
    image: '/presets/spiny.jpg',
    color: '#76b900',
    generate: () => applyBiases(createRandomDNA(), {
      stemSpineDensity: 0.98,
      stemSpineLength: 0.95,
      leafTeethSize: 0.9,
      leafTeethSharpness: 0.95,
      leafMargin: 0.95,
      stemBaseWidth: 0.8,
      stemHeight: 0.85,
    })
  },
  {
    id: 'tumor-mass',
    name: 'Tumor Mass',
    nameKr: '종양 덩어리형',
    description: '과다 증식된 종양 조직이 전체를 뒤덮은 형태',
    icon: 'CircleX',
    image: '/presets/tumor.jpg',
    color: '#e52020',
    generate: () => applyBiases(createRandomDNA(), {
      tumorGrowth: 0.98,
      hypertrophy: 0.95,
      proliferation: 0.95,
      fasciation: 0.8,
      stemNodeSwelling: 0.95,
      rootNodules: 0.9,
      leafFleshy: 0.8,
      asymmetry: 0.7,
    })
  },
  {
    id: 'slime-beast',
    name: 'Slime Beast',
    nameKr: '점액 괴수형',
    description: '전체에 끈적한 점액이 뒤덮인 기형',
    icon: 'Droplets',
    image: '/presets/slime.jpg',
    color: '#3f8500',
    generate: () => applyBiases(createRandomDNA(), {
      slimeProduction: 0.98,
      leafFleshy: 0.95,
      leafWaxiness: 0.95,
      stemHollow: 0.5,
      leafOpacity: 0.7,
      rootNodules: 0.7,
    })
  },
  {
    id: 'control-normal',
    name: 'Control (Normal)',
    nameKr: '정상형 (대조군)',
    description: '돌연변이가 거의 없는 평범한 식물',
    icon: 'Flower2',
    image: '/presets/control.jpg',
    color: '#76b900',
    generate: () => applyBiases(createRandomDNA(), {
      mutationRate: 0.02,
      asymmetry: 0.05,
      brainLike: 0,
      tumorGrowth: 0,
      flowerTeeth: 0,
      eyeFormation: 0,
      mouthFormation: 0,
      crystalFormation: 0,
      slimeProduction: 0,
      bioluminescence: 0.05,
      leafChlorophyll: 0.8,
      stemHeight: 0.6,
      leafSize: 0.5,
      flowerPresence: 0.7,
    })
  },
];

export function getPresetById(id: string): SeedPreset | undefined {
  return SEED_PRESETS.find(p => p.id === id);
}
