import { useState, useMemo } from 'react';
import { Dna as DnaIcon } from 'lucide-react';
import { Plant } from '@/types';
import PlantCard from '@/components/PlantCard';
import PlantCanvas from '@/components/PlantCanvas';
import DnaVisualizer from '@/components/DnaVisualizer';
import DnaFingerprint from '@/components/DnaFingerprint';
import Pedigree from '@/components/Pedigree';
import { usePlantStore } from '@/stores/usePlantStore';

export default function DnaView() {
  const plants = usePlantStore((s) => s.plants);
  const inspected = usePlantStore((s) => s.inspectedPlant);
  const lastResult = usePlantStore((s) => s.lastResult);
  const history = usePlantStore((s) => s.history);
  const setInspected = usePlantStore((s) => s.setInspectedPlant);
  const toggleLock = usePlantStore((s) => s.toggleLockGene);
  const addPlant = usePlantStore((s) => s.addPlant);

  const [compare, setCompare] = useState<Plant | null>(null);
  const target = inspected || lastResult?.offspring;

  const allPlants = useMemo(() => {
    const map = new Map<string, Plant>();
    plants.forEach((p) => map.set(p.id, p));
    history.forEach((h) => { if (h.offspring) map.set(h.offspring.id, h.offspring); });
    return Array.from(map.values());
  }, [plants, history]);

  const handleAddPlant = (p: Plant) => {
    if (plants.some((x) => x.id === p.id)) return;
    addPlant({ ...p, growthProgress: 1.0 });
  };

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
            <p className="text-sm text-[#757575] max-w-md mx-auto">현재 보관 중인 식물 리스트입니다. 분석할 식물을 클릭하면 계통수와 유전자 지도를 즉시 볼 수 있습니다.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {plants.map((plant) => (
              <div key={plant.id} onClick={() => setInspected(plant)} className="cursor-pointer hover:scale-[1.02] transition-transform duration-150">
                <PlantCard plant={plant} variant="compact" showDetails={false} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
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
              <div className="text-[10px] uppercase font-bold text-[#757575] text-center mt-3">120개 유전자 · 7 카테고리</div>
            </div>
            <div className="nv-card p-6">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">비교 대상 선택</div>
              <select value={compare?.id || ''} onChange={(e) => { const p = plants.find((p) => p.id === e.target.value); setCompare(p || null); }} className="nv-input w-full">
                <option value="">— 선택 안함 —</option>
                {plants.filter((p) => p.id !== target.id).map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="lg:col-span-8">
            <div className="nv-card p-8">
              <div className="nv-corner-square" />
              <div className="nv-eyebrow mb-3">GENETIC MAP</div>
              <h3 className="text-xl font-bold mb-6">DNA 파라미터 전체 맵</h3>
              <DnaVisualizer dna={target.dna} compareDna={compare?.dna} highlightKeys={lastResult?.offspring.id === target.id ? lastResult?.mutations : []} lockedGenes={target.lockedGenes || []} onToggleLock={(key: string) => toggleLock(target.id, key)} />
            </div>
            {compare && (
              <div className="nv-card p-8 mt-6">
                <div className="nv-corner-square" />
                <div className="nv-eyebrow mb-3">COMPARISON</div>
                <h3 className="text-xl font-bold mb-1">{compare.name}</h3>
                <div className="text-xs text-[#757575] mb-6 mono-display">세대 G{compare.generation}</div>
                <div className="grid grid-cols-2 gap-6 items-center">
                  <div className="flex justify-center"><DnaFingerprint dna={target.dna} size={180} label={target.name} /></div>
                  <div className="flex justify-center"><DnaFingerprint dna={compare.dna} size={180} label={compare.name} /></div>
                </div>
              </div>
            )}
            <div className="mt-6">
              <Pedigree plant={target} allPlants={allPlants} activePlants={plants} maxGenerations={3} onSelect={(p: Plant) => { setInspected(p); setCompare(null); }} onReconstitute={handleAddPlant} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
