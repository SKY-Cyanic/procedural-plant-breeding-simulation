import { useState, useMemo } from 'react';
import { Lightbulb, Target } from 'lucide-react';
import { DnaKey } from '@/types';
import { DNA_KEYS } from '@/dna';
import { usePlantStore } from '@/stores/usePlantStore';
import { recommendPairs } from '@/ai/recommender';
import PlantCanvas from './PlantCanvas';

export default function BreedRecommender() {
  const plants = usePlantStore((s) => s.plants);
  const setSelected1 = usePlantStore((s) => s.setSelectedPlant1);
  const setSelected2 = usePlantStore((s) => s.setSelectedPlant2);
  const [gene, setGene] = useState<DnaKey>('bioluminescence');
  const [direction, setDirection] = useState<'max' | 'min'>('max');

  const recs = useMemo(() => recommendPairs(plants, { gene, direction }, 3), [plants, gene, direction]);

  if (plants.length < 2) return null;

  return (
    <div className="nv-card p-6">
      <div className="nv-corner-square" />
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="w-4 h-4 text-[#76b900]" />
        <div className="nv-eyebrow">AI BREED RECOMMENDER</div>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <select value={gene} onChange={(e) => setGene(e.target.value as DnaKey)} className="nv-input" style={{ height: 36, fontSize: 12, minWidth: 180 }}>
          {DNA_KEYS.map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        <select value={direction} onChange={(e) => setDirection(e.target.value as 'max' | 'min')} className="nv-input" style={{ height: 36, fontSize: 12 }}>
          <option value="max">극대화 (MAX)</option>
          <option value="min">극소화 (MIN)</option>
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {recs.map((r, idx) => (
          <button
            key={`${r.parent1.id}-${r.parent2.id}`}
            onClick={() => { setSelected1(r.parent1); setSelected2(r.parent2); }}
            className="text-left nv-card p-3 hover:border-[#76b900] transition-colors"
            style={{ borderRadius: '2px' }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#76b900] mb-2">추천 #{idx + 1} · SCORE {r.score.toFixed(2)}</div>
            <div className="flex gap-2 mb-2">
              <div className="w-14 h-14 bg-[#f7f7f7] flex items-center justify-center"><PlantCanvas plant={r.parent1} width={48} height={48} animate={false} thumbnail /></div>
              <div className="w-14 h-14 bg-[#f7f7f7] flex items-center justify-center"><PlantCanvas plant={r.parent2} width={48} height={48} animate={false} thumbnail /></div>
            </div>
            <div className="text-xs font-bold truncate">{r.parent1.name} × {r.parent2.name}</div>
            <div className="text-[10px] text-[#757575] mt-1 flex items-center gap-1"><Target className="w-3 h-3" />{r.reason}</div>
            <div className="text-[10px] mono-display mt-1 text-[#1a1a1a]">예상 적합도 {Math.round(r.expectedFitness * 100)}% · 기형 {Math.round(r.expectedDeformity * 100)}%</div>
          </button>
        ))}
      </div>
    </div>
  );
}
