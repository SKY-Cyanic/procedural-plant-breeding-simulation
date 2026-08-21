import { useState, useCallback, useMemo, useEffect } from 'react';
import { 
  GitMerge, Shuffle, Dna as DnaIcon, 
  Microscope, FlaskConical, History, Download, 
  ChevronRight, Sparkles,
  GitBranch, Zap, Search, Scissors
} from 'lucide-react';
import { Plant, BreedingResult, DNA, DnaKey, EnvironmentalFactors } from './types';
import { createInitialPlant, breedPlants, calculateDeformityScore, checkSynergies } from './genetics';
import { DNA_KEYS } from './dna';
import PlantCard from './components/PlantCard';
import PlantCanvas from './components/PlantCanvas';
import DnaVisualizer from './components/DnaVisualizer';
import DnaFingerprint from './components/DnaFingerprint';
import EvolutionTree from './components/EvolutionTree';
import GeneEditor from './components/GeneEditor';
import { LibraryView } from './components/LibraryView';
import { AutoBreeder } from './components/AutoBreeder';
import { useFavorites } from './hooks/useFavorites';
import { useToast } from './components/Toast';
import { SEED_PRESETS, SeedPreset } from './seedLibrary';
import Pedigree from './components/Pedigree';
import EnvironmentalPanel from './components/EnvironmentalPanel';
import CodexView, { CODEX_PRESETS } from './components/CodexView';
import CrisprSplicer from './components/CrisprSplicer';

type View = 'breeding' | 'dna' | 'editor' | 'history' | 'library' | 'chamber' | 'codex' | 'crispr';

interface HistoryEntry {
  id: string;
  timestamp: number;
  parent1Name: string;
  parent2Name: string;
  offspring: Plant;
  mutationCount: number;
  deformityScore: number;
}

