import { useState, useMemo } from 'react';
import { DNA, DnaKey } from '../types';
import { DNA_KEYS, DOMINANT_GENES } from '../dna';
import { Sliders, RotateCcw, Save } from 'lucide-react';

interface GeneEditorProps {
  dna: DNA;
  onChange: (updatedDna: DNA) => void;
  onSave?: () => void;
}

const CATEGORIES: { key: string; label: string; prefix: string[] }[] = [
  { key: 'stem', label: '줄기 (STEM)', prefix: ['stem'] },
  { key: 'branch', label: '가지 (BRANCH)', prefix: ['branch'] },
  { key: 'leaf', label: '잎 (LEAF)', prefix: ['leaf'] },
  { key: 'flower', label: '꽃 (FLOWER)', prefix: ['flower'] },
  { key: 'root', label: '뿌리 (ROOT)', prefix: ['root'] },
  { key: 'deformity', label: '기형 (DEFORMITY)', prefix: ['mutationRate', 'asymmetry', 'hypertrophy', 'atrophy', 'fasciation', 'proliferation', 'variegation', 'tumorGrowth', 'parasiticTendency', 'bioluminescence', 'crystalFormation', 'slimeProduction', 'eyeFormation', 'mouthFormation', 'brainLike'] },
  { key: 'growth', label: '성장 (GROWTH)', prefix: ['growthSpeed', 'apicalDominance', 'phototropism', 'gravitropism', 'thigmotropism', 'circadianRhythm', 'dormancy', 'senescence', 'regeneration', 'longevity'] },
];

export default function GeneEditor({ dna, onChange, onSave }: GeneEditorProps) {
  const [activeCategory, setActiveCategory] = useState('deformity');
  const [originalDna] = useState<DNA>(dna);

  const categoryGenes = useMemo(() => {
    const cat = CATEGORIES.find(c => c.key === activeCategory);
    if (!cat) return [];
    return DNA_KEYS.filter(k => {
      if (activeCategory === 'deformity') {
        return cat.prefix.includes(k);
      }
      if (activeCategory === 'growth') {
        return cat.prefix.includes(k);
      }
      return cat.prefix.some(p => k.startsWith(p));
    });
  }, [activeCategory]);

  const handleChange = (key: DnaKey, value: number) => {
    onChange({ ...dna, [key]: value });
  };

  const handleReset = () => {
    onChange(originalDna);
  };

  const handleMaximize = (key: DnaKey) => {
    onChange({ ...dna, [key]: 1 });
  };

  const handleZero = (key: DnaKey) => {
    onChange({ ...dna, [key]: 0 });
  };

  const handleRandomizeCategory = () => {
    const updated = { ...dna };
    categoryGenes.forEach(key => {
      updated[key] = Math.random();
    });
    onChange(updated);
  };

  return (
    <div className="nv-card p-6">
      <div className="nv-corner-square" />
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Sliders className="w-5 h-5 text-[#76b900]" />
          <h3 className="text-xl font-bold text-[#000000]">유전자 편집기</h3>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleRandomizeCategory} className="nv-btn nv-btn-outline text-xs">
            무작위화
          </button>
          <button onClick={handleReset} className="nv-btn nv-btn-outline text-xs">
            <RotateCcw className="w-3.5 h-3.5" />
            초기화
          </button>
          {onSave && (
            <button onClick={onSave} className="nv-btn nv-btn-primary text-xs">
              <Save className="w-3.5 h-3.5" />
              저장
            </button>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b border-[#cccccc]">
        {CATEGORIES.map(cat => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`nv-pill ${activeCategory === cat.key ? 'nv-pill-active' : ''}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Gene sliders */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {categoryGenes.map(key => {
          const value = dna[key];
          const isDominant = DOMINANT_GENES.includes(key);
          
          return (
            <div key={key} className="group">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span 
                    className={`w-2 h-2 ${isDominant ? 'bg-[#76b900]' : 'bg-[#898989]'}`}
                    style={{ borderRadius: '2px' }}
                  />
                  <span className="text-sm font-mono text-[#1a1a1a]">{key}</span>
                  {isDominant && (
                    <span className="text-[10px] font-bold uppercase text-[#76b900]">우성</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleZero(key)}
                    className="text-[10px] text-[#757575] hover:text-[#000000] font-mono"
                  >
                    0
                  </button>
                  <span className="mono-display text-sm text-[#000000] w-12 text-right">
                    {Math.round(value * 100)}%
                  </span>
                  <button
                    onClick={() => handleMaximize(key)}
                    className="text-[10px] text-[#757575] hover:text-[#76b900] font-mono"
                  >
                    MAX
                  </button>
                </div>
              </div>
              <div className="relative h-6 group">
                <div className="absolute inset-x-0 top-1/2 h-1 bg-[#f7f7f7] border border-[#cccccc]" style={{ borderRadius: '2px', transform: 'translateY(-50%)' }}>
                  <div 
                    className={`h-full ${isDominant ? 'bg-[#76b900]' : 'bg-[#5e5e5e]'}`}
                    style={{ width: `${value * 100}%`, borderRadius: '2px 0 0 2px' }}
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={value}
                  onChange={(e) => handleChange(key, parseFloat(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                />
                <div 
                  className="absolute top-1/2 w-3 h-3 bg-[#000000] border border-[#76b900] pointer-events-none"
                  style={{ 
                    left: `calc(${value * 100}% - 6px)`, 
                    transform: 'translateY(-50%)',
                    borderRadius: '2px'
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-[#cccccc] text-[11px] text-[#757575] uppercase font-bold">
        활성 카테고리: {categoryGenes.length} 유전자 · 총 {DNA_KEYS.length}개 파라미터
      </div>
    </div>
  );
}
