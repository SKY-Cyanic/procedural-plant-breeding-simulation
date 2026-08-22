import { useState, useEffect, useMemo, useCallback } from 'react';
import { Dna as DnaIcon, Download, ChevronRight, Shuffle } from 'lucide-react';
import { Plant, DNA } from './types';
import { checkSynergies } from './genetics';
import PlantCanvas from './components/PlantCanvas';
import { AutoBreeder } from './components/AutoBreeder';
import { useToast } from './components/Toast';
import { SEED_PRESETS, SeedPreset } from './seedLibrary';
import EnvironmentalPanel from './components/EnvironmentalPanel';
import CodexView, { CODEX_PRESETS } from './components/CodexView';
import CrisprSplicer from './components/CrisprSplicer';
import { LibraryView } from './components/LibraryView';
import BreedingView from './views/BreedingView';
import DnaView from './views/DnaView';
import EditorView from './views/EditorView';
import HistoryView from './views/HistoryView';
import { usePlantStore } from './stores/usePlantStore';
import { useGrowthTick } from './hooks/useGrowthTick';
import { computeStats } from './lib/breedingStats';
import Onboarding from './components/Onboarding';
import ChallengePanel from './components/ChallengePanel';
import AnalyticsDashboard from './components/AnalyticsDashboard';

type View = 'breeding' | 'dna' | 'editor' | 'history' | 'library' | 'chamber' | 'codex' | 'crispr' | 'analytics' | 'challenges';
type Workspace = 'lab' | 'analyze' | 'codex' | 'archive';

const WORKSPACE_MAP: Record<Workspace, { label: string; views: View[] }> = {
  lab: { label: '실험실', views: ['breeding', 'chamber', 'crispr'] },
  analyze: { label: '분석', views: ['dna', 'editor', 'analytics'] },
  codex: { label: '도감', views: ['library', 'codex'] },
  archive: { label: '기록', views: ['history', 'challenges'] },
};

const VIEW_LABEL: Record<View, string> = {
  breeding: '교배 실험',
  chamber: '인공 챔버',
  crispr: 'CRISPR 가위',
  dna: 'DNA 분석',
  editor: '유전자 편집',
  analytics: '대시보드',
  library: '시드 라이브러리',
  codex: '변이 도감',
  history: '교배 기록',
  challenges: '도전과제',
};

function getWorkspace(view: View): Workspace {
  for (const [ws, cfg] of Object.entries(WORKSPACE_MAP) as [Workspace, { views: View[] }][]) {
    if (cfg.views.includes(view)) return ws;
  }
  return 'lab';
}

