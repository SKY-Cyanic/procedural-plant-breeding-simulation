import { useMemo } from 'react';
import { Lock, Unlock, CheckCircle, Plus, Microscope, HelpCircle } from 'lucide-react';
import { DNA } from '../types';
import PlantCanvas from './PlantCanvas';
import { createRandomDNA } from '../dna';

export interface CodexPreset {
  id: string;
  name: string;
  description: string;
  condition: string;
  hint: string;
  check: (dna: DNA) => boolean;
  getPresetDna: () => DNA;
}

// Fixed list of rare plant definitions in Mutagen Codex
export const CODEX_PRESETS: CodexPreset[] = [
  {
    id: 'abyssal_neon',
    name: '심해 네온화 (Abyssal Neon)',
    description: '빛 한 점 없는 어두운 심연에서 진화하여 스스로 강렬하게 빛을 내뿜는 소형 발광 식물입니다.',
    condition: '생체 발광 > 0.8 이고 줄기 높이 < 0.4',
    hint: 'Bioluminescence(생체 발광)를 극대화하고 Stem Height(줄기 높이)를 아주 작게 제한하십시오.',
    check: (dna) => dna.bioluminescence > 0.8 && dna.stemHeight < 0.4,
    getPresetDna: () => ({
      ...createRandomDNA(1),
      bioluminescence: 0.95,
      stemHeight: 0.25,
      flowerPresence: 0.8,
      flowerColorR: 0.1,
      flowerColorG: 0.9,
      flowerColorB: 0.9,
    })
  },
  {
    id: 'spined_ironwood',
    name: '독가시 철갑초 (Spined Ironwood)',
    description: '강도가 단단한 철과 같으며 껍질에 맹독이 서린 날카로운 가시가 빽빽이 들어찬 가시목입니다.',
    condition: '가시 밀도 > 0.8 이고 하위 가지 두께 비율 > 0.7',
    hint: 'Stem Spine Density(가시 밀도)와 Branch Thickness Ratio(가지 두께 비율)를 매우 높여 굵고 뾰족하게 만드십시오.',
    check: (dna) => dna.stemSpineDensity > 0.8 && dna.branchThicknessRatio > 0.7,
    getPresetDna: () => ({
      ...createRandomDNA(2),
      stemSpineDensity: 0.9,
      stemSpineLength: 0.8,
      branchThicknessRatio: 0.85,
      stemBaseWidth: 0.7,
    })
  },
  {
    id: 'neural_synapse',
    name: '신경망 뇌세포 (Neural Synapse)',
    description: '식물체 표면에 뇌의 주름을 닮은 주름과 눈처럼 생긴 기묘한 감각기가 돋아나 주변을 지각하는 괴종입니다.',
    condition: '뇌수 주름 > 0.8 이고 안구 모양 형성 > 0.5',
    hint: 'Brain-like(뇌수 주름) 특성과 Eye Formation(안구 형성) 유전자를 모두 끌어올리십시오.',
    check: (dna) => dna.brainLike > 0.8 && dna.eyeFormation > 0.5,
    getPresetDna: () => ({
      ...createRandomDNA(3),
      brainLike: 0.9,
      eyeFormation: 0.8,
      asymmetry: 0.7,
      mutationRate: 0.6,
    })
  },
  {
    id: 'fractal_skytree',
    name: '천공의 프랙탈 (Fractal Skytree)',
    description: '하늘을 찌를 듯이 곧게 뻗어 자라며 잎맥과 가지 배열이 완전무결한 프랙탈을 그리는 무한의 거목입니다.',
    condition: '프랙탈 잎 분할 깊이 > 0.75 이고 줄기 높이 > 0.7',
    hint: 'Leaf Fractal Depth(프랙탈 잎 깊이)를 0.75 이상으로 조절하고 Stem Height(줄기 높이)를 우뚝 솟게 키우십시오.',
    check: (dna) => dna.leafFractalDepth > 0.75 && dna.stemHeight > 0.7,
    getPresetDna: () => ({
      ...createRandomDNA(4),
      leafFractalDepth: 0.85,
      stemHeight: 0.85,
      branchCount: 0.8,
      branchDepth: 0.8,
    })
  },
  {
    id: 'helios_flower',
    name: '태양의 정수 (Helios Bloom)',
    description: '주변의 태양빛을 고도로 빨아들여 찬란한 주황-황금빛으로 만개하는 거대한 꽃잎을 지닌 풍성한 꽃입니다.',
    condition: '꽃 존재 여부 > 0.8, 꽃 크기 > 0.8 이고 엽록소 밀도 > 0.7',
    hint: 'Flower Presence(꽃 유무), Flower Size(꽃 크기), Leaf Chlorophyll(엽록소 밀도) 삼박자를 모두 극단적으로 높이십시오.',
    check: (dna) => dna.flowerPresence > 0.8 && dna.flowerSize > 0.8 && dna.leafChlorophyll > 0.7,
    getPresetDna: () => ({
      ...createRandomDNA(5),
      flowerPresence: 0.95,
      flowerSize: 0.9,
      leafChlorophyll: 0.85,
      flowerColorR: 1.0,
      flowerColorG: 0.75,
      flowerColorB: 0.0,
    })
  },
  {
    id: 'parasitic_gnarwood',
    name: '기생 종양괴목 (Parasitic Gnarwood)',
    description: '다른 식물의 생명력을 좀먹기 위해 종양 형태의 비정상적 비대를 껍질에 두르고 자라나는 기형 식물입니다.',
    condition: '기생적 성향 > 0.7 이고 종양성 성장 > 0.7',
    hint: 'Deformity 유전자군 중 Parasitic Tendency(기생 성향)와 Tumor Growth(종양 성장)를 동시에 결합하십시오.',
    check: (dna) => dna.parasiticTendency > 0.7 && dna.tumorGrowth > 0.7,
    getPresetDna: () => ({
      ...createRandomDNA(6),
      parasiticTendency: 0.85,
      tumorGrowth: 0.8,
      hypertrophy: 0.6,
      asymmetry: 0.5,
    })
  },
  {
    id: 'slime_mouthweed',
    name: '점액질 아가미초 (Slime Mouthweed)',
    description: '마치 무언가를 삼킬 듯 쩍 벌린 입 모양 사이로 점도가 매우 높은 기괴한 점액을 흘려보내는 생물체입니다.',
    condition: '점액 생성 > 0.75 이고 입 모양 형성 > 0.6',
    hint: 'Slime Production(점액 생성) 유전자와 Mouth Formation(입 모양 형성)을 조합하여 개화시키십시오.',
    check: (dna) => dna.slimeProduction > 0.75 && dna.mouthFormation > 0.6,
    getPresetDna: () => ({
      ...createRandomDNA(7),
      slimeProduction: 0.9,
      mouthFormation: 0.85,
      leafColorR: 0.2,
      leafColorG: 0.8,
      leafColorB: 0.2,
    })
  },
  {
    id: 'variegation_willow',
    name: '백화 수양버들 (Variegated Willow)',
    description: '잎마다 아름다운 우유빛 흰색 무늬가 마블링되어 있으며, 가지들이 힘없이 아래로 아름답게 흘러내리는 덩굴 버들입니다.',
    condition: '반점/줄무늬 > 0.8 이고 가지 처짐 정도 > 0.7',
    hint: 'Variegation(반점 무늬) 수치를 대폭 키우고 Branch Droop(가지 처짐)을 활용해 흘러내리도록 만드십시오.',
    check: (dna) => dna.variegation > 0.8 && dna.branchDroop > 0.7,
    getPresetDna: () => ({
      ...createRandomDNA(8),
      variegation: 0.9,
      branchDroop: 0.85,
      branchCount: 0.7,
      leafColorR: 0.95,
      leafColorG: 0.95,
      leafColorB: 0.95,
    })
  },
  {
    id: 'crystalline_bloom',
    name: '결정화 석화화 (Crystalline Bloom)',
    description: '광물과 식물의 경계에 서 있는 종으로, 잎과 꽃받침이 딱딱한 수정 결정으로 석화되어 빛을 반사합니다.',
    condition: '결정 형성 > 0.8 이고 꽃 존재 여부 > 0.6',
    hint: 'Crystal Formation(결정 형성) 수치를 최대로 높이고 Flower Presence(꽃 존재)를 활성화하십시오.',
    check: (dna) => dna.crystalFormation > 0.8 && dna.flowerPresence > 0.6,
    getPresetDna: () => ({
      ...createRandomDNA(9),
      crystalFormation: 0.9,
      flowerPresence: 0.8,
      flowerColorR: 0.9,
      flowerColorG: 0.9,
      flowerColorB: 1.0,
      bioluminescence: 0.4,
    })
  },
  {
    id: 'infernal_teeth',
    name: '지옥의 아가미꽃 (Infernal Teeth)',
    description: '새빨간 피빛 꽃잎 테두리에 날카로운 침상 구조의 이빨이 돋아나 곤충이나 이물질을 갈가리 씹어 먹는 포식 꽃입니다.',
    condition: '꽃잎 이빨 > 0.8, 꽃 R > 0.8 이고 꽃 G < 0.2',
    hint: 'Flower Teeth(꽃잎 이빨)를 극대화하고 꽃의 붉은 계열 R(Red)을 최고치, G(Green)를 바닥으로 고정하십시오.',
    check: (dna) => dna.flowerTeeth > 0.8 && dna.flowerColorR > 0.8 && dna.flowerColorG < 0.2,
    getPresetDna: () => ({
      ...createRandomDNA(10),
      flowerPresence: 1.0,
      flowerTeeth: 0.9,
      flowerTeethSize: 0.7,
      flowerColorR: 1.0,
      flowerColorG: 0.05,
      flowerColorB: 0.1,
    })
  }
];

