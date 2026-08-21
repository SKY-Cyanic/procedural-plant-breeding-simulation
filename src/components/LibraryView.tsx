import { useState, useMemo } from 'react';
import { SEED_PRESETS, SeedPreset } from '../seedLibrary';
import { Sparkles, Plus, Filter } from 'lucide-react';

type CategoryFilter = 'all' | 'mutant' | 'control';

interface LibraryViewProps {
  onGenerate: (preset: SeedPreset) => void;
  onGenerateAll: () => void;
}

export function LibraryView({ onGenerate, onGenerateAll }: LibraryViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return SEED_PRESETS;
    if (filter === 'control') return SEED_PRESETS.filter(p => p.id === 'control-normal');
    return SEED_PRESETS.filter(p => p.id !== 'control-normal');
  }, [filter]);

  return (
    <div className="nv-section space-y-12">
      <div className="border-b border-[#cccccc] pb-6">
        <div className="nv-eyebrow mb-2">SEED LIBRARY · DNA 아카이브</div>
        <h2 className="text-2xl font-bold">시드 라이브러리</h2>
        <p className="text-sm text-[#757575] mt-2 leading-relaxed max-w-2xl">
          검증된 DNA 프리셋 모음입니다. 극단적 기형부터 평범한 대조군까지, 
          프리셋을 클릭하면 동일한 유전적 특성을 가진 새 표본이 컬렉션에 추가됩니다.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button 
            onClick={onGenerateAll}
            className="nv-btn nv-btn-primary"
          >
            <Sparkles className="w-4 h-4" />
            모든 프리셋 한 번에 생성 ({SEED_PRESETS.length}개)
          </button>
          <div className="h-8 w-px bg-[#cccccc]" />
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#757575]" />
            <span className="text-xs uppercase font-bold tracking-wider text-[#757575]">분류</span>
          </div>
          <div className="flex gap-2">
            {[
              { id: 'all' as CategoryFilter, label: '전체', count: SEED_PRESETS.length },
              { id: 'mutant' as CategoryFilter, label: '돌연변이', count: SEED_PRESETS.filter(p => p.id !== 'control-normal').length },
              { id: 'control' as CategoryFilter, label: '대조군', count: 1 },
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`nv-pill ${filter === f.id ? 'nv-pill-active' : ''}`}
                style={{ 
                  backgroundColor: filter === f.id ? '#000000' : 'transparent',
                  color: filter === f.id ? '#ffffff' : '#000000',
                  border: filter === f.id ? '1px solid #000000' : '1px solid transparent'
                }}
              >
                {f.label} <span className="mono-display text-[11px] ml-1">({f.count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(preset => (
          <div key={preset.id} className="nv-card relative group flex flex-col">
            <div className="nv-corner-square" />
            
            <div 
              className="h-32 relative overflow-hidden"
              style={{ 
                backgroundColor: '#000000'
              }}
            >
              <img 
                src={preset.image} 
                alt={preset.nameKr} 
                className="w-full h-full object-cover opacity-75 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
              />
              <div 
                className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider z-10"
                style={{ 
                  backgroundColor: preset.id === 'control-normal' ? '#f7f7f7' : preset.color, 
                  color: '#000000',
                  borderRadius: '2px',
                  border: '1px solid rgba(0,0,0,0.1)'
                }}
              >
                {preset.id === 'control-normal' ? 'CONTROL' : 'MUTANT'}
              </div>
            </div>

            <div className="p-4 border-t border-[#cccccc] flex-1 flex flex-col">
              <div className="text-[10px] mono-display font-bold text-[#757575] mb-1 uppercase tracking-wider">
                {preset.name}
              </div>
              <h3 className="text-base font-bold text-[#000000] mb-2">
                {preset.nameKr}
              </h3>
              <p className="text-xs text-[#757575] mb-4 leading-relaxed flex-1">
                {preset.description}
              </p>
              <button 
                onClick={() => onGenerate(preset)}
                className="nv-btn nv-btn-outline w-full text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                컬렉션에 추가
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