export default function App() {
  const toast = useToast();
  const plants = usePlantStore((s) => s.plants);
  const breedCount = usePlantStore((s) => s.breedCount);
  const maxGeneration = usePlantStore((s) => s.maxGeneration);
  const setPlants = usePlantStore((s) => s.setPlants);
  const addPlant = usePlantStore((s) => s.addPlant);
  const addPlants = usePlantStore((s) => s.addPlants);
  const envFactors = usePlantStore((s) => s.envFactors);
  const setEnvFactors = usePlantStore((s) => s.setEnvFactors);
  const windSpeed = usePlantStore((s) => s.windSpeed);
  const setWindSpeed = usePlantStore((s) => s.setWindSpeed);
  const unlockedCodexIds = usePlantStore((s) => s.unlockedCodexIds);
  const addUnlocked = usePlantStore((s) => s.addUnlockedCodexIds);
  const setInspected = usePlantStore((s) => s.setInspectedPlant);
  const exportState = usePlantStore((s) => s.exportState);
  const generateRandom = usePlantStore((s) => s.generateRandom);
  const cloneCodexSeed = usePlantStore((s) => s.cloneCodexSeed);

  const [activeView, setActiveView] = useState<View>('breeding');
  const [autoBreederOpen, setAutoBreederOpen] = useState(false);
  const activeWorkspace = getWorkspace(activeView);

  useGrowthTick();

  // keep inspected in sync
  const inspectedPlant = usePlantStore((s) => s.inspectedPlant);
  useEffect(() => {
    if (inspectedPlant) {
      const cur = plants.find((p) => p.id === inspectedPlant.id);
      if (cur && cur !== inspectedPlant) setInspected(cur);
    }
  }, [plants, inspectedPlant, setInspected]);

  // codex unlock (migrated from App.legacy)
  useEffect(() => {
    let newly: string[] = [];
    for (const plant of plants) {
      if (plant.isDead) continue;
      for (const preset of CODEX_PRESETS) {
        if (!unlockedCodexIds.includes(preset.id) && preset.check(plant.dna)) newly.push(preset.id);
      }
    }
    if (newly.length) {
      newly = Array.from(new Set(newly));
      addUnlocked(newly);
      for (const id of newly) {
        const preset = CODEX_PRESETS.find((p) => p.id === id);
        toast.show('success', '🧬 도감 변이 해금!', `[${preset?.name}] 조건 충족!`);
      }
    }
  }, [plants, unlockedCodexIds, addUnlocked, toast]);

  const selectedPlant1 = usePlantStore((s) => s.selectedPlant1);
  const selectedPlant2 = usePlantStore((s) => s.selectedPlant2);

  const handleCloneCodexSeed = useCallback((presetDna: DNA, name: string) => {
    cloneCodexSeed(presetDna, name);
    toast.show('success', '클론 복제 성공', `${name.split(' (')[0]} (클론) 종자가 보관함에 주입되었습니다.`);
  }, [cloneCodexSeed, toast]);

  const handleExport = useCallback(() => {
    const data = exportState();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mutagen-lab-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [exportState]);

  const stats = useMemo(() => computeStats(plants), [plants]);

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#1a1a1a]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-[#76b900] text-black px-3 py-1 text-xs font-bold" style={{ borderRadius: 2 }}>본문으로 건너뛰기</a>
      <Onboarding />
      <div className="bg-[#000000] text-white h-8 flex items-center justify-end px-6 text-xs font-mono uppercase tracking-wide" style={{ letterSpacing: '0.05em' }}>
        <div className="flex items-center gap-6 text-[11px] text-white/70">
          <span>KO/KR</span>
          <span>LAB-{breedCount.toString().padStart(4, '0')}</span>
          <span className="text-[#76b900]">● ONLINE</span>
        </div>
      </div>

      <nav aria-label="주 навигация" className="bg-[#000000] text-white sticky top-0 z-40 border-b border-[#5e5e5e]">
        <div className="max-w-[1440px] w-full mx-auto flex flex-col">
          <div className="h-16 flex items-center px-6 justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#76b900] flex items-center justify-center" style={{ borderRadius: '2px' }}>
                <DnaIcon className="w-5 h-5 text-black" />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight">MUTAGEN</div>
                <div className="text-[10px] text-white/50 font-mono uppercase tracking-wider">PROCEDURAL GENETICS LAB · v2</div>
              </div>
            </div>
            <button onClick={handleExport} className="nv-btn nv-btn-outline-on-dark text-xs">
              <Download className="w-3.5 h-3.5" /> EXPORT
            </button>
          </div>

          {/* Workspace tabs */}
          <div className="flex flex-wrap items-center gap-1 px-6 pb-2">
            {(Object.keys(WORKSPACE_MAP) as Workspace[]).map((ws) => (
              <button
                key={ws}
                onClick={() => setActiveView(WORKSPACE_MAP[ws].views[0])}
                className={`nv-pill text-xs ${activeWorkspace === ws ? 'nv-pill-active' : 'text-white'}`}
                style={{
                  backgroundColor: activeWorkspace === ws ? '#1a1a1a' : 'transparent',
                  border: activeWorkspace === ws ? '1px solid #76b900' : '1px solid transparent',
                  color: '#ffffff',
                }}
              >
                {WORKSPACE_MAP[ws].label}
              </button>
            ))}
            <div className="ml-4 h-4 w-px bg-[#5e5e5e]" />
            <div className="flex items-center gap-1 ml-2">
              {WORKSPACE_MAP[activeWorkspace].views.map((v) => (
                <button
                  key={v}
                  onClick={() => setActiveView(v)}
                  className="text-[11px] px-3 py-1 font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: activeView === v ? '#76b900' : 'transparent',
                    color: activeView === v ? '#000000' : 'rgba(255,255,255,0.6)',
                    borderRadius: '2px',
                  }}
                >
                  {VIEW_LABEL[v]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <section className="bg-[#000000] text-white relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative z-10">
            <div className="nv-eyebrow mb-4" style={{ color: '#76b900' }}>PROCEDURAL · 120+ DNA PARAMETERS · ZUSTAND v2</div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-6" style={{ fontFamily: 'Inter, Arial, sans-serif', letterSpacing: '-0.01em' }}>
              120개의 DNA 방정식으로<br /><span className="text-[#76b900]">매번 처음 보는 생명체</span>를<br />렌더링합니다.
            </h1>
            <p className="text-base text-white/70 mb-8 max-w-lg leading-relaxed">이파리 곡선, 줄기 비틀림, 엽록체 농도, 프랙탈 깊이, 기형도 — 모든 형태는 순수 절차적(Procedural)으로 연산됩니다. 이미지 조각은 단 한 장도 사용되지 않습니다.</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setActiveView('breeding')} className="nv-btn nv-btn-primary">실험 시작 <ChevronRight className="w-4 h-4" /></button>
              <button onClick={() => generateRandom()} className="nv-btn nv-btn-outline-on-dark"><Shuffle className="w-4 h-4" /> 무작위 표본 생성</button>
            </div>
            <div className="mt-12 grid grid-cols-3 gap-6 pt-8 border-t border-[#5e5e5e]">
              <div><div className="mono-display text-3xl font-bold text-[#76b900]">{plants.length}</div><div className="text-[11px] uppercase font-bold tracking-wide text-white/50 mt-1">보유 종</div></div>
              <div><div className="mono-display text-3xl font-bold text-white">G{maxGeneration}</div><div className="text-[11px] uppercase font-bold tracking-wide text-white/50 mt-1">최고 세대</div></div>
              <div><div className="mono-display text-3xl font-bold text-white">{breedCount}</div><div className="text-[11px] uppercase font-bold tracking-wide text-white/50 mt-1">교배 횟수</div></div>
            </div>
          </div>
          <div className="relative h-[420px] md:h-[500px]">
            {stats.maxDeformityPlant ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <PlantCanvas plant={stats.maxDeformityPlant} width={380} height={480} animate />
                  <div className="absolute top-2 left-2 bg-[#76b900] text-black px-2 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ borderRadius: '2px' }}>FLAGSHIP SPECIMEN</div>
                  <div className="absolute bottom-2 right-2 bg-black/80 border border-[#5e5e5e] text-white px-2 py-1 text-[10px] font-mono" style={{ borderRadius: '2px' }}>기형도 {Math.round(stats.maxDeformity * 100)}%</div>
                </div>
              </div>
            ) : <div className="absolute inset-0 flex items-center justify-center text-white/30">표본을 생성하세요</div>}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(to right, #76b900 1px, transparent 1px), linear-gradient(to bottom, #76b900 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          </div>
        </div>
      </section>

      <main id="main" className="max-w-[1440px] mx-auto px-6">
        {activeView === 'breeding' && <BreedingView onInspect={(p: Plant) => { setInspected(p); setActiveView('dna'); }} onOpenAutoBreeder={() => setAutoBreederOpen(true)} />}
        {activeView === 'chamber' && <EnvironmentalPanel plants={plants} onUpdatePlants={(up) => setPlants(up as Plant[])} envFactors={envFactors} onUpdateEnvFactors={setEnvFactors} windSpeed={windSpeed} onUpdateWindSpeed={setWindSpeed} />}
        {activeView === 'codex' && <CodexView unlockedIds={unlockedCodexIds} onClone={handleCloneCodexSeed} />}
        {activeView === 'dna' && <DnaView />}
        {activeView === 'editor' && <EditorView />}
        {activeView === 'analytics' && <div className="nv-section"><div className="nv-eyebrow mb-2">ANALYTICS</div><h2 className="text-2xl font-bold mb-6">유전 분석 대시보드</h2><AnalyticsDashboard /></div>}
        {activeView === 'crispr' && <CrisprSplicer plants={plants} onAddPlant={(newPlant) => addPlant(newPlant)} />}
        {activeView === 'history' && <HistoryView onInspect={(p: Plant) => { setInspected(p); setActiveView('dna'); }} />}
        {activeView === 'challenges' && <div className="nv-section"><div className="nv-eyebrow mb-2">CHALLENGES</div><h2 className="text-2xl font-bold mb-6">도전과제</h2><ChallengePanel /></div>}
        {activeView === 'library' && (
          <LibraryView
            onGenerate={(preset: SeedPreset) => {
              const dna = preset.generate();
              const newPlant: Plant = { id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`, name: `프리셋: ${preset.nameKr}`, generation: 0, dna, parentIds: [null, null], createdAt: Date.now(), growthProgress: 0, synergies: checkSynergies(dna) };
              addPlant(newPlant);
              toast.show('success', '프리셋이 컬렉션에 추가되었습니다', `${preset.nameKr} — 교배 실험에서 확인하세요`);
            }}
            onGenerateAll={() => {
              const newPlants: Plant[] = SEED_PRESETS.map((preset, idx) => {
                const dna = preset.generate();
                return { id: `plant_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 6)}`, name: `프리셋: ${preset.nameKr}`, generation: 0, dna, parentIds: [null, null], createdAt: Date.now() + idx, growthProgress: 0 };
              });
              addPlants(newPlants);
              toast.show('success', `${SEED_PRESETS.length}개 프리셋이 추가되었습니다`, '교배 실험 탭에서 확인하세요');
            }}
          />
        )}
      </main>

      {autoBreederOpen && selectedPlant1 && selectedPlant2 && (
        <AutoBreeder parent1={selectedPlant1} parent2={selectedPlant2} onClose={() => setAutoBreederOpen(false)} onComplete={(newOffspring, gens) => {
          const animated = newOffspring.map((p) => ({ ...p, growthProgress: 0 }));
          addPlants(animated);
          usePlantStore.setState((s) => ({ breedCount: s.breedCount + gens, maxGeneration: Math.max(s.maxGeneration, ...newOffspring.map((p) => p.generation)) }));
          toast.show('success', `${gens}세대 교배 완료`, `${newOffspring.length}개 자손이 컬렉션에 추가되었습니다`);
        }} />
      )}

      <footer className="bg-[#000000] text-white mt-16">
        <div className="max-w-[1440px] mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 pb-12 border-b border-[#5e5e5e]">
            <div><div className="text-sm font-bold mb-4">실험실 (LABORATORY)</div><ul className="space-y-2 text-sm text-white/70"><li>교배 실험</li><li>DNA 분석</li><li>유전자 편집</li><li>돌연변이 실험</li></ul></div>
            <div><div className="text-sm font-bold mb-4">유전학 (GENETICS)</div><ul className="space-y-2 text-sm text-white/70"><li>120+ DNA 파라미터</li><li>우성/열성 유전</li><li>돌연변이 연쇄</li><li>프랙탈 성장</li></ul></div>
            <div><div className="text-sm font-bold mb-4">렌더링 (RENDERING)</div><ul className="space-y-2 text-sm text-white/70"><li>순수 절차적 생성</li><li>Canvas 2D 엔진</li><li>실시간 연산</li><li>이미지 조각 0</li></ul></div>
            <div><div className="text-sm font-bold mb-4">시스템 (SYSTEM)</div><ul className="space-y-2 text-sm text-white/70"><li>React + TypeScript</li><li>Tailwind v4</li><li>Zustand Store</li><li>V2 Migration</li></ul></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3"><div className="w-6 h-6 bg-[#76b900] flex items-center justify-center" style={{ borderRadius: '2px' }}><DnaIcon className="w-3.5 h-3.5 text-black" /></div><span className="text-sm font-bold">MUTAGEN v2</span></div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#757575]">© 2026 PROCEDURAL GENETICS LAB · REFACTORED · NO IMAGES USED</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