interface CodexViewProps {
  unlockedIds: string[];
  onClone: (presetDna: DNA, name: string) => void;
}

export default function CodexView({ unlockedIds, onClone }: CodexViewProps) {
  const stats = useMemo(() => {
    const total = CODEX_PRESETS.length;
    const unlocked = unlockedIds.length;
    const percent = total > 0 ? Math.round((unlocked / total) * 100) : 0;
    return { total, unlocked, percent };
  }, [unlockedIds]);

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-8">
      {/* 대시보드 요약 */}
      <div className="bg-black text-white p-6 border border-[#5e5e5e] mb-8" style={{ borderRadius: '2px' }}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Microscope className="w-5 h-5 text-[#76b900]" />
              <h2 className="text-xl font-bold font-mono tracking-tight uppercase">Mutagen Bio-Codex</h2>
            </div>
            <p className="text-xs text-white/60 leading-relaxed max-w-2xl">
              실험실에서 유도 가능한 가장 가혹하고 희귀한 10가지 특이 변이 형질 목록입니다. 
              교배 및 자연선택, 유전자 편집을 거쳐 아래 조건에 정합하는 개체를 탄생시키면 도감이 해금됩니다. 
              해금된 희귀종은 복제 기술을 이용하여 즉시 보관실로 호출할 수 있습니다.
            </p>
          </div>
          
          <div className="w-full md:w-auto bg-neutral-900 border border-neutral-800 p-4 min-w-[200px]" style={{ borderRadius: '2px' }}>
            <div className="flex justify-between items-center text-xs font-mono mb-2">
              <span className="text-white/60">해금 진척도</span>
              <span className="text-[#76b900] font-bold">{stats.unlocked} / {stats.total} ({stats.percent}%)</span>
            </div>
            <div className="w-full bg-neutral-950 h-2 border border-neutral-800 overflow-hidden" style={{ borderRadius: '1px' }}>
              <div 
                className="bg-[#76b900] h-full transition-all duration-500"
                style={{ width: `${stats.percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 도감 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CODEX_PRESETS.map((preset) => {
          const isUnlocked = unlockedIds.includes(preset.id);
          const mockPlant = isUnlocked ? {
            id: `codex_${preset.id}`,
            name: preset.name,
            generation: 0,
            dna: preset.getPresetDna(),
            parentIds: [null, null] as [string | null, string | null],
            createdAt: Date.now()
          } : null;

          return (
            <div 
              key={preset.id}
              className={`bg-white border flex flex-col justify-between transition-all ${
                isUnlocked 
                  ? 'border-neutral-200 hover:shadow-lg' 
                  : 'border-neutral-200/60 bg-neutral-50/50 opacity-90'
              }`}
              style={{ borderRadius: '2px' }}
            >
              {/* 상단 썸네일 & 해금 여부 */}
              <div className="p-4 flex gap-4 border-b border-neutral-100">
                {/* 캔버스 프리뷰 */}
                <div className="w-24 h-30 bg-[#0a0a0f] flex-shrink-0 flex items-center justify-center border border-neutral-200 relative overflow-hidden">
                  {isUnlocked && mockPlant ? (
                    <PlantCanvas 
                      plant={mockPlant} 
                      width={96} 
                      height={120} 
                      animate={false} 
                      thumbnail={true} 
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 text-neutral-400">
                      <Lock className="w-6 h-6 text-neutral-400" />
                      <span className="text-[9px] uppercase font-bold tracking-wider font-mono">Locked</span>
                    </div>
                  )}
                </div>

                {/* 제목 및 설명 */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      {isUnlocked ? (
                        <Unlock className="w-3.5 h-3.5 text-[#76b900] flex-shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                      )}
                      <h3 className="text-xs font-bold truncate">
                        {isUnlocked ? preset.name : '미확인 변종 ???'}
                      </h3>
                    </div>
                    
                    <p className="text-[10px] text-neutral-400 leading-normal line-clamp-3">
                      {isUnlocked ? preset.description : '가혹한 자연 환경이나 정밀한 유전자 가공 실험을 성공시켜 이 희귀종의 실체를 발견해 내십시오.'}
                    </p>
                  </div>

                  <div className="text-[9px] font-mono mt-2 text-neutral-500 uppercase tracking-wider">
                    TARGET ID: <span className="font-bold">{preset.id}</span>
                  </div>
                </div>
              </div>

              {/* 하단 세부 정보 & 액션 */}
              <div className="p-4 bg-neutral-50/50 flex flex-col justify-between flex-grow">
                {/* 조건 설명 */}
                <div className="space-y-1.5 mb-4">
                  <div className="text-[9px] font-mono text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle className={`w-3 h-3 ${isUnlocked ? 'text-[#76b900]' : 'text-neutral-400'}`} />
                    해금 조건 (CONDITION)
                  </div>
                  <div className="text-[10px] font-bold text-neutral-700 bg-white border border-neutral-100 p-2 leading-relaxed" style={{ borderRadius: '2px' }}>
                    {preset.condition}
                  </div>
                  
                  {!isUnlocked && (
                    <div className="text-[9px] text-neutral-500 leading-normal pt-1.5 flex gap-1 items-start">
                      <HelpCircle className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0 mt-0.5" />
                      <span><strong>해금 가이드:</strong> {preset.hint}</span>
                    </div>
                  )}
                </div>

                {/* 버튼 */}
                {isUnlocked ? (
                  <button
                    onClick={() => onClone(preset.getPresetDna(), preset.name)}
                    className="w-full py-2 bg-[#76b900] hover:bg-[#629b00] text-black text-[10px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                    style={{ borderRadius: '2px' }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    클론 종자 소환 (Clone)
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full py-2 bg-neutral-200 text-neutral-400 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-not-allowed"
                    style={{ borderRadius: '2px' }}
                  >
                    <Lock className="w-3 h-3" />
                    미해금 (Locked)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