export default function App() {
  const toast = useToast();
  const favorites = useFavorites();

  const [plants, setPlants] = useState<Plant[]>(() => {
    const p1 = createInitialPlant(0, 12345);
    p1.name = '원형체 α (PROTOTYPE ALPHA)';
    p1.growthProgress = 1.0;
    const p2 = createInitialPlant(0, 67890);
    p2.name = '원형체 β (PROTOTYPE BETA)';
    p2.growthProgress = 1.0;
    return [p1, p2];
  });
  
  const [selectedPlant1, setSelectedPlant1] = useState<Plant | null>(null);
  const [selectedPlant2, setSelectedPlant2] = useState<Plant | null>(null);
  const [lastResult, setLastResult] = useState<BreedingResult | null>(null);
  const [activeView, setActiveView] = useState<View>('breeding');
  const [breedCount, setBreedCount] = useState(0);
  const [maxGeneration, setMaxGeneration] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [inspectedPlant, setInspectedPlant] = useState<Plant | null>(null);
  const [autoBreederOpen, setAutoBreederOpen] = useState(false);

  // States for Artificial Chamber and Bio-Codex
  const [envFactors, setEnvFactors] = useState<EnvironmentalFactors>({
    light: 0.5,
    moisture: 0.5,
    radiation: 0.1,
    toxicity: 0.1
  });
  const [windSpeed, setWindSpeed] = useState<number>(0.25);
  
  const [unlockedCodexIds, setUnlockedCodexIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('mutagen_codex_unlocked');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Save unlocked codex IDs to localStorage
  useEffect(() => {
    localStorage.setItem('mutagen_codex_unlocked', JSON.stringify(unlockedCodexIds));
  }, [unlockedCodexIds]);

  // Real-time progressive growth animation loop
  useEffect(() => {
    const activeGrowing = plants.some(p => p.growthProgress !== undefined && p.growthProgress < 1.0 && !p.isDead);
    if (!activeGrowing) return;

    const interval = setInterval(() => {
      setPlants(prev => 
        prev.map(p => {
          if (p.growthProgress !== undefined && p.growthProgress < 1.0 && !p.isDead) {
            const nextProgress = Math.min(1.0, p.growthProgress + 0.05);
            return { ...p, growthProgress: nextProgress };
          }
          return p;
        })
      );
    }, 50);

    return () => clearInterval(interval);
  }, [plants]);

  // Check and unlock codices when plants array updates
  const checkCodexUnlock = useCallback((plant: Plant) => {
    let unlockedNew = false;
    const newlyUnlocked: string[] = [];

    CODEX_PRESETS.forEach(preset => {
      if (!unlockedCodexIds.includes(preset.id)) {
        if (preset.check(plant.dna)) {
          newlyUnlocked.push(preset.id);
          unlockedNew = true;
        }
      }
    });

    if (unlockedNew) {
      setUnlockedCodexIds(prev => {
        const next = [...prev, ...newlyUnlocked];
        return Array.from(new Set(next));
      });
      newlyUnlocked.forEach(id => {
        const preset = CODEX_PRESETS.find(p => p.id === id);
        toast.show('success', '🧬 도감 변이 해금!', `[${preset?.name}] 조건 충족! 신규 챔버 도감이 기록되었습니다.`);
      });
    }
  }, [unlockedCodexIds, toast]);

  useEffect(() => {
    plants.forEach(plant => {
      if (!plant.isDead) {
        checkCodexUnlock(plant);
      }
    });
  }, [plants, checkCodexUnlock]);

  // Keep inspected plant in sync with plants array
  useEffect(() => {
    if (inspectedPlant) {
      const current = plants.find(p => p.id === inspectedPlant.id);
      if (current && current !== inspectedPlant) {
        setInspectedPlant(current);
      }
    }
  }, [plants, inspectedPlant]);

  const handleSelectPlant = useCallback((plant: Plant) => {
    if (plant.isDead) {
      toast.show('error', '선택 실패', '고사한 식물은 교배실로 소환할 수 없습니다');
      return;
    }
    if (selectedPlant1?.id === plant.id) {
      setSelectedPlant1(null);
    } else if (selectedPlant2?.id === plant.id) {
      setSelectedPlant2(null);
    } else if (!selectedPlant1) {
      setSelectedPlant1(plant);
    } else if (!selectedPlant2) {
      setSelectedPlant2(plant);
    } else {
      setSelectedPlant1(plant);
    }
  }, [selectedPlant1, selectedPlant2, toast]);

  const handleBreed = useCallback(() => {
    if (!selectedPlant1 || !selectedPlant2) return;
    if (selectedPlant1.id === selectedPlant2.id) return;
    if (selectedPlant1.isDead || selectedPlant2.isDead) return;

    const result = breedPlants(selectedPlant1, selectedPlant2);
    
    // Apply environmental radiation factor: extra mutation rate
    if (envFactors.radiation > 0.15) {
      const radiationIntensity = envFactors.radiation;
      const extraMutations = Math.floor(radiationIntensity * 15);
      const mutatedDna = { ...result.offspring.dna };
      
      for (let i = 0; i < extraMutations; i++) {
        const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
        const delta = (Math.random() - 0.5) * 0.5 * (1 + radiationIntensity);
        mutatedDna[key] = Math.max(0, Math.min(1, mutatedDna[key] + delta));
        if (!result.mutations.includes(key)) result.mutations.push(key);
      }
      result.offspring.dna = mutatedDna;
      result.offspring.name = result.offspring.name + ' (방사능 유도)';
    }

    // Set growth progress to 0 for growth timelapse animation
    result.offspring.growthProgress = 0;
    
    setPlants(prev => [...prev, result.offspring]);
    setLastResult(result);
    setBreedCount(prev => prev + 1);
    setMaxGeneration(prev => Math.max(prev, result.offspring.generation));
    
    // Add to history
    setHistory(prev => [{
      id: `h_${Date.now()}`,
      timestamp: Date.now(),
      parent1Name: selectedPlant1.name,
      parent2Name: selectedPlant2.name,
      offspring: result.offspring,
      mutationCount: result.mutations.length,
      deformityScore: calculateDeformityScore(result.offspring.dna)
    }, ...prev].slice(0, 50));

    // Auto-select offspring for chaining
    setSelectedPlant1(result.offspring);
    setSelectedPlant2(null);
  }, [selectedPlant1, selectedPlant2, envFactors.radiation]);

  const handleGenerateRandom = useCallback(() => {
    const newPlant = createInitialPlant(0);
    newPlant.growthProgress = 0;
    setPlants(prev => [...prev, newPlant]);
  }, []);

  const handleDeletePlant = useCallback((plantId: string) => {
    setPlants(prev => prev.filter(p => p.id !== plantId));
    if (selectedPlant1?.id === plantId) setSelectedPlant1(null);
    if (selectedPlant2?.id === plantId) setSelectedPlant2(null);
    if (inspectedPlant?.id === plantId) setInspectedPlant(null);
  }, [selectedPlant1, selectedPlant2, inspectedPlant]);

  const handleMassBreed = useCallback(() => {
    const alivePlants = plants.filter(p => !p.isDead);
    if (alivePlants.length < 2) return;
    
    let currentPlants = [...plants];
    let last: BreedingResult | null = null;
    const newHistory: HistoryEntry[] = [];
    
    for (let i = 0; i < 5; i++) {
      const idx1 = Math.floor(Math.random() * alivePlants.length);
      let idx2 = Math.floor(Math.random() * alivePlants.length);
      let attempts = 0;
      while (idx2 === idx1 && attempts < 5) {
        idx2 = Math.floor(Math.random() * alivePlants.length);
        attempts++;
      }
      if (idx2 === idx1) continue;
      
      const result = breedPlants(alivePlants[idx1], alivePlants[idx2]);
      
      // Radiation influence in mass breeding
      if (envFactors.radiation > 0.2) {
        const extraMutations = Math.floor(envFactors.radiation * 8);
        const mutatedDna = { ...result.offspring.dna };
        for (let m = 0; m < extraMutations; m++) {
          const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
          const delta = (Math.random() - 0.5) * 0.4;
          mutatedDna[key] = Math.max(0, Math.min(1, mutatedDna[key] + delta));
          if (!result.mutations.includes(key)) result.mutations.push(key);
        }
        result.offspring.dna = mutatedDna;
      }

      result.offspring.growthProgress = 0;
      currentPlants.push(result.offspring);
      last = result;
      
      newHistory.push({
        id: `h_${Date.now()}_${i}`,
        timestamp: Date.now(),
        parent1Name: alivePlants[idx1].name,
        parent2Name: alivePlants[idx2].name,
        offspring: result.offspring,
        mutationCount: result.mutations.length,
        deformityScore: calculateDeformityScore(result.offspring.dna)
      });
    }
    
    setPlants(currentPlants);
    if (last) {
      setLastResult(last);
      setMaxGeneration(prev => Math.max(prev, last!.offspring.generation));
    }
    setBreedCount(prev => prev + 5);
    setHistory(prev => [...newHistory, ...prev].slice(0, 50));
  }, [plants, envFactors.radiation]);

  const handleMutatePlant = useCallback((plant: Plant) => {
    if (plant.isDead) return;
    const mutatedDna: DNA = { ...plant.dna };
    const numMutations = 10 + Math.floor(Math.random() * 20);
    for (let i = 0; i < numMutations; i++) {
      const key = DNA_KEYS[Math.floor(Math.random() * DNA_KEYS.length)];
      const delta = (Math.random() - 0.5) * 0.6;
      mutatedDna[key] = Math.max(0, Math.min(1, mutatedDna[key] + delta));
    }
    mutatedDna.mutationRate = Math.min(1, mutatedDna.mutationRate + 0.1);

    const newPlant: Plant = {
      ...plant,
      id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: `${plant.name} (돌연변이)`,
      generation: plant.generation + 1,
      dna: mutatedDna,
      parentIds: [plant.id, null],
      createdAt: Date.now(),
      growthProgress: 0
    };
    setPlants(prev => [...prev, newPlant]);
    setMaxGeneration(prev => Math.max(prev, newPlant.generation));
    setBreedCount(prev => prev + 1);
    toast.show('info', '돌연변이 생성 완료', `${newPlant.name}이(가) 컬렉션에 추가되었습니다`);
  }, [toast]);

  const handleCloneCodexSeed = useCallback((presetDna: DNA, name: string) => {
    const cloned: Plant = {
      id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: `${name.split(' (')[0]} (클론)`,
      generation: 0,
      dna: presetDna,
      parentIds: [null, null],
      createdAt: Date.now(),
      growthProgress: 0,
      notes: '도감 복제 장치로 재합성된 개체입니다.',
      synergies: checkSynergies(presetDna),
    };
    setPlants(prev => [...prev, cloned]);
    toast.show('success', '클론 복제 성공', `${cloned.name} 종자가 보관함에 주입되었습니다.`);
  }, [toast]);

  const handleScreenshot = useCallback(async (plant: Plant) => {
    try {
      // Dynamically render the plant to an offscreen canvas
      const { renderPlant } = await import('./renderer');
      const size = 600;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size * 1.25;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      renderPlant(ctx, size, size * 1.25, plant.dna, 0);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mutagen-${plant.id}-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
        toast.show('success', 'PNG 저장됨', `${plant.name} 스크린샷이 다운로드되었습니다`);
      });
    } catch (e) {
      toast.show('error', '저장 실패', '스크린샷 생성 중 오류가 발생했습니다');
    }
  }, [toast]);

  const handleDnaEdited = useCallback((plant: Plant, newDna: DNA) => {
    const edited: Plant = {
      ...plant,
      id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      name: `${plant.name.split(' [편집]')[0]} [편집]`,
      dna: newDna,
      generation: plant.generation + 1,
      parentIds: [plant.id, null],
      createdAt: Date.now(),
      synergies: checkSynergies(newDna),
    };
    setPlants(prev => [...prev, edited]);
    setMaxGeneration(prev => Math.max(prev, edited.generation));
    setInspectedPlant(edited);
  }, []);

  const handleToggleLockGene = useCallback((plantId: string, geneKey: string) => {
    setPlants(prev => 
      prev.map(p => {
        if (p.id === plantId) {
          const currentLocks = p.lockedGenes || [];
          if (currentLocks.includes(geneKey)) {
            return { ...p, lockedGenes: currentLocks.filter(k => k !== geneKey) };
          } else {
            if (currentLocks.length >= 2) {
              toast.show('warning', '유전자 고정 제한', '한 개체당 최대 2개의 유전자만 고정(Lock)할 수 있습니다.');
              return p;
            }
            return { ...p, lockedGenes: [...currentLocks, geneKey] };
          }
        }
        return p;
      })
    );
    // Also update inspected plant if it's currently selected
    setInspectedPlant(prev => {
      if (prev && prev.id === plantId) {
        const currentLocks = prev.lockedGenes || [];
        if (currentLocks.includes(geneKey)) {
          return { ...prev, lockedGenes: currentLocks.filter(k => k !== geneKey) };
        } else {
          if (currentLocks.length >= 2) return prev;
          return { ...prev, lockedGenes: [...currentLocks, geneKey] };
        }
      }
      return prev;
    });
  }, [toast]);

  const handleExport = useCallback(() => {
    const data = {
      exportedAt: new Date().toISOString(),
      breedCount,
      maxGeneration,
      plants
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mutagen-lab-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [plants, breedCount, maxGeneration]);

  // Stats
  const stats = useMemo(() => {
    if (plants.length === 0) return { maxDeformity: 0, maxDeformityPlant: null as Plant | null, mutants: 0, avgDeformity: 0 };
    
    let maxD = 0;
    let maxP: Plant | null = null;
    let totalD = 0;
    let mutants = 0;
    
    plants.forEach(p => {
      const d = calculateDeformityScore(p.dna);
      totalD += d;
      if (d > maxD) {
        maxD = d;
        maxP = p;
      }
      if (p.dna.mutationRate > 0.3) mutants++;
    });
    
    return {
      maxDeformity: maxD,
      maxDeformityPlant: maxP,
      mutants,
      avgDeformity: totalD / plants.length
    };
  }, [plants]);

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#1a1a1a]">
      {/* Utility Bar */}
      <div className="bg-[#000000] text-white h-8 flex items-center justify-end px-6 text-xs font-mono uppercase tracking-wide" style={{ letterSpacing: '0.05em' }}>
        <div className="flex items-center gap-6 text-[11px] text-white/70">
          <span>KO/KR</span>
          <span>LAB-{breedCount.toString().padStart(4, '0')}</span>
          <span className="text-[#76b900]">● ONLINE</span>
        </div>
      </div>

      {/* Primary Nav */}
      <nav className="bg-[#000000] text-white h-16 flex items-center px-6 border-b border-[#5e5e5e] sticky top-0 z-40">
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#76b900] flex items-center justify-center" style={{ borderRadius: '2px' }}>
              <DnaIcon className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight">MUTAGEN</div>
              <div className="text-[10px] text-white/50 font-mono uppercase tracking-wider">PROCEDURAL GENETICS LAB</div>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {[
              { id: 'breeding' as View, label: '교배 실험' },
              { id: 'chamber' as View, label: '인공 챔버' },
              { id: 'codex' as View, label: '변이 도감' },
              { id: 'dna' as View, label: 'DNA 분석' },
              { id: 'editor' as View, label: '유전자 편집' },
              { id: 'crispr' as View, label: 'CRISPR 가위' },
              { id: 'library' as View, label: '시드 라이브러리' },
              { id: 'history' as View, label: '교배 기록' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`nv-pill ${activeView === tab.id ? 'nv-pill-active' : 'text-white'}`}
                style={{ 
                  color: activeView === tab.id ? '#ffffff' : '#ffffff',
                  backgroundColor: activeView === tab.id ? '#000000' : 'transparent',
                  border: activeView === tab.id ? '1px solid #76b900' : '1px solid transparent'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button 
            onClick={handleExport}
            className="nv-btn nv-btn-outline-on-dark text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-[#000000] text-white relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative z-10">
            <div className="nv-eyebrow mb-4" style={{ color: '#76b900' }}>
              PROCEDURAL · 120+ DNA PARAMETERS
            </div>
            <h1 
              className="text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-6"
              style={{ fontFamily: 'Inter, Arial, sans-serif', letterSpacing: '-0.01em' }}
            >
              120개의 DNA 방정식으로<br />
              <span className="text-[#76b900]">매번 처음 보는 생명체</span>를<br />
              렌더링합니다.
            </h1>
            <p className="text-base text-white/70 mb-8 max-w-lg leading-relaxed">
              이파리 곡선, 줄기 비틀림, 엽록체 농도, 프랙탈 깊이, 기형도 — 
              모든 형태는 순수 절차적(Procedural)으로 연산됩니다. 
              이미지 조각은 단 한 장도 사용되지 않습니다.
            </p>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={() => {
                  if (!selectedPlant1 || !selectedPlant2) {
                    if (plants.length >= 2 && !selectedPlant1) {
                      setSelectedPlant1(plants[0]);
                    }
                    if (plants.length >= 2 && !selectedPlant2) {
                      setSelectedPlant2(plants[1]);
                    }
                  }
                  setActiveView('breeding');
                }}
                className="nv-btn nv-btn-primary"
              >
                실험 시작
                <ChevronRight className="w-4 h-4" />
              </button>
              <button 
                onClick={handleGenerateRandom}
                className="nv-btn nv-btn-outline-on-dark"
              >
                <Shuffle className="w-4 h-4" />
                무작위 표본 생성
              </button>
            </div>

            {/* Stat row inside hero */}
            <div className="mt-12 grid grid-cols-3 gap-6 pt-8 border-t border-[#5e5e5e]">
              <div>
                <div className="mono-display text-3xl font-bold text-[#76b900]">
                  {plants.length}
                </div>
                <div className="text-[11px] uppercase font-bold tracking-wide text-white/50 mt-1">보유 종</div>
              </div>
              <div>
                <div className="mono-display text-3xl font-bold text-white">
                  G{maxGeneration}
                </div>
                <div className="text-[11px] uppercase font-bold tracking-wide text-white/50 mt-1">최고 세대</div>
              </div>
              <div>
                <div className="mono-display text-3xl font-bold text-white">
                  {breedCount}
                </div>
                <div className="text-[11px] uppercase font-bold tracking-wide text-white/50 mt-1">교배 횟수</div>
              </div>
            </div>
          </div>

          {/* Hero preview - live render of most deformed plant */}
          <div className="relative h-[420px] md:h-[500px]">
            {stats.maxDeformityPlant ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <PlantCanvas 
                    plant={stats.maxDeformityPlant} 
                    width={380} 
                    height={480} 
                    animate 
                  />
                  {/* Corner label */}
                  <div 
                    className="absolute top-2 left-2 bg-[#76b900] text-black px-2 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{ borderRadius: '2px' }}
                  >
                    FLAGSHIP SPECIMEN
                  </div>
                  <div 
                    className="absolute bottom-2 right-2 bg-black/80 border border-[#5e5e5e] text-white px-2 py-1 text-[10px] font-mono"
                    style={{ borderRadius: '2px' }}
                  >
                    기형도 {Math.round(stats.maxDeformity * 100)}%
                  </div>
                </div>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-white/30">
                표본을 생성하세요
              </div>
            )}

            {/* Decorative grid overlay */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: 'linear-gradient(to right, #76b900 1px, transparent 1px), linear-gradient(to bottom, #76b900 1px, transparent 1px)',
                backgroundSize: '40px 40px'
              }}
            />
          </div>
        </div>
      </section>

      {/* Content Area */}
      <main className="max-w-[1440px] mx-auto px-6">
        {activeView === 'breeding' && (
          <BreedingView 
            plants={plants}
            selectedPlant1={selectedPlant1}
            selectedPlant2={selectedPlant2}
            lastResult={lastResult}
            breedCount={breedCount}
            maxGeneration={maxGeneration}
            stats={stats}
            history={history}
            onSelectPlant={handleSelectPlant}
            onBreed={handleBreed}
            onMassBreed={handleMassBreed}
            onOpenAutoBreeder={() => setAutoBreederOpen(true)}
            onGenerateRandom={handleGenerateRandom}
            onDeletePlant={handleDeletePlant}
            onMutate={handleMutatePlant}
            onScreenshot={handleScreenshot}
            onInspect={(p: Plant) => { setInspectedPlant(p); setActiveView('dna'); }}
            favorites={favorites}
          />
        )}

        {activeView === 'chamber' && (
          <EnvironmentalPanel
            plants={plants}
            onUpdatePlants={setPlants}
            envFactors={envFactors}
            onUpdateEnvFactors={setEnvFactors}
            windSpeed={windSpeed}
            onUpdateWindSpeed={setWindSpeed}
          />
        )}

        {activeView === 'codex' && (
          <CodexView
            unlockedIds={unlockedCodexIds}
            onClone={handleCloneCodexSeed}
          />
        )}

        {activeView === 'dna' && (
          <DnaView 
            plants={plants}
            inspected={inspectedPlant}
            lastResult={lastResult}
            onSelectInspect={setInspectedPlant}
            history={history}
            onAddPlant={(p: Plant) => {
              setPlants(prev => {
                if (prev.some(x => x.id === p.id)) return prev;
                return [...prev, { ...p, growthProgress: 1.0 }]; // Re-add fully grown
              });
              toast.show('success', '식물 복원 완료', `${p.name}이(가) 보관함에 복제되었습니다.`);
            }}
            onToggleLock={handleToggleLockGene}
          />
        )}

        {activeView === 'editor' && (
          <EditorView
            plants={plants}
            inspected={inspectedPlant}
            onSelectInspect={setInspectedPlant}
            onDnaEdited={handleDnaEdited}
          />
        )}

        {activeView === 'crispr' && (
          <CrisprSplicer
            plants={plants}
            onAddPlant={(newPlant) => setPlants(prev => [...prev, newPlant])}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            history={history}
            onInspect={(p: Plant) => { setInspectedPlant(p); setActiveView('dna'); }}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            onGenerate={(preset: SeedPreset) => {
              const dna = preset.generate();
              const newPlant: Plant = {
                id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
                name: `프리셋: ${preset.nameKr}`,
                generation: 0,
                dna,
                parentIds: [null, null],
                createdAt: Date.now(),
                growthProgress: 0,
                synergies: checkSynergies(dna)
              };
              setPlants(prev => [...prev, newPlant]);
              toast.show('success', '프리셋이 컬렉션에 추가되었습니다', `${preset.nameKr} — 교배 실험에서 확인하세요`);
            }}
            onGenerateAll={() => {
              const newPlants: Plant[] = SEED_PRESETS.map((preset, idx) => {
                const dna = preset.generate();
                return {
                  id: `plant_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 6)}`,
                  name: `프리셋: ${preset.nameKr}`,
                  generation: 0,
                  dna,
                  parentIds: [null, null],
                  createdAt: Date.now() + idx,
                  growthProgress: 0
                };
              });
              setPlants(prev => [...prev, ...newPlants]);
              toast.show('success', `${SEED_PRESETS.length}개 프리셋이 추가되었습니다`, '교배 실험 탭에서 확인하세요');
            }}
          />
        )}
      </main>

      {/* Auto-Breeder Modal */}
      {autoBreederOpen && selectedPlant1 && selectedPlant2 && (
        <AutoBreeder
          parent1={selectedPlant1}
          parent2={selectedPlant2}
          onClose={() => setAutoBreederOpen(false)}
          onComplete={(newOffspring, gens) => {
            const animatedOffspring = newOffspring.map(p => ({
              ...p,
              growthProgress: 0
            }));
            setPlants(prev => [...prev, ...animatedOffspring]);
            setBreedCount(prev => prev + gens);
            setMaxGeneration(prev => Math.max(prev, ...newOffspring.map(p => p.generation)));
            toast.show('success', `${gens}세대 교배 완료`, `${newOffspring.length}개 자손이 컬렉션에 추가되었습니다`);
          }}
        />
      )}

      {/* Footer */}
      <footer className="bg-[#000000] text-white mt-16">
        <div className="max-w-[1440px] mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 pb-12 border-b border-[#5e5e5e]">
            <div>
              <div className="text-sm font-bold mb-4">실험실 (LABORATORY)</div>
              <ul className="space-y-2 text-sm text-white/70">
                <li>교배 실험</li>
                <li>DNA 분석</li>
                <li>유전자 편집</li>
                <li>돌연변이 실험</li>
              </ul>
            </div>
            <div>
              <div className="text-sm font-bold mb-4">유전학 (GENETICS)</div>
              <ul className="space-y-2 text-sm text-white/70">
                <li>120+ DNA 파라미터</li>
                <li>우성/열성 유전</li>
                <li>돌연변이 연쇄</li>
                <li>프랙탈 성장</li>
              </ul>
            </div>
            <div>
              <div className="text-sm font-bold mb-4">렌더링 (RENDERING)</div>
              <ul className="space-y-2 text-sm text-white/70">
                <li>순수 절차적 생성</li>
                <li>Canvas 2D 엔진</li>
                <li>실시간 연산</li>
                <li>이미지 조각 0</li>
              </ul>
            </div>
            <div>
              <div className="text-sm font-bold mb-4">시스템 (SYSTEM)</div>
              <ul className="space-y-2 text-sm text-white/70">
                <li>React + TypeScript</li>
                <li>Tailwind v4</li>
                <li>Framer Motion</li>
                <li>NVIDIA Design System</li>
              </ul>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-[#76b900] flex items-center justify-center" style={{ borderRadius: '2px' }}>
                <DnaIcon className="w-3.5 h-3.5 text-black" />
              </div>
              <span className="text-sm font-bold">MUTAGEN</span>
            </div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#757575]">
              © 2026 PROCEDURAL GENETICS LAB · ALL SPECIMENS ARE COMPUTED · NO IMAGES USED
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ============================ BREEDING VIEW ============================ */
function BreedingView({ 
  plants, selectedPlant1, selectedPlant2, lastResult,
  breedCount, maxGeneration, stats,
  onSelectPlant, onBreed, onMassBreed, onOpenAutoBreeder, onGenerateRandom,
  onDeletePlant, onMutate, onInspect, onScreenshot,
  favorites,
}: any) {
  const [showTree, setShowTree] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'generation' | 'deformity' | 'favorites'>('newest');
  const [filterMode, setFilterMode] = useState<'all' | 'favorites' | 'mutant'>('all');

  // Compute filtered + sorted plants
  const visiblePlants = useMemo(() => {
    let result = [...plants];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q));
    }

    // Category filter
    if (filterMode === 'favorites') {
      result = result.filter(p => favorites.isFavorite(p.id));
    } else if (filterMode === 'mutant') {
      result = result.filter(p => p.dna.mutationRate > 0.3);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case 'oldest': return a.createdAt - b.createdAt;
        case 'generation': return b.generation - a.generation;
        case 'deformity': return calculateDeformityScore(b.dna) - calculateDeformityScore(a.dna);
        case 'favorites': {
          const af = favorites.isFavorite(a.id) ? 1 : 0;
          const bf = favorites.isFavorite(b.id) ? 1 : 0;
          if (af !== bf) return bf - af;
          return b.createdAt - a.createdAt;
        }
        case 'newest':
        default: return b.createdAt - a.createdAt;
      }
    });

    return result;
  }, [plants, searchQuery, sortBy, filterMode, favorites]);

  return (
    <div className="nv-section space-y-16">
      {/* Breeding Station */}
      <section>
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-[#cccccc]">
          <div>
            <div className="nv-eyebrow mb-2">01 · BREEDING STATION</div>
            <h2 className="text-2xl font-bold">교배 실험대</h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowTree(!showTree)}
              className="nv-pill"
              style={{ 
                backgroundColor: showTree ? '#000000' : 'transparent',
                color: showTree ? '#ffffff' : '#000000',
                border: showTree ? '1px solid #000000' : '1px solid transparent'
              }}
            >
              <GitBranch className="w-3.5 h-3.5" />
              진화 트리
            </button>
          </div>
        </div>

        {showTree && (
          <div className="mb-8 nv-card" style={{ height: '320px' }}>
            <EvolutionTree 
              plants={plants}
              selectedId={selectedPlant1?.id || selectedPlant2?.id}
              onSelectPlant={onSelectPlant}
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Parent 1 */}
          <div className="md:col-span-4">
            <div className="nv-eyebrow mb-2 text-[11px]">부모 A · PARENT A</div>
            {selectedPlant1 ? (
              <PlantCard 
                plant={selectedPlant1}
                selected
                onClick={() => {}}
              />
            ) : (
              <div 
                className="h-[420px] border-2 border-dashed border-[#cccccc] flex flex-col items-center justify-center"
                style={{ borderRadius: '2px' }}
              >
                <div className="w-12 h-12 mb-3 flex items-center justify-center" style={{ backgroundColor: '#f7f7f7', borderRadius: '2px' }}>
                  <DnaIcon className="w-6 h-6 text-[#898989]" />
                </div>
                <div className="text-sm font-bold text-[#1a1a1a]">표본을 선택하세요</div>
                <div className="text-xs text-[#757575] mt-1">아래 컬렉션에서 클릭</div>
              </div>
            )}
          </div>

          {/* Center Controls */}
          <div className="md:col-span-4 flex flex-col justify-center">
            <div 
              className="nv-card-dark p-8 relative"
              style={{ height: '420px' }}
            >
              <div className="nv-corner-square" />
              
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <Microscope className="w-8 h-8 text-[#76b900]" />
                
                <div className="text-center">
                  <div className="mono-display text-xs text-white/50 uppercase tracking-widest mb-2">
                    GENETIC CROSS
                  </div>
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <div className={`w-3 h-3 ${selectedPlant1 ? 'bg-[#76b900]' : 'bg-[#5e5e5e]'}`} style={{ borderRadius: '2px' }} />
                    <GitMerge className="w-5 h-5 text-white/40" />
                    <div className={`w-3 h-3 ${selectedPlant2 ? 'bg-[#76b900]' : 'bg-[#5e5e5e]'}`} style={{ borderRadius: '2px' }} />
                  </div>
                </div>

                <button
                  onClick={onBreed}
                  disabled={!selectedPlant1 || !selectedPlant2 || selectedPlant1.id === selectedPlant2.id}
                  className="nv-btn nv-btn-primary w-full"
                >
                  <DnaIcon className="w-4 h-4" />
                  교배 실행
                </button>

                <button
                  onClick={onMassBreed}
                  disabled={plants.length < 2}
                  className="nv-btn nv-btn-outline-on-dark w-full"
                >
                  <Sparkles className="w-4 h-4" />
                  대량 교배 (×5)
                </button>

                <button
                  onClick={() => onOpenAutoBreeder()}
                  disabled={!selectedPlant1 || !selectedPlant2 || selectedPlant1.id === selectedPlant2.id}
                  className="nv-btn nv-btn-outline-on-dark w-full"
                  style={{ 
                    borderColor: '#76b900',
                    borderWidth: '1px'
                  }}
                >
                  <Zap className="w-4 h-4" />
                  자동 교배 실험
                </button>

                <button
                  onClick={onGenerateRandom}
                  className="nv-btn nv-btn-outline-on-dark w-full"
                >
                  <Shuffle className="w-4 h-4" />
                  무작위 표본 추가
                </button>

                {selectedPlant1 && selectedPlant2 && selectedPlant1.id === selectedPlant2.id && (
                  <div className="text-xs text-[#ef9100] font-bold uppercase tracking-wider">
                    같은 개체는 교배할 수 없습니다
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Parent 2 */}
          <div className="md:col-span-4">
            <div className="nv-eyebrow mb-2 text-[11px]">부모 B · PARENT B</div>
            {selectedPlant2 ? (
              <PlantCard 
                plant={selectedPlant2}
                selected
                onClick={() => {}}
              />
            ) : (
              <div 
                className="h-[420px] border-2 border-dashed border-[#cccccc] flex flex-col items-center justify-center"
                style={{ borderRadius: '2px' }}
              >
                <div className="w-12 h-12 mb-3 flex items-center justify-center" style={{ backgroundColor: '#f7f7f7', borderRadius: '2px' }}>
                  <DnaIcon className="w-6 h-6 text-[#898989]" />
                </div>
                <div className="text-sm font-bold text-[#1a1a1a]">표본을 선택하세요</div>
                <div className="text-xs text-[#757575] mt-1">아래 컬렉션에서 클릭</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            label="최고 기형도"
            value={`${Math.round(stats.maxDeformity * 100)}%`}
            sublabel={stats.maxDeformityPlant?.name || '—'}
            color="#e52020"
          />
          <StatCard 
            label="돌연변이 종"
            value={stats.mutants.toString()}
            sublabel="변이율 > 30%"
            color="#df6500"
          />
          <StatCard 
            label="누적 교배"
            value={breedCount.toString()}
            sublabel={`최고 세대 G${maxGeneration}`}
            color="#76b900"
          />
          <StatCard 
            label="보유 종"
            value={plants.length.toString()}
            sublabel="고유 DNA 프로필"
            color="#000000"
          />
        </div>
      </section>

      {/* Last Result */}
      {lastResult && (
        <section>
          <div className="nv-card-dark p-8 md:p-12 relative">
            <div className="nv-corner-square" />
            <div className="nv-corner-square-br" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <div className="nv-eyebrow mb-2" style={{ color: '#76b900' }}>NEW SPECIMEN</div>
                <h2 className="text-3xl font-bold mb-2 leading-tight">{lastResult.offspring.name}</h2>
                <div className="text-sm text-white/60 mono-display mb-6">
                  세대 G{lastResult.offspring.generation} · {new Date(lastResult.offspring.createdAt).toLocaleTimeString('ko-KR')}
                </div>

                <div className="space-y-3 pt-6 border-t border-[#5e5e5e]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-bold tracking-wide text-white/50">돌연변이 유전자</span>
                    <span className="mono-display text-sm font-bold text-[#ef9100]">{lastResult.mutations.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-bold tracking-wide text-white/50">우성 유전자</span>
                    <span className="mono-display text-sm font-bold text-[#76b900]">{lastResult.dominantGenes.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-bold tracking-wide text-white/50">열성 유전자</span>
                    <span className="mono-display text-sm font-bold text-white">{lastResult.recessiveGenes.length}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#5e5e5e]">
                    <span className="text-xs uppercase font-bold tracking-wide text-white/50">기형 지수</span>
                    <span className="mono-display text-lg font-bold text-[#e52020]">
                      {Math.round(calculateDeformityScore(lastResult.offspring.dna) * 100)}%
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button 
                    onClick={() => onInspect(lastResult.offspring)}
                    className="nv-btn nv-btn-primary"
                  >
                    DNA 분석
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onMutate(lastResult.offspring)}
                    className="nv-btn nv-btn-outline-on-dark"
                  >
                    <FlaskConical className="w-4 h-4" />
                    돌연변이화
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 flex items-center justify-center">
                <div className="relative">
                  <PlantCanvas 
                    plant={lastResult.offspring} 
                    width={280} 
                    height={360} 
                    animate 
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <div className="nv-eyebrow mb-3 text-[10px]" style={{ color: '#76b900' }}>MUTATIONS</div>
                <div className="space-y-1 max-h-[360px] overflow-y-auto">
                  {lastResult.mutations.slice(0, 30).map((key: DnaKey, i: number) => (
                    <div 
                      key={i} 
                      className="flex items-center justify-between text-[11px] py-1 border-b border-[#5e5e5e]"
                    >
                      <span className="font-mono text-white/80 truncate">{key}</span>
                      <span className="mono-display font-bold text-[#ef9100]">MUT</span>
                    </div>
                  ))}
                  {lastResult.mutations.length > 30 && (
                    <div className="text-[10px] text-white/40 mt-2 uppercase">
                      +{lastResult.mutations.length - 30} MORE
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Collection */}
      <section>
        <div className="mb-8 pb-4 border-b border-[#cccccc]">
          <div className="flex items-end justify-between mb-4">
            <div>
              <div className="nv-eyebrow mb-2">02 · SPECIMEN COLLECTION</div>
              <h2 className="text-2xl font-bold">보유 표본 컬렉션</h2>
            </div>
            <div className="text-sm text-[#757575] mono-display">
              {visiblePlants.length === plants.length 
                ? `총 ${plants.length}개` 
                : `${visiblePlants.length} / ${plants.length}개`
              }
            </div>
          </div>

          {/* Search / Filter / Sort bar */}
          <div className="flex flex-wrap gap-3 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="표본 이름 검색..."
                className="nv-input w-full pl-9"
                style={{ height: 40, padding: '8px 12px 8px 36px' }}
              />
            </div>

            {/* Category filter pills */}
            <div className="flex gap-2">
              {[
                { id: 'all' as const, label: '전체' },
                { id: 'favorites' as const, label: '★ 즐겨찾기' },
                { id: 'mutant' as const, label: '돌연변이' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterMode(f.id)}
                  className="nv-pill"
                  style={{
                    backgroundColor: filterMode === f.id ? '#000000' : 'transparent',
                    color: filterMode === f.id ? '#ffffff' : '#000000',
                    border: filterMode === f.id ? '1px solid #000000' : '1px solid transparent',
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Sort dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="nv-input"
              style={{ height: 40, padding: '8px 12px', fontSize: 13, minWidth: 160 }}
            >
              <option value="newest">최신순</option>
              <option value="oldest">오래된순</option>
              <option value="generation">세대순 (높은 순)</option>
              <option value="deformity">기형도순 (높은 순)</option>
              <option value="favorites">즐겨찾기 우선</option>
            </select>
          </div>
        </div>

        {visiblePlants.length === 0 ? (
          <div 
            className="nv-card p-16 text-center"
            style={{ borderRadius: '2px' }}
          >
            <div className="nv-corner-square" />
            <Search className="w-10 h-10 text-[#898989] mx-auto mb-4" />
            <div className="text-base font-bold mb-2">검색 결과가 없습니다</div>
            <div className="text-sm text-[#757575]">
              {filterMode === 'favorites' 
                ? '즐겨찾기한 표본이 없습니다. 표본 카드의 ★ 버튼으로 추가하세요.'
                : searchQuery 
                ? `"${searchQuery}"과(와) 일치하는 표본이 없습니다.`
                : '필터 조건에 맞는 표본이 없습니다.'
              }
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {visiblePlants.map((plant: Plant) => {
              const isSlot1 = selectedPlant1?.id === plant.id;
              const isSlot2 = selectedPlant2?.id === plant.id;
              const isFav = favorites.isFavorite(plant.id);
              
              return (
                <div key={plant.id} className="relative group">
                  <PlantCard
                    plant={plant}
                    selected={isSlot1 || isSlot2}
                    onClick={() => onSelectPlant(plant)}
                    label={isSlot1 ? 'PARENT A' : isSlot2 ? 'PARENT B' : undefined}
                    isFavorite={isFav}
                    onToggleFavorite={favorites.toggle}
                    onDelete={onDeletePlant}
                    onScreenshot={onScreenshot}
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/* ============================ DNA VIEW ============================ */
function DnaView({ plants, inspected, lastResult, onSelectInspect, history = [], onAddPlant, onToggleLock }: any) {
  const [compare, setCompare] = useState<Plant | null>(null);
  const target = inspected || lastResult?.offspring;

  const allPlants = useMemo(() => {
    const map = new Map<string, Plant>();
    plants.forEach((p: Plant) => map.set(p.id, p));
    history.forEach((h: any) => {
      if (h.offspring) map.set(h.offspring.id, h.offspring);
    });
    return Array.from(map.values());
  }, [plants, history]);

  return (
    <div className="nv-section space-y-12">
      <div className="border-b border-[#cccccc] pb-6">
        <div className="nv-eyebrow mb-2">DNA ANALYSIS</div>
        <h2 className="text-2xl font-bold">유전자 분석</h2>
      </div>

      {!target ? (
        <div className="nv-card p-8 space-y-8">
          <div className="nv-corner-square" />
          <div className="text-center py-6">
            <DnaIcon className="w-12 h-12 text-[#898989] mx-auto mb-4" />
            <div className="text-lg font-bold mb-2">분석할 표본을 선택하세요</div>
            <p className="text-sm text-[#757575] max-w-md mx-auto">
              현재 보관 중인 식물 리스트입니다. 분석할 식물을 클릭하면 계통수(Pedigree)와 유전자 지도를 즉시 볼 수 있습니다.
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {plants.map((plant: Plant) => (
              <div 
                key={plant.id}
                onClick={() => onSelectInspect(plant)}
                className="cursor-pointer hover:scale-[1.02] transition-transform duration-150"
              >
                <PlantCard plant={plant} variant="compact" showDetails={false} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Specimen + Fingerprint */}
          <div className="lg:col-span-4 space-y-6">
            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">SPECIMEN</div>
              <h3 className="text-lg font-bold mb-1">{target.name}</h3>
              <div className="text-xs text-[#757575] mb-4 mono-display">세대 G{target.generation}</div>
              <div className="flex justify-center bg-[#f7f7f7] p-4" style={{ margin: '0 -24px', borderRadius: 0 }}>
                <PlantCanvas plant={target} width={260} height={340} animate />
              </div>
            </div>

            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">DNA FINGERPRINT</div>
              <div className="flex justify-center py-2">
                <DnaFingerprint dna={target.dna} size={220} />
              </div>
              <div className="text-[10px] uppercase font-bold text-[#757575] text-center mt-3">
                120개 유전자 · 7 카테고리
              </div>
            </div>

            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">비교 대상 선택</div>
              <select 
                value={compare?.id || ''}
                onChange={(e) => {
                  const p = plants.find((p: Plant) => p.id === e.target.value);
                  setCompare(p || null);
                }}
                className="nv-input w-full"
              >
                <option value="">— 선택 안함 —</option>
                {plants.filter((p: Plant) => p.id !== target.id).map((p: Plant) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Full DNA visualizer */}
          <div className="lg:col-span-8">
            <div className="nv-card p-8">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">GENETIC MAP</div>
              <h3 className="text-xl font-bold mb-6">DNA 파라미터 전체 맵</h3>
              <DnaVisualizer 
                dna={target.dna}
                compareDna={compare?.dna}
                highlightKeys={lastResult?.offspring.id === target.id ? lastResult?.mutations : []}
                lockedGenes={target.lockedGenes || []}
                onToggleLock={(key: string) => onToggleLock(target.id, key)}
              />
            </div>

            {compare && (
              <div className="nv-card p-8 mt-6">
                <div className="nv-corner-square" />
                <div className="nv-eyebrow mb-3">COMPARISON</div>
                <h3 className="text-xl font-bold mb-1">{compare.name}</h3>
                <div className="text-xs text-[#757575] mb-6 mono-display">세대 G{compare.generation}</div>
                <div className="grid grid-cols-2 gap-6 items-center">
                  <div className="flex justify-center">
                    <DnaFingerprint dna={target.dna} size={180} label={target.name} />
                  </div>
                  <div className="flex justify-center">
                    <DnaFingerprint dna={compare.dna} size={180} label={compare.name} />
                  </div>
                </div>
              </div>
            )}

            {/* Pedigree - always visible when target exists */}
            <div className="mt-6">
              <Pedigree 
                plant={target}
                allPlants={allPlants}
                activePlants={plants}
                maxGenerations={3}
                onSelect={(p: Plant) => {
                  onSelectInspect(p);
                  setCompare(null);
                }}
                onReconstitute={onAddPlant}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ EDITOR VIEW ============================ */
function EditorView({ plants, inspected, onSelectInspect, onDnaEdited }: any) {
  const target = inspected || plants[plants.length - 1];

  return (
    <div className="nv-section space-y-12">
      <div className="border-b border-[#cccccc] pb-6">
        <div className="nv-eyebrow mb-2">GENE EDITOR</div>
        <h2 className="text-2xl font-bold">유전자 편집기</h2>
        <p className="text-sm text-[#757575] mt-2">개별 DNA 파라미터를 직접 조정하고 새 변종을 생성합니다.</p>
      </div>

      {!target ? (
        <div className="nv-card p-16 text-center">
          <div className="text-lg font-bold mb-2">편집할 표본을 선택하세요</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">TARGET</div>
              <h3 className="text-lg font-bold mb-1">{target.name}</h3>
              <div className="text-xs text-[#757575] mb-4 mono-display">세대 G{target.generation}</div>
              <div className="flex justify-center bg-[#f7f7f7] p-4" style={{ margin: '0 -24px' }}>
                <PlantCanvas plant={target} width={240} height={320} animate />
              </div>
            </div>

            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">편집할 표본 선택</div>
              <select 
                value={target.id}
                onChange={(e) => {
                  const p = plants.find((p: Plant) => p.id === e.target.value);
                  if (p) onSelectInspect(p);
                }}
                className="nv-input w-full"
              >
                {plants.map((p: Plant) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-8">
            <GeneEditor 
              dna={target.dna}
              onChange={(newDna) => {
                onSelectInspect({ ...target, dna: newDna, id: target.id + '_editing', _isEditing: true });
              }}
              onSave={() => {
                onDnaEdited(plants.find((p: Plant) => p.id === target.id.replace('_editing', '')) || target, target.dna);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================ HISTORY VIEW ============================ */
function HistoryView({ history, onInspect }: { history: HistoryEntry[]; onInspect: (p: Plant) => void }) {
  return (
    <div className="nv-section space-y-12">
      <div className="border-b border-[#cccccc] pb-6">
        <div className="nv-eyebrow mb-2">BREEDING HISTORY</div>
        <h2 className="text-2xl font-bold">교배 기록</h2>
        <p className="text-sm text-[#757575] mt-2">최근 {history.length}건의 교배 실험</p>
      </div>

      {history.length === 0 ? (
        <div className="nv-card p-16 text-center">
          <History className="w-12 h-12 text-[#898989] mx-auto mb-4" />
          <div className="text-lg font-bold mb-2">기록이 없습니다</div>
          <div className="text-sm text-[#757575]">첫 교배를 수행하세요.</div>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry: HistoryEntry) => (
            <div 
              key={entry.id}
              onClick={() => onInspect(entry.offspring)}
              className="nv-card p-4 cursor-pointer hover:border-[#76b900] transition-colors flex items-center gap-4"
            >
              <div className="nv-corner-square" />
              <div className="w-16 h-16 bg-[#f7f7f7] flex-shrink-0 flex items-center justify-center" style={{ borderRadius: '2px' }}>
                <PlantCanvas plant={entry.offspring} width={60} height={60} animate={false} thumbnail />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="mono-display text-[11px] font-bold text-[#76b900]">
                    G{entry.offspring.generation}
                  </span>
                  <span className="text-sm font-bold truncate">{entry.offspring.name}</span>
                </div>
                <div className="text-xs text-[#757575] truncate">
                  {entry.parent1Name} × {entry.parent2Name}
                </div>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0">
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-[#757575]">돌연변이</div>
                  <div className="mono-display text-sm font-bold text-[#df6500]">{entry.mutationCount}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-[#757575]">기형도</div>
                  <div className="mono-display text-sm font-bold text-[#e52020]">
                    {Math.round(entry.deformityScore * 100)}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-[#757575]">시각</div>
                  <div className="mono-display text-[11px] text-[#1a1a1a]">
                    {new Date(entry.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#898989]" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================ STAT CARD ============================ */
function StatCard({ label, value, sublabel, color }: { label: string; value: string; sublabel: string; color: string }) {
  return (
    <div className="nv-card p-6 relative">
      <div className="nv-corner-square" />
      <div className="text-[11px] uppercase font-bold tracking-wider text-[#757575] mb-3">
        {label}
      </div>
      <div 
        className="mono-display text-4xl font-bold mb-2 leading-none"
        style={{ color }}
      >
        {value}
      </div>
      <div className="text-xs text-[#757575] truncate">
        {sublabel}
      </div>
    </div>
  );
}


