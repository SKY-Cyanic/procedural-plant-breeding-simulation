import { DNA } from '@/types';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  hint: string;
  check: (dna: DNA) => boolean;
  reward: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
}

export const CHALLENGES: Challenge[] = [
  {
    id: 'first_bloom',
    title: '첫 개화',
    description: '꽃을 피운 개체를 만들어보세요',
    hint: 'flowerPresence > 0.5',
    check: (d) => d.flowerPresence > 0.5,
    reward: '+10 포인트',
    difficulty: 'easy',
  },
  {
    id: 'giant',
    title: '거대화 프로젝트',
    description: '키 0.85, 밑동 0.7 이상의 거대 개체',
    hint: 'stemHeight와 stemBaseWidth 극대화',
    check: (d) => d.stemHeight > 0.85 && d.stemBaseWidth > 0.7,
    reward: '+30 포인트 · 거인증 해금',
    difficulty: 'medium',
  },
  {
    id: 'fractal_master',
    title: '프랙탈 대가',
    description: '프랙탈 잎 깊이 0.75 + 가지 깊이 0.7 달성',
    hint: 'leafFractalDepth와 branchDepth 동시 상승',
    check: (d) => d.leafFractalDepth > 0.75 && d.branchDepth > 0.7,
    reward: '+50 포인트 · 프랙탈 정점',
    difficulty: 'hard',
  },
  {
    id: 'abyssal_eye',
    title: '심연의 눈',
    description: '눈 0.6 + 입 0.5 + 기생 0.5 동시 달성',
    hint: 'Deformity 3종 조합',
    check: (d) => d.eyeFormation > 0.6 && d.mouthFormation > 0.5 && d.parasiticTendency > 0.5,
    reward: '+100 포인트 · 심연의 눈',
    difficulty: 'extreme',
  },
  {
    id: 'crystal_grove',
    title: '석화 군락',
    description: '결정 0.7 + 발광 0.4 + 왁스 0.6',
    hint: 'Crystal + Biolum + Waxiness',
    check: (d) => d.crystalFormation > 0.7 && d.bioluminescence > 0.4 && d.leafWaxiness > 0.6,
    reward: '+60 포인트',
    difficulty: 'hard',
  },
  {
    id: 'slimefall',
    title: '점액 폭포',
    description: '점액 0.75 + 다육 0.6 + 투명도 낮음',
    hint: 'slimeProduction, leafFleshy, leafOpacity',
    check: (d) => d.slimeProduction > 0.75 && d.leafFleshy > 0.6 && d.leafOpacity < 0.6,
    reward: '+60 포인트',
    difficulty: 'hard',
  },
];

export function getChallengeProgress(dna: DNA): { completed: Challenge[]; remaining: Challenge[] } {
  const completed = CHALLENGES.filter((c) => c.check(dna));
  const remaining = CHALLENGES.filter((c) => !c.check(dna));
  return { completed, remaining };
}
