import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Sun, Droplet, Zap, Skull, Wind, ShieldAlert, 
  Sparkles, RefreshCw, Play, BarChart2, Atom, Lock, Unlock, FlaskConical 
} from 'lucide-react';
import { Plant, EnvironmentalFactors } from '../types';
import PlantCanvas from './PlantCanvas';
import { useToast } from './Toast';
import { breedPlants, checkSynergies } from '../genetics';
import { DNA_KEYS } from '../dna';

interface EnvironmentalPanelProps {
  plants: Plant[];
  onUpdatePlants: (updated: Plant[]) => void;
  envFactors: EnvironmentalFactors;
  onUpdateEnvFactors: (factors: EnvironmentalFactors) => void;
  windSpeed: number;
  onUpdateWindSpeed: (speed: number) => void;
}

export default function EnvironmentalPanel({
  plants,
  onUpdatePlants,
  envFactors,
  onUpdateEnvFactors,
  windSpeed,
  onUpdateWindSpeed,
}: EnvironmentalPanelProps) {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'monitor' | 'evolve' | 'accelerator'>('monitor');
  const [evolvePlantId, setEvolvePlantId] = useState<string>('');
  const [generationCount, setGenerationCount] = useState<number>(20);
  const [runningEvolution, setRunningEvolution] = useState<boolean>(false);
  const [evolutionHistory, setEvolutionHistory] = useState<{
    gen: number;
    avgStress: number;
    avgRootDepth: number;
    avgChlorophyll: number;
    avgWaxiness: number;
  }[]>([]);
  const [finalEvolvedPlant, setFinalEvolvedPlant] = useState<Plant | null>(null);

  // 돌연변이 가속기 상태
  const [acceleratorPlantId, setAcceleratorPlantId] = useState<string>('');
  const [exposureType, setExposureType] = useState<'xray' | 'cosmic' | 'ion' | 'chemical'>('xray');
  const [exposing, setExposing] = useState<boolean>(false);
  const [exposureSuccess, setExposureSuccess] = useState<boolean | null>(null);
  const [exposureDetails, setExposureDetails] = useState<string>('');

  const selectedAccPlant = useMemo(() => {
    return plants.find(p => p.id === acceleratorPlantId) || null;
  }, [plants, acceleratorPlantId]);

  const runEvolutionSimulation = () => {
    const parent = plants.find(p => p.id === evolvePlantId);
    if (!parent) return;

    setRunningEvolution(true);
    setEvolutionHistory([]);
    setFinalEvolvedPlant(null);

    let population: Plant[] = Array.from({ length: 10 }).map((_, i) => {
      if (i === 0) return parent;
      const bRes = breedPlants(parent, parent);
      return bRes.offspring;
    });

    let currentGen = 0;
    const historyData: typeof evolutionHistory = [];

    const simulateStep = () => {
      if (currentGen >= generationCount) {
        const sortedPop = [...population].map(p => ({
          plant: p,
          stress: calculatePlantStress(p)
        })).sort((a, b) => a.stress - b.stress);

        const bestSurvivor = sortedPop[0].plant;
        bestSurvivor.name = `${parent.name.split(' [')[0]} [🧬진화체-Gen${generationCount}]`;
        bestSurvivor.growthProgress = 1.0;
        bestSurvivor.generation = parent.generation + generationCount;
        bestSurvivor.synergies = checkSynergies(bestSurvivor.dna);
        
        setFinalEvolvedPlant(bestSurvivor);
        setRunningEvolution(false);
        toast.show('success', '진화 완료', `인공 선택을 통해 환경에 적응된 최종 세대 개체가 탄생했습니다.`);
        return;
      }

      const sortedWithStress = population.map(p => ({
        plant: p,
        stress: calculatePlantStress(p)
      })).sort((a, b) => a.stress - b.stress);

      const avgStress = sortedWithStress.reduce((sum, item) => sum + item.stress, 0) / population.length;
      const avgRootDepth = population.reduce((sum, p) => sum + p.dna.rootDepth, 0) / population.length;
      const avgChlorophyll = population.reduce((sum, p) => sum + p.dna.leafChlorophyll, 0) / population.length;
      const avgWaxiness = population.reduce((sum, p) => sum + p.dna.leafWaxiness, 0) / population.length;

      historyData.push({
        gen: currentGen,
        avgStress,
        avgRootDepth,
        avgChlorophyll,
        avgWaxiness
      });

      setEvolutionHistory([...historyData]);

      // Selection: Kill bottom 70%, keep top 3
      const survivors = sortedWithStress.slice(0, 3).map(x => x.plant);

      // Reproduction: repopulate to 10 using survivors
      const nextPop: Plant[] = [];
      // keep the single absolute best parent unchanged
      nextPop.push(survivors[0]);

      while (nextPop.length < 10) {
        const p1 = survivors[Math.floor(Math.random() * survivors.length)];
        const p2 = survivors[Math.floor(Math.random() * survivors.length)];
        const bRes = breedPlants(p1, p2);
        nextPop.push(bRes.offspring);
      }

      population = nextPop;
      currentGen++;
      setTimeout(simulateStep, 80);
    };

    simulateStep();
  };

  const saveEvolvedPlant = () => {
    if (finalEvolvedPlant) {
      onUpdatePlants([...plants, finalEvolvedPlant]);
      toast.show('success', '진화체 저장', `${finalEvolvedPlant.name}가 보관함에 주입되었습니다.`);
      setFinalEvolvedPlant(null);
    }
  };

  // 돌연변이 가속 조사 실행
  const handleRunExposure = () => {
    const target = plants.find(p => p.id === acceleratorPlantId);
    if (!target || target.isDead) return;

    setExposing(true);
    setExposureSuccess(null);
    setExposureDetails('');

    setTimeout(() => {
      // 생존 확률 계산
      let survivalChance = 0.80; // 고출력 X선
      if (exposureType === 'cosmic') survivalChance = 0.70;
      else if (exposureType === 'ion') survivalChance = 0.55;
      else if (exposureType === 'chemical') survivalChance = 0.85;

      const survived = Math.random() < survivalChance;

      onUpdatePlants(
        plants.map(p => {
          if (p.id === target.id) {
            if (!survived) {
              setExposureSuccess(false);
              setExposureDetails('과량 방사선 피폭으로 유전 결합이 붕괴되어 식물이 고사했습니다.');
              toast.show('error', '가속 조사 실패', `${p.name}이(가) 피폭으로 인해 고사했습니다.`);
              return { ...p, isDead: true, stressLevel: 1.0 };
            }

            // DNA 복제 후 변형
            const newDna = { ...p.dna };
            const mutatedKeys: string[] = [];

            let numGenesToMutate = 6;
            let mutationStep = 0.15;

            if (exposureType === 'xray') {
              numGenesToMutate = Math.floor(Math.random() * 8) + 4; // 4~12개
              mutationStep = 0.20;
              newDna.mutationRate = Math.min(1.0, newDna.mutationRate + 0.15);
            } else if (exposureType === 'cosmic') {
              numGenesToMutate = Math.floor(Math.random() * 15) + 8; // 8~23개
              mutationStep = 0.35;
              newDna.mutationRate = Math.min(1.0, newDna.mutationRate + 0.30);
            } else if (exposureType === 'ion') {
              numGenesToMutate = Math.floor(Math.random() * 25) + 15; // 15~40개
              mutationStep = 0.50;
              newDna.mutationRate = Math.min(1.0, newDna.mutationRate + 0.45);
              // 이온 충격은 발광/야광 수치 증가 유도
              newDna.bioluminescence = Math.min(1.0, newDna.bioluminescence + 0.35);
            } else if (exposureType === 'chemical') {
              numGenesToMutate = Math.floor(Math.random() * 10) + 5;
              mutationStep = 0.25;
              // 화학원 침지는 종양, 기형, 점액 형질 자극
              newDna.tumorGrowth = Math.min(1.0, newDna.tumorGrowth + 0.35);
              newDna.fasciation = Math.min(1.0, newDna.fasciation + 0.30);
              newDna.slimeProduction = Math.min(1.0, newDna.slimeProduction + 0.35);
            }

            // 고정된(Locked) 유전자 키는 우회하여 보호
            const locks = p.lockedGenes || [];
            for (let i = 0; i < numGenesToMutate; i++) {
              const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
              if (locks.includes(key)) continue;

              const currentVal = newDna[key];
              const delta = (Math.random() - 0.5) * 2 * mutationStep;
              newDna[key] = Math.max(0, Math.min(1, currentVal + delta));
              mutatedKeys.push(key);
            }

            const updatedPlant: Plant = {
              ...p,
              name: `${p.name} [가속변종]`,
              dna: newDna,
              synergies: checkSynergies(newDna),
              stressLevel: Math.min(1.0, (p.stressLevel || 0) + 0.2)
            };

            setExposureSuccess(true);
            setExposureDetails(`유전자 가속 조사가 완수되었습니다! 총 ${mutatedKeys.length}개의 유전자 마디가 재결합되었으며 기본 변이율이 추가 상승했습니다. (고정된 ${locks.length}개 유전자 보호 완료)`);
            toast.show('success', '가속 조사 성공', `${p.name}이(가) 가속 변종 형질을 획득했습니다.`);
            return updatedPlant;
          }
          return p;
        })
      );

      setExposing(false);
    }, 2000);
  };

  const handleFactorChange = (key: keyof EnvironmentalFactors, value: number) => {
    onUpdateEnvFactors({
      ...envFactors,
      [key]: value,
    });
  };

  // Calculate stress score for a single plant
  const calculatePlantStress = useMemo(() => {
    return (plant: Plant) => {
      if (plant.isDead) return 1.0;
      
      const dna = plant.dna;
      
      // 1. Dry stress: high if moisture is low and root/flesh is low
      const dryStress = Math.max(0, 1.0 - envFactors.moisture) * Math.max(0, 1.0 - (dna.rootDepth * 0.6 + dna.leafFleshy * 0.4));
      
      // 2. Light stress: high if light is too low or too high for plant properties
      const shadeLoving = dna.leafOpacity * 0.5 + (1.0 - dna.leafChlorophyll) * 0.5;
      const lightStress = envFactors.light > 0.6 
        ? (envFactors.light - 0.6) * shadeLoving 
        : (0.4 - envFactors.light) * (1.0 - shadeLoving);
      
      // 3. Radiation stress: damages plants unless they have thick waxiness or hypertrophy
      const radDefense = dna.leafWaxiness * 0.7 + dna.hypertrophy * 0.3;
      const radStress = envFactors.radiation * Math.max(0, 1.0 - radDefense);
      
      // 4. Toxicity stress: damages plants unless they have high circadian/dormancy
      const toxDefense = dna.circadianRhythm * 0.5 + dna.dormancy * 0.5;
      const toxStress = envFactors.toxicity * Math.max(0, 1.0 - toxDefense);
      
      // Calculate overall stress index (0 to 1)
      const rawStress = (dryStress * 1.5 + lightStress * 1.0 + radStress * 2.0 + toxStress * 1.8) / 4.0;
      return Math.max(0, Math.min(1.0, rawStress));
    };
  }, [envFactors]);

  // Apply natural selection (kills plants with > 0.75 stress)
  const handleApplySelection = () => {
    const nextPlants = plants.map(p => {
      if (p.isDead) return p;
      const stress = calculatePlantStress(p);
      if (stress > 0.75 && Math.random() < 0.85) {
        return {
          ...p,
          isDead: true,
          stressLevel: 1.0,
        };
      }
      return {
        ...p,
        stressLevel: stress,
      };
    });
    
    const deadCount = nextPlants.filter((p, i) => p.isDead && !plants[i].isDead).length;
    onUpdatePlants(nextPlants);
    
    if (deadCount > 0) {
      toast.show('warning', '자연 도태 완료', `챔버 환경 압박을 견디지 못한 ${deadCount}개 개체가 고사했습니다.`);
    } else {
      toast.show('success', '자연 선택 적용', '모든 챔버 개체가 환경 스트레스를 극복해냈습니다.');
    }
  };

  const handleReviveAll = () => {
    const nextPlants = plants.map(p => {
      if (p.isDead) {
        return {
          ...p,
          isDead: false,
          stressLevel: 0.1,
          growthProgress: 0.8 // revive with 80% growth
        };
      }
      return p;
    });
    onUpdatePlants(nextPlants);
    toast.show('success', '활력 충전 완료', '챔버 내 모든 식물이 활력을 되찾고 부활했습니다.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* 챔버 물리 환경 패널 */}
      <div className="lg:col-span-5 nv-card p-6 space-y-6 flex flex-col justify-between">
        <div className="nv-corner-square" />
        
        <div className="space-y-4">
          <div className="border-b border-neutral-800 pb-4">
            <div className="nv-eyebrow mb-1">CHAMBER ENVIRONMENT</div>
            <h3 className="text-xl font-bold">인공 기후 통제실</h3>
            <p className="text-xs text-neutral-500 mt-1">챔버 내 환경을 직접 제어하여 실시간 날씨 및 도태 환경을 설정합니다.</p>
          </div>

          {/* 광량 슬라이더 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300 font-bold">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                광량 (Chamber Lumens)
              </span>
              <span className="font-mono text-[#76b900]">{Math.round(envFactors.light * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05"
              value={envFactors.light}
              onChange={(e) => handleFactorChange('light', parseFloat(e.target.value))}
              className="w-full nv-slider"
            />
          </div>

          {/* 수분율 슬라이더 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300 font-bold">
                <Droplet className="w-3.5 h-3.5 text-blue-500" />
                수분율 (Relative Humidity)
              </span>
              <span className="font-mono text-[#76b900]">{Math.round(envFactors.moisture * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05"
              value={envFactors.moisture}
              onChange={(e) => handleFactorChange('moisture', parseFloat(e.target.value))}
              className="w-full nv-slider"
            />
          </div>

          {/* 대기 방사능 슬라이더 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300 font-bold">
                <Zap className="w-3.5 h-3.5 text-purple-500" />
                대기 방사능 (Beta Radiation)
              </span>
              <span className="font-mono text-[#76b900]">{Math.round(envFactors.radiation * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05"
              value={envFactors.radiation}
              onChange={(e) => handleFactorChange('radiation', parseFloat(e.target.value))}
              className="w-full nv-slider"
            />
          </div>

          {/* 환경 독성 슬라이더 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300 font-bold">
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
                환경 독성 (Bio-Toxicity)
              </span>
              <span className="font-mono text-[#76b900]">{Math.round(envFactors.toxicity * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.05"
              value={envFactors.toxicity}
              onChange={(e) => handleFactorChange('toxicity', parseFloat(e.target.value))}
              className="w-full nv-slider"
            />
          </div>

          {/* 대기 유속 슬라이더 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1.5 text-neutral-300 font-bold">
                <Wind className="w-3.5 h-3.5 text-cyan-400" />
                대기 유속 (Wind Turbulence)
              </span>
              <span className="font-mono text-[#76b900]">{Math.round(windSpeed * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0.05" 
              max="0.8" 
              step="0.05"
              value={windSpeed}
              onChange={(e) => onUpdateWindSpeed(parseFloat(e.target.value))}
              className="w-full nv-slider"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-4 border-t border-neutral-800">
          <button
            onClick={handleApplySelection}
            className="flex-1 p-3 bg-red-950/20 border border-red-900/60 hover:bg-red-950/40 text-red-400 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            style={{ borderRadius: '2px' }}
          >
            <Skull className="w-4 h-4" />
            자연선택 적용
          </button>
          
          <button
            onClick={handleReviveAll}
            className="p-3 bg-neutral-900 border border-[#5e5e5e] hover:bg-neutral-800 text-white transition-colors"
            style={{ borderRadius: '2px' }}
            title="모든 고사 식물 활력 복원"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 식물 스트레스 모니터링 현황 및 진화 실험실 */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="flex gap-2 border-b border-neutral-800 pb-3 mb-6">
          <button
            onClick={() => setActiveTab('monitor')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all ${
              activeTab === 'monitor' 
                ? 'bg-[#76b900] text-black border border-[#76b900]' 
                : 'bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-850'
            }`}
            style={{ borderRadius: '2px' }}
          >
            실시간 스트레스 모니터 (Monitor)
          </button>
          <button
            onClick={() => setActiveTab('evolve')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all ${
              activeTab === 'evolve' 
                ? 'bg-[#76b900] text-black border border-[#76b900]' 
                : 'bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-850'
            }`}
            style={{ borderRadius: '2px' }}
          >
            다세대 고속 진화 시뮬레이터 (Evolve Lab)
          </button>
          <button
            onClick={() => setActiveTab('accelerator')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all ${
              activeTab === 'accelerator' 
                ? 'bg-[#76b900] text-black border border-[#76b900]' 
                : 'bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-850'
            }`}
            style={{ borderRadius: '2px' }}
          >
            돌연변이 가속기 (Accelerator)
          </button>
        </div>

        {activeTab === 'monitor' && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold tracking-tight">챔버 수용 생물군 ({plants.length})</h3>
                <p className="text-xs text-neutral-500">현재 환경 매개변수에 노출되었을 때의 개별 스트레스 계수입니다.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 overflow-y-auto max-h-[460px] pr-2">
              {plants.map(p => {
                const stress = calculatePlantStress(p);
                let stressColor = 'text-[#76b900]';
                if (stress > 0.7) stressColor = 'text-red-500';
                else if (stress > 0.4) stressColor = 'text-amber-500';
                
                return (
                  <div key={p.id} className="bg-neutral-950 border border-neutral-900 p-3 flex flex-col justify-between items-center text-center space-y-2 relative" style={{ borderRadius: '2px' }}>
                    <div className="absolute top-1 right-1">
                      <span className={`w-2 h-2 rounded-full inline-block ${p.isDead ? 'bg-red-800' : 'bg-green-500'}`} />
                    </div>
                    
                    <div className="w-20 h-24 overflow-hidden bg-black/40 flex items-center justify-center border border-neutral-900">
                      <PlantCanvas plant={p} width={80} height={96} animate={!p.isDead} thumbnail={true} envFactors={envFactors} />
                    </div>

                    <div className="w-full">
                      <div className="text-[10px] font-bold truncate text-white/90">{p.name}</div>
                      <div className="text-[8px] font-mono text-neutral-500 uppercase mt-0.5">Generation {p.generation}</div>
                    </div>

                    <div className="w-full pt-1.5 border-t border-neutral-900 flex justify-between items-center text-[9px] font-mono">
                      <span className="text-neutral-500">STRESS</span>
                      <span className={`font-bold ${stressColor}`}>
                        {p.isDead ? 'DEAD' : `${Math.round(stress * 100)}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'evolve' && (
          <div className="nv-card p-6 space-y-6">
            <div className="nv-corner-square" />
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-[#76b900]" />
              <div>
                <h3 className="text-lg font-bold">인공 선택 고속 적응 시뮬레이터</h3>
                <p className="text-xs text-neutral-400">환경 도태 압박 하에 10~100세대의 다세대 진화 과정을 극단적으로 압축하여 시뮬레이션합니다.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">진화 모체 식물 선택 (Parent Seed)</label>
                  <select
                    value={evolvePlantId}
                    onChange={(e) => setEvolvePlantId(e.target.value)}
                    className="nv-input w-full"
                    disabled={runningEvolution}
                  >
                    <option value="">— 식물 선택 —</option>
                    {plants.filter(p => !p.isDead).map(p => (
                      <option key={p.id} value={p.id}>{p.name} (G{p.generation})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">시뮬레이션 압축 세대수</label>
                  <div className="flex gap-2">
                    {[10, 20, 50, 100].map(n => (
                      <button
                        key={n}
                        onClick={() => setGenerationCount(n)}
                        className={`flex-1 py-2 text-xs font-mono font-bold border rounded-[2px] transition-colors ${
                          generationCount === n 
                            ? 'bg-[#76b900] text-black border-[#76b900]' 
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                        }`}
                        disabled={runningEvolution}
                      >
                        {n}G
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={runEvolutionSimulation}
                  disabled={runningEvolution || !evolvePlantId}
                  className="nv-btn nv-btn-accent w-full flex items-center justify-center gap-2 py-3"
                >
                  <Play className="w-3.5 h-3.5" />
                  {runningEvolution ? '환경 도태 시뮬레이션 중...' : '고속 진화 및 적응 시작'}
                </button>
              </div>

              <div className="flex flex-col items-center justify-center bg-black/40 p-4 border border-neutral-900 rounded-sm min-h-[220px]">
                {finalEvolvedPlant ? (
                  <div className="text-center w-full">
                    <div className="text-xs text-[#76b900] font-bold font-mono mb-2">[최종 진화 완료체]</div>
                    <div className="w-32 h-40 bg-[#0a0a0f] border border-neutral-800 mx-auto flex items-center justify-center overflow-hidden">
                      <PlantCanvas plant={finalEvolvedPlant} width={128} height={160} animate={true} thumbnail={true} envFactors={envFactors} />
                    </div>
                    <div className="text-[11px] font-bold mt-2 truncate">{finalEvolvedPlant.name}</div>
                    {finalEvolvedPlant.synergies && finalEvolvedPlant.synergies.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1 justify-center">
                        {finalEvolvedPlant.synergies.map(s => (
                          <span key={s} className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-1 rounded-sm">
                            {s.split(' ')[0]}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    <button
                      onClick={saveEvolvedPlant}
                      className="mt-3 px-4 py-1.5 bg-[#76b900] hover:bg-[#629b00] text-black text-[10px] font-bold uppercase tracking-wider transition-colors"
                      style={{ borderRadius: '2px' }}
                    >
                      실험실 보관함에 주입
                    </button>
                  </div>
                ) : (
                  <div className="text-center text-xs text-white/40 px-6 leading-relaxed">
                    {runningEvolution ? (
                      <div className="space-y-3">
                        <RefreshCw className="w-6 h-6 text-[#76b900] animate-spin mx-auto" />
                        <div>진화적 적응 가동 중... (세대 교체 중)</div>
                      </div>
                    ) : (
                      '모체를 선택하고 진화를 기동하면 여기에 진화된 최종 적응 형태가 출력됩니다.'
                    )}
                  </div>
                )}
              </div>
            </div>

            {evolutionHistory.length > 0 && (
              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="flex items-center gap-1.5 mb-3 text-xs font-mono font-bold text-white/80">
                  <BarChart2 className="w-4 h-4 text-[#76b900]" />
                  세대 적응 지수 및 주요 유전자 진화 궤적 (Real-time Lineage Trajectory)
                </div>

                <div className="bg-black/80 p-4 border border-neutral-900 rounded-sm">
                  <svg width="100%" height="150" viewBox="0 0 500 150" className="overflow-visible">
                    <line x1="40" y1="10" x2="480" y2="10" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <line x1="40" y1="75" x2="480" y2="75" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <line x1="40" y1="140" x2="480" y2="140" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    
                    <text x="12" y="14" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">1.0</text>
                    <text x="12" y="79" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">0.5</text>
                    <text x="12" y="144" fill="rgba(255,255,255,0.3)" fontSize="8" fontFamily="monospace">0.0</text>
                    
                    {(() => {
                      const totalPoints = evolutionHistory.length;
                      if (totalPoints < 2) return null;
                      
                      const getCoordinates = (valSelector: (item: any) => number) => {
                        return evolutionHistory.map((item, idx) => {
                          const x = 40 + (idx / (totalPoints - 1)) * 440;
                          const y = 140 - valSelector(item) * 130;
                          return `${x},${y}`;
                        }).join(' ');
                      };

                      return (
                        <>
                          <polyline
                            fill="none"
                            stroke="#76b900"
                            strokeWidth="2"
                            points={getCoordinates(item => 1 - item.avgStress)}
                          />
                          <polyline
                            fill="none"
                            stroke="#ff9500"
                            strokeWidth="1.5"
                            strokeDasharray="4,2"
                            points={getCoordinates(item => item.avgRootDepth)}
                          />
                          <polyline
                            fill="none"
                            stroke="#4cd964"
                            strokeWidth="1.5"
                            strokeDasharray="1,2"
                            points={getCoordinates(item => item.avgChlorophyll)}
                          />
                        </>
                      );
                    })()}
                  </svg>

                  <div className="flex justify-center gap-6 mt-3 text-[9px] font-mono text-white/50">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 bg-[#76b900] inline-block"></span> 
                      환경 적응 지수 (Adaptation)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 bg-[#ff9500] border-dashed border-t inline-block"></span> 
                      평균 뿌리 깊이 (Root Depth)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 bg-[#4cd964] border-dotted border-t inline-block"></span> 
                      평균 엽록소 (Chlorophyll)
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'accelerator' && (
          <div className="nv-card p-6 space-y-6">
            <div className="nv-corner-square" />
            <div className="flex items-center gap-3">
              <Atom className="w-6 h-6 text-[#76b900]" />
              <div>
                <h3 className="text-lg font-bold">돌연변이 가속 조사기 (Mutation Accelerator)</h3>
                <p className="text-xs text-neutral-400">인위적으로 강한 방사선 및 유해 화학 물질을 투여하여 단시간에 유전적 변이를 극대화합니다.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">실험 대상 식물 선택</label>
                  <select
                    value={acceleratorPlantId}
                    onChange={(e) => setAcceleratorPlantId(e.target.value)}
                    className="nv-input w-full"
                    disabled={exposing}
                  >
                    <option value="">— 식물 선택 —</option>
                    {plants.filter(p => !p.isDead).map(p => (
                      <option key={p.id} value={p.id}>{p.name} (G{p.generation})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">방사선 / 화학원 조사 방식</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'xray', label: '고출력 X선', desc: '변이 소폭 증가, 중간 변이 수, 생존 안정적' },
                      { id: 'cosmic', label: '우주선 샤워', desc: '돌연변이율 증가, 다수의 유전자 변형, 생존율 70%' },
                      { id: 'ion', label: '중입자 충격', desc: '초극단적 발광 등 시너지 유도, 생존율 55%, 극심한 변이' },
                      { id: 'chemical', label: '화학 변이욕', desc: '종양, 기형, 점액 형질 강화, 생존율 85%' },
                    ].map(type => (
                      <button
                        key={type.id}
                        onClick={() => setExposureType(type.id as any)}
                        className={`p-3 text-left border rounded-[2px] transition-all flex flex-col justify-between ${
                          exposureType === type.id 
                            ? 'bg-[#76b900]/10 border-[#76b900] text-white' 
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                        }`}
                        disabled={exposing}
                      >
                        <span className="text-xs font-bold text-white mb-1">{type.label}</span>
                        <span className="text-[10px] leading-tight text-neutral-500">{type.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleRunExposure}
                  disabled={exposing || !acceleratorPlantId}
                  className="nv-btn nv-btn-accent w-full flex items-center justify-center gap-2 py-3"
                >
                  {exposing ? (
                    <>
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full" />
                      입자 조사 중...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      입자 가속 조사 시작
                    </>
                  )}
                </button>
              </div>

              {/* Preview & Results */}
              <div className="flex flex-col items-center justify-center bg-neutral-950 p-6 border border-neutral-800 relative min-h-[280px]" style={{ borderRadius: '2px' }}>
                {exposing && (
                  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20 space-y-4">
                    <div className="w-16 h-16 border-4 border-[#76b900] border-t-transparent rounded-full animate-spin" />
                    <div className="text-[#76b900] font-mono font-bold text-xs uppercase animate-pulse">WARNING: HIGH RADIATION EXPOSURE ACTIVE</div>
                  </div>
                )}

                {selectedAccPlant ? (
                  <div className="text-center space-y-4 w-full">
                    <div className="flex justify-center">
                      <PlantCanvas plant={selectedAccPlant} width={160} height={200} animate={!selectedAccPlant.isDead} />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{selectedAccPlant.name}</div>
                      <div className="text-[10px] font-mono text-neutral-500 uppercase mt-1">
                        돌연변이율: {Math.round(selectedAccPlant.dna.mutationRate * 100)}%
                      </div>
                      {selectedAccPlant.lockedGenes && selectedAccPlant.lockedGenes.length > 0 && (
                        <div className="text-emerald-400 text-[10px] font-bold mt-1">
                          🔒 고정된 유전자: {selectedAccPlant.lockedGenes.join(', ')}
                        </div>
                      )}
                    </div>

                    {exposureSuccess !== null && (
                      <div className={`p-3 text-xs rounded-[2px] leading-relaxed text-left border ${
                        exposureSuccess 
                          ? 'bg-[#76b900]/10 border-[#76b900]/40 text-[#76b900]' 
                          : 'bg-red-950/40 border-red-900/40 text-red-400'
                      }`}>
                        <div className="font-bold mb-1">{exposureSuccess ? '★ 가속 진화 성공' : '💀 피폭 사멸'}</div>
                        <div>{exposureDetails}</div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-neutral-500 text-xs">
                    좌측에서 실험 대상을 선택하세요.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
