import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { DNA, DnaKey } from '../types';
import { DNA_KEYS, DOMINANT_GENES } from '../dna';
import ChromosomeMap from './ChromosomeMap';

interface DnaVisualizerProps {
  dna: DNA;
  highlightKeys?: DnaKey[];
  compareDna?: DNA;
  compact?: boolean;
  lockedGenes?: string[];
  onToggleLock?: (key: string) => void;
}

const CATEGORIES: { key: string; label: string; check: (k: DnaKey) => boolean }[] = [
  { key: 'stem', label: '줄기 · STEM', check: (k) => k.startsWith('stem') },
  { key: 'branch', label: '가지 · BRANCH', check: (k) => k.startsWith('branch') },
  { key: 'leaf', label: '잎 · LEAF', check: (k) => k.startsWith('leaf') },
  { key: 'flower', label: '꽃 · FLOWER', check: (k) => k.startsWith('flower') },
  { key: 'root', label: '뿌리 · ROOT', check: (k) => k.startsWith('root') },
  { key: 'deformity', label: '기형 · DEFORMITY', check: (k) => ['mutationRate', 'asymmetry', 'hypertrophy', 'atrophy', 'fasciation', 'proliferation', 'variegation', 'tumorGrowth', 'parasiticTendency', 'bioluminescence', 'crystalFormation', 'slimeProduction', 'eyeFormation', 'mouthFormation', 'brainLike'].includes(k) },
  { key: 'growth', label: '성장 · GROWTH', check: (k) => ['growthSpeed', 'apicalDominance', 'phototropism', 'gravitropism', 'thigmotropism', 'circadianRhythm', 'dormancy', 'senescence', 'regeneration', 'longevity'].includes(k) },
];

