import { useState, useMemo } from 'react';
import { GitMerge, Shuffle, Dna as DnaIcon, Microscope, FlaskConical, Sparkles, GitBranch, Zap, Search } from 'lucide-react';
import { Plant } from '@/types';
import { calculateDeformityScore } from '@/genetics';
import PlantCard from '@/components/PlantCard';
import PlantCanvas from '@/components/PlantCanvas';
import EvolutionTree from '@/components/EvolutionTree';
import { StatCard } from '@/components/ui/StatCard';
import BreedRecommender from '@/components/BreedRecommender';
import { usePlantStore } from '@/stores/usePlantStore';
import { useFavorites } from '@/hooks/useFavorites';
import { computeStats } from '@/lib/breedingStats';
import { BreedingResult } from '@/types';

interface BreedingViewProps {
  onInspect: (p: Plant) => void;
  onOpenAutoBreeder: () => void;
}

export default function BreedingView({ onInspect, onOpenAutoBreeder }: BreedingViewProps) {
  const plants = usePlantStore((s) => s.plants);
  const selectedPlant1 = usePlantStore((s) => s.selectedPlant1);
  const selectedPlant2 = usePlantStore((s) => s.selectedPlant2);
  const lastResult = usePlantStore((s) => s.lastResult);
  const breedCount = usePlantStore((s) => s.breedCount);
  const maxGeneration = usePlantStore((s) => s.maxGeneration);
  const history = usePlantStore((s) => s.history);
  const favorites = useFavorites();

  const selectPlant = usePlantStore((s) => s.selectPlant);
  const breed = usePlantStore((s) => s.breed);
  const massBreed = usePlantStore((s) => s.massBreed);
  const generateRandom = usePlantStore((s) => s.generateRandom);
  const deletePlant = usePlantStore((s) => s.deletePlant);
  const mutatePlant = usePlantStore((s) => s.mutatePlant);

  const [showTree, setShowTree] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'generation' | 'deformity' | 'favorites'>('newest');
  const [filterMode, setFilterMode] = useState<'all' | 'favorites' | 'mutant'>('all');

  const stats = useMemo(() => computeStats(plants), [plants]);

  const visiblePlants = useMemo(() => {
    let result = [...plants];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (filterMode === 'favorites') result = result.filter((p) => favorites.isFavorite(p.id));
    else if (filterMode === 'mutant') result = result.filter((p) => p.dna.mutationRate > 0.3);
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
        default: return b.createdAt - a.createdAt;
      }
    });
    return result;
  }, [plants, searchQuery, sortBy, filterMode, favorites]);

  const handleScreenshot = async (plant: Plant) => {
    const { renderPlant } = await import('@/renderer');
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
    });
  };

  return (
    <div className="nv-section space-y-16">
      <section>
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-[#cccccc]">
          <div>
            <div className="nv-eyebrow mb-2">01 · BREEDING STATION</div>
            <h2 className="text-2xl font-bold">교배 실험대</h2>
          </div>
          <button
            onClick={() => setShowTree(!showTree)}
            className="nv-pill"
            style={{
              backgroundColor: showTree ? '#000000' : 'transparent',
              color: showTree ? '#ffffff' : '#000000',
              border: showTree ? '1px solid #000000' : '1px solid transparent',
            }}
          >
            <GitBranch className="w-3.5 h-3.5" />
            진화 트리
          </button>
        </div>

        {showTree && (
          <div className="mb-8 nv-card" style={{ height: '320px' }}>
            <EvolutionTree plants={plants} selectedId={selectedPlant1?.id || selectedPlant2?.id} onSelectPlant={selectPlant} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <div className="md:col-span-4">
            <div className="nv-eyebrow mb-2 text-[11px]">부모 A · PARENT A</div>
            {selectedPlant1 ? <PlantCard plant={selectedPlant1} selected onClick={() => {}} /> : <EmptySlot />}
          </div>
          <div className="md:col-span-4 flex flex-col justify-center">
            <div className="nv-card-dark p-8 relative" style={{ height: '420px' }}>
              <div className="nv-corner-square" />
              <div className="h-full flex flex-col items-center justify-center gap-4">
                <Microscope className="w-8 h-8 text-[#76b900]" />
                <div className="text-center">
                  <div className="mono-display text-xs text-white/50 uppercase tracking-widest mb-2">GENETIC CROSS</div>
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <div className={`w-3 h-3 ${selectedPlant1 ? 'bg-[#76b900]' : 'bg-[#5e5e5e]'}`} style={{ borderRadius: '2px' }} />
                    <GitMerge className="w-5 h-5 text-white/40" />
                    <div className={`w-3 h-3 ${selectedPlant2 ? 'bg-[#76b900]' : 'bg-[#5e5e5e]'}`} style={{ borderRadius: '2px' }} />
                  </div>
                </div>
                <button onClick={() => breed()} disabled={!selectedPlant1 || !selectedPlant2 || selectedPlant1.id === selectedPlant2.id} className="nv-btn nv-btn-primary w-full">
                  <DnaIcon className="w-4 h-4" /> 교배 실행
                </button>
                <button onClick={() => massBreed()} disabled={plants.length < 2} className="nv-btn nv-btn-outline-on-dark w-full">
                  <Sparkles className="w-4 h-4" /> 대량 교배 (×5)
                </button>
                <button onClick={onOpenAutoBreeder} disabled={!selectedPlant1 || !selectedPlant2 || selectedPlant1.id === selectedPlant2.id} className="nv-btn nv-btn-outline-on-dark w-full" style={{ borderColor: '#76b900', borderWidth: '1px' }}>
                  <Zap className="w-4 h-4" /> 자동 교배 실험
                </button>
                <button onClick={() => generateRandom()} className="nv-btn nv-btn-outline-on-dark w-full">
                  <Shuffle className="w-4 h-4" /> 무작위 표본 추가
                </button>
                {selectedPlant1 && selectedPlant2 && selectedPlant1.id === selectedPlant2.id && (
                  <div className="text-xs text-[#ef9100] font-bold uppercase tracking-wider">같은 개체는 교배할 수 없습니다</div>
                )}
              </div>
            </div>
          </div>
          <div className="md:col-span-4">
            <div className="nv-eyebrow mb-2 text-[11px]">부모 B · PARENT B</div>
            {selectedPlant2 ? <PlantCard plant={selectedPlant2} selected onClick={() => {}} /> : <EmptySlot />}
          </div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="최고 기형도" value={`${Math.round(stats.maxDeformity * 100)}%`} sublabel={stats.maxDeformityPlant?.name || '—'} color="#e52020" />
          <StatCard label="돌연변이 종" value={stats.mutants.toString()} sublabel="변이율 > 30%" color="#df6500" />
          <StatCard label="누적 교배" value={breedCount.toString()} sublabel={`최고 세대 G${maxGeneration}`} color="#76b900" />
          <StatCard label="보유 종" value={plants.length.toString()} sublabel="고유 DNA 프로필" color="#000000" />
        </div>
      </section>

      {lastResult && <LastResultCard result={lastResult} onInspect={onInspect} onMutate={(p) => mutatePlant(p)} />}

      <section>
        <BreedRecommender />
      </section>

      <section>
        <div className="mb-8 pb-4 border-b border-[#cccccc]">
          <div className="flex items-end justify-between mb-4">
            <div>
              <div className="nv-eyebrow mb-2">02 · SPECIMEN COLLECTION</div>
              <h2 className="text-2xl font-bold">보유 표본 컬렉션</h2>
            </div>
            <div className="text-sm text-[#757575] mono-display">
              {visiblePlants.length === plants.length ? `총 ${plants.length}개` : `${visiblePlants.length} / ${plants.length}개`}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="표본 이름 검색..." className="nv-input w-full pl-9" style={{ height: 40, padding: '8px 12px 8px 36px' }} />
            </div>
            <div className="flex gap-2">
              {(['all', 'favorites', 'mutant'] as const).map((f) => (
                <button key={f} onClick={() => setFilterMode(f)} className="nv-pill" style={{ backgroundColor: filterMode === f ? '#000000' : 'transparent', color: filterMode === f ? '#ffffff' : '#000000', border: filterMode === f ? '1px solid #000000' : '1px solid transparent' }}>
                  {f === 'all' ? '전체' : f === 'favorites' ? '★ 즐겨찾기' : '돌연변이'}
                </button>
              ))}
            </div>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as never)} className="nv-input" style={{ height: 40, padding: '8px 12px', fontSize: 13, minWidth: 160 }}>
              <option value="newest">최신순</option>
              <option value="oldest">오래된순</option>
              <option value="generation">세대순 (높은 순)</option>
              <option value="deformity">기형도순 (높은 순)</option>
              <option value="favorites">즐겨찾기 우선</option>
            </select>
          </div>
        </div>

        {visiblePlants.length === 0 ? (
          <div className="nv-card p-16 text-center" style={{ borderRadius: '2px' }}>
            <div className="nv-corner-square" />
            <Search className="w-10 h-10 text-[#898989] mx-auto mb-4" />
            <div className="text-base font-bold mb-2">검색 결과가 없습니다</div>
            <div className="text-sm text-[#757575]">{filterMode === 'favorites' ? '즐겨찾기한 표본이 없습니다. 표본 카드의 ★ 버튼으로 추가하세요.' : searchQuery ? `"${searchQuery}"과(와) 일치하는 표본이 없습니다.` : '필터 조건에 맞는 표본이 없습니다.'}</div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {visiblePlants.map((plant) => {
              const isSlot1 = selectedPlant1?.id === plant.id;
              const isSlot2 = selectedPlant2?.id === plant.id;
              const isFav = favorites.isFavorite(plant.id);
              return (
                <div key={plant.id} className="relative group">
                  <PlantCard plant={plant} selected={isSlot1 || isSlot2} onClick={() => selectPlant(plant)} label={isSlot1 ? 'PARENT A' : isSlot2 ? 'PARENT B' : undefined} isFavorite={isFav} onToggleFavorite={favorites.toggle} onDelete={deletePlant} onScreenshot={handleScreenshot} />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function EmptySlot() {
  return (
    <div className="h-[420px] border-2 border-dashed border-[#cccccc] flex flex-col items-center justify-center" style={{ borderRadius: '2px' }}>
      <div className="w-12 h-12 mb-3 flex items-center justify-center" style={{ backgroundColor: '#f7f7f7', borderRadius: '2px' }}>
        <DnaIcon className="w-6 h-6 text-[#898989]" />
      </div>
      <div className="text-sm font-bold text-[#1a1a1a]">표본을 선택하세요</div>
      <div className="text-xs text-[#757575] mt-1">아래 컬렉션에서 클릭</div>
    </div>
  );
}

function LastResultCard({ result, onInspect, onMutate }: { result: BreedingResult; onInspect: (p: Plant) => void; onMutate: (p: Plant) => void }) {
  return (
    <section>
      <div className="nv-card-dark p-8 md:p-12 relative">
        <div className="nv-corner-square" />
        <div className="nv-corner-square-br" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <div className="nv-eyebrow mb-2" style={{ color: '#76b900' }}>NEW SPECIMEN</div>
            <h2 className="text-3xl font-bold mb-2 leading-tight">{result.offspring.name}</h2>
            <div className="text-sm text-white/60 mono-display mb-6">세대 G{result.offspring.generation} · {new Date(result.offspring.createdAt).toLocaleTimeString('ko-KR')}</div>
            <div className="space-y-3 pt-6 border-t border-[#5e5e5e]">
              <div className="flex items-center justify-between"><span className="text-xs uppercase font-bold tracking-wide text-white/50">돌연변이 유전자</span><span className="mono-display text-sm font-bold text-[#ef9100]">{result.mutations.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-xs uppercase font-bold tracking-wide text-white/50">우성 유전자</span><span className="mono-display text-sm font-bold text-[#76b900]">{result.dominantGenes.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-xs uppercase font-bold tracking-wide text-white/50">열성 유전자</span><span className="mono-display text-sm font-bold text-white">{result.recessiveGenes.length}</span></div>
              <div className="flex items-center justify-between pt-2 border-t border-[#5e5e5e]"><span className="text-xs uppercase font-bold tracking-wide text-white/50">기형 지수</span><span className="mono-display text-lg font-bold text-[#e52020]">{Math.round(calculateDeformityScore(result.offspring.dna) * 100)}%</span></div>
            </div>
            <div className="flex gap-2 mt-6">
              <button onClick={() => onInspect(result.offspring)} className="nv-btn nv-btn-primary">DNA 분석</button>
              <button onClick={() => onMutate(result.offspring)} className="nv-btn nv-btn-outline-on-dark"><FlaskConical className="w-4 h-4" /> 돌연변이화</button>
            </div>
          </div>
          <div className="lg:col-span-4 flex items-center justify-center">
            <PlantCanvas plant={result.offspring} width={280} height={360} animate />
          </div>
          <div className="lg:col-span-3">
            <div className="nv-eyebrow mb-3 text-[10px]" style={{ color: '#76b900' }}>MUTATIONS</div>
            <div className="space-y-1 max-h-[360px] overflow-y-auto">
              {result.mutations.slice(0, 30).map((key, i) => (
                <div key={i} className="flex items-center justify-between text-[11px] py-1 border-b border-[#5e5e5e]"><span className="font-mono text-white/80 truncate">{key}</span><span className="mono-display font-bold text-[#ef9100]">MUT</span></div>
              ))}
              {result.mutations.length > 30 && <div className="text-[10px] text-white/40 mt-2 uppercase">+{result.mutations.length - 30} MORE</div>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