export default function DnaVisualizer({ dna, highlightKeys = [], compareDna, compact = false, lockedGenes = [], onToggleLock }: DnaVisualizerProps) {
  const [viewMode, setViewMode] = useState<'sliders' | 'map'>('sliders');

  if (compact) {
    return (
      <div className="space-y-1">
        {DNA_KEYS.slice(0, 24).map((key) => {
          const value = dna[key];
          const compareValue = compareDna?.[key];
          const diff = compareValue !== undefined ? value - compareValue : 0;
          
          return (
            <div key={key} className="flex items-center gap-2 h-4">
              <div className="w-20 text-[10px] font-mono text-[#757575] truncate">{key}</div>
              <div className="flex-1 h-0.5 bg-[#f7f7f7] border border-[#cccccc] overflow-hidden" style={{ borderRadius: '2px' }}>
                <div 
                  className="h-full bg-[#76b900]"
                  style={{ width: `${value * 100}%` }}
                />
              </div>
              <div className="w-8 text-right text-[10px] font-mono font-bold text-[#000000]">
                {Math.round(value * 100)}
              </div>
              {Math.abs(diff) > 0.05 && (
                <span className={`text-[10px] mono-display font-bold ${diff > 0 ? 'text-[#76b900]' : 'text-[#e52020]'}`}>
                  {diff > 0 ? '↑' : '↓'}{Math.abs(Math.round(diff * 100))}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-[#cccccc] pb-3">
        <button
          onClick={() => setViewMode('sliders')}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all ${
            viewMode === 'sliders' 
              ? 'bg-[#76b900] text-black border border-[#76b900]' 
              : 'bg-neutral-900 border border-[#5e5e5e] text-white hover:bg-neutral-800'
          }`}
          style={{ borderRadius: '2px' }}
        >
          상세 유전자 슬라이더 (Sliders)
        </button>
        <button
          onClick={() => setViewMode('map')}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase transition-all ${
            viewMode === 'map' 
              ? 'bg-[#76b900] text-black border border-[#76b900]' 
              : 'bg-neutral-900 border border-[#5e5e5e] text-white hover:bg-neutral-800'
          }`}
          style={{ borderRadius: '2px' }}
        >
          염색체 지도 분석 (Chromosome Map)
        </button>
      </div>

      {viewMode === 'map' ? (
        <ChromosomeMap dna1={dna} dna2={compareDna} title1="피검사체 A" title2="대조군 B" />
      ) : (
        <div className="space-y-8">
          {CATEGORIES.map(cat => {
            const catKeys = DNA_KEYS.filter(k => cat.check(k));
            const isDeformity = cat.key === 'deformity';
            const avgValue = catKeys.reduce((sum, k) => sum + dna[k], 0) / catKeys.length;
            
            return (
              <div key={cat.key}>
                <div className="flex items-end justify-between mb-3 pb-2 border-b border-[#cccccc]">
                  <div className="flex items-baseline gap-3">
                    <span 
                      className="text-[12px] font-bold uppercase tracking-wide text-[#000000]"
                    >
                      {cat.label}
                    </span>
                    <span className="mono-display text-[10px] text-[#757575]">
                      {catKeys.length} 유전자
                    </span>
                    {isDeformity && avgValue > 0.2 && (
                      <span className="nv-badge nv-badge-danger">
                        위험
                      </span>
                    )}
                  </div>
                  <div className="mono-display text-[11px] font-bold text-[#000000]">
                    AVG {Math.round(avgValue * 100)}%
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                  {catKeys.map(key => {
                    const isDominant = DOMINANT_GENES.includes(key);
                    const isHighlighted = highlightKeys.includes(key);
                    const value = dna[key];
                    const compareValue = compareDna?.[key];
                    const diff = compareValue !== undefined ? value - compareValue : 0;
                    const isLocked = lockedGenes?.includes(key);
                    
                    return (
                      <div 
                        key={key} 
                        className={`flex items-center gap-2 h-6 ${isHighlighted ? 'bg-[#bff230]/20' : ''}`}
                        style={{ 
                          padding: isHighlighted ? '0 4px' : '0',
                          marginLeft: isHighlighted ? '-4px' : '0',
                          marginRight: isHighlighted ? '-4px' : '0',
                          borderRadius: '2px'
                        }}
                      >
                        <div 
                          className="w-1.5 h-1.5 flex-shrink-0" 
                          style={{ 
                            backgroundColor: isDominant ? '#76b900' : '#898989',
                            borderRadius: '2px'
                          }} 
                        />
                        <span className={`text-[11px] font-mono truncate flex-1 ${
                          isHighlighted ? 'text-[#000000] font-bold' : 'text-[#1a1a1a]'
                        }`}>
                          {key}
                        </span>
                        {onToggleLock && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleLock(key);
                            }}
                            className={`p-1 mr-1 rounded-[2px] transition-colors flex-shrink-0 ${
                              isLocked 
                                ? 'bg-[#76b900]/25 text-[#76b900] border border-[#76b900]' 
                                : 'text-neutral-400 hover:text-black hover:bg-neutral-100'
                            }`}
                            title={isLocked ? '유전자 고정 해제 (Locked)' : '유전자 고정하기 (Lock)'}
                            style={{ padding: '2px' }}
                          >
                            {isLocked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3 opacity-40 hover:opacity-100" />
                            )}
                          </button>
                        )}
                        <div 
                          className="w-16 h-0.5 flex-shrink-0 overflow-hidden"
                          style={{
                            backgroundColor: '#f7f7f7',
                            border: '1px solid #cccccc',
                            borderRadius: '2px'
                          }}
                        >
                          <div 
                            className="h-full"
                            style={{ 
                              width: `${value * 100}%`,
                              backgroundColor: isDeformity ? '#76b900' : (isDominant ? '#76b900' : '#1a1a1a')
                            }}
                          />
                        </div>
                        <span className="w-8 text-right mono-display text-[10px] font-bold text-[#000000] flex-shrink-0">
                          {Math.round(value * 100)}
                        </span>
                        {Math.abs(diff) > 0.1 && (
                          <span className={`mono-display text-[9px] font-bold ${diff > 0 ? 'text-[#76b900]' : 'text-[#e52020]'}`}>
                            {diff > 0 ? '+' : ''}{Math.round(diff * 100)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          
          <div className="pt-4 border-t border-[#cccccc] text-[10px] uppercase font-bold tracking-wide text-[#757575]">
            <span className="inline-block w-2 h-2 mr-1.5 align-middle" style={{ backgroundColor: '#76b900', borderRadius: '2px' }} />
            우성 유전자
            <span className="inline-block w-2 h-2 ml-4 mr-1.5 align-middle" style={{ backgroundColor: '#898989', borderRadius: '2px' }} />
            열성 유전자
          </div>
        </div>
      )}
    </div>
  );
}
