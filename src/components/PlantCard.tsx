import { memo } from 'react';
import { Plant } from '../types';
import { calculateDeformityScore } from '../genetics';
import PlantCanvas from './PlantCanvas';
import { AlertTriangle, GitBranch, Star, ImageDown, Trash2 } from 'lucide-react';

interface PlantCardProps {
  plant: Plant;
  selected?: boolean;
  onClick?: () => void;
  label?: string;
  showDetails?: boolean;
  variant?: 'default' | 'dark' | 'compact';
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onDelete?: (id: string) => void;
  onScreenshot?: (plant: Plant) => void;
}

const PlantCard = memo(function PlantCard({ 
  plant, 
  selected = false, 
  onClick, 
  label,
  showDetails = true,
  variant = 'default',
  isFavorite = false,
  onToggleFavorite,
  onDelete,
  onScreenshot,
}: PlantCardProps) {
  const deformityScore = calculateDeformityScore(plant.dna);
  const isExtreme = deformityScore > 0.4;
  const isModerate = deformityScore > 0.2;

  const isDark = variant === 'dark';

  return (
    <div
      onClick={onClick}
      className={`
        relative cursor-pointer transition-all duration-100
        ${isDark 
          ? 'nv-card-dark bg-[#000000]' 
          : 'nv-card bg-[#ffffff]'
        }
        ${selected 
          ? isDark 
            ? 'border-[#76b900] border-2' 
            : 'border-[#76b900] border-2 shadow-none'
          : ''
        }
        hover:opacity-95
      `}
      style={{ borderRadius: '2px' }}
    >
      {/* NVIDIA corner square */}
      <div className="nv-corner-square" />
      
      {/* Label badge (top-left, below corner square) */}
      {label && (
        <div 
          className="absolute top-5 left-3 z-10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide"
          style={{ 
            backgroundColor: '#000000', 
            color: '#76b900',
            borderRadius: '2px',
            border: '1px solid #76b900'
          }}
        >
          {label}
        </div>
      )}

      {/* Extreme deformity alert */}
      {isExtreme && (
        <div className="absolute top-2 left-5 z-10 nv-danger-pulse">
          <AlertTriangle className="w-4 h-4" style={{ color: '#ef9100' }} />
        </div>
      )}

      {/* Favorite indicator */}
      {isFavorite && (
        <div 
          className="absolute top-2 right-2 z-10 w-6 h-6 flex items-center justify-center"
          style={{ backgroundColor: '#76b900', borderRadius: '2px' }}
          title="즐겨찾기"
        >
          <Star className="w-3.5 h-3.5" style={{ color: '#000000', fill: '#000000' }} />
        </div>
      )}

      {/* Hover action toolbar */}
      {(onToggleFavorite || onDelete || onScreenshot) && (
        <div 
          className="absolute top-2 right-2 z-20 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{
            pointerEvents: 'auto'
          }}
        >
          {onToggleFavorite && (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(plant.id); }}
              className="p-1.5"
              style={{ 
                backgroundColor: isFavorite ? '#76b900' : 'rgba(0,0,0,0.85)', 
                borderRadius: '2px',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
              title={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
            >
              <Star 
                className="w-3.5 h-3.5" 
                style={{ 
                  color: isFavorite ? '#000000' : '#76b900',
                  fill: isFavorite ? '#000000' : 'none'
                }} 
              />
            </button>
          )}
          {onScreenshot && (
            <button
              onClick={(e) => { e.stopPropagation(); onScreenshot(plant); }}
              className="p-1.5"
              style={{ 
                backgroundColor: 'rgba(0,0,0,0.85)', 
                borderRadius: '2px',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
              title="PNG로 저장"
            >
              <ImageDown className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(plant.id); }}
              className="p-1.5"
              style={{ 
                backgroundColor: 'rgba(0,0,0,0.85)', 
                borderRadius: '2px',
                border: '1px solid rgba(255,255,255,0.2)'
              }}
              title="삭제"
            >
              <Trash2 className="w-3.5 h-3.5" style={{ color: '#e52020' }} />
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col">
        {/* Canvas container */}
        <div 
          className="relative flex items-center justify-center"
          style={{ 
            backgroundColor: isDark ? '#000000' : '#f7f7f7',
            padding: variant === 'compact' ? '8px' : '12px'
          }}
        >
          <PlantCanvas 
            plant={plant} 
            width={variant === 'compact' ? 160 : 220} 
            height={variant === 'compact' ? 200 : 260}
            animate={selected}
            thumbnail={!selected}
          />
        </div>
        
        {showDetails && (
          <div className="p-4 pt-3 space-y-2" style={{ borderTop: isDark ? '1px solid #5e5e5e' : '1px solid #cccccc' }}>
            <div className="flex items-start justify-between gap-2">
              <h3 
                className="text-[15px] font-bold leading-tight truncate flex-1"
                style={{ color: isDark ? '#ffffff' : '#000000' }}
              >
                {plant.name}
              </h3>
              <div className="flex items-center gap-1 flex-shrink-0">
                <GitBranch className="w-3 h-3" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : '#757575' }} />
                <span 
                  className="mono-display text-[11px] font-bold"
                  style={{ color: isDark ? 'rgba(255,255,255,0.7)' : '#1a1a1a' }}
                >
                  G{plant.generation}
                </span>
              </div>
            </div>

            {/* Deformity meter */}
            <div>
              <div 
                className="w-full h-1 overflow-hidden" 
                style={{ 
                  backgroundColor: isDark ? '#1a1a1a' : '#f7f7f7',
                  border: `1px solid ${isDark ? '#5e5e5e' : '#cccccc'}`,
                  borderRadius: '2px'
                }}
              >
                <div 
                  className="h-full transition-all"
                  style={{ 
                    width: `${Math.min(100, deformityScore * 150)}%`,
                    backgroundColor: isExtreme ? '#e52020' : isModerate ? '#df6500' : '#76b900',
                    borderRadius: '2px 0 0 2px'
                  }}
                />
              </div>
              <div className="flex items-center justify-between mt-1">
                <span 
                  className="text-[10px] uppercase font-bold tracking-wide"
                  style={{ color: isDark ? 'rgba(255,255,255,0.5)' : '#757575' }}
                >
                  기형도
                </span>
                <span 
                  className="mono-display text-[10px] font-bold"
                  style={{ 
                    color: isExtreme ? '#e52020' : isModerate ? '#df6500' : '#76b900' 
                  }}
                >
                  {Math.round(deformityScore * 100)}%
                </span>
              </div>
            </div>

            {/* Trait tags */}
            <div className="flex flex-wrap gap-1 pt-1">
              {plant.synergies?.map(syn => {
                const cleanLabel = syn.split(' ')[0];
                const isDanger = syn.includes('만성') || syn.includes('피빛') || syn.includes('종양');
                const isWarning = syn.includes('백화') || syn.includes('가시');
                const isAccent = syn.includes('헬리오스') || syn.includes('냉광') || syn.includes('거인');
                return (
                  <Tag key={syn} label={cleanLabel} danger={isDanger} warning={isWarning} accent={isAccent} />
                );
              })}
              {plant.dna.brainLike > 0.3 && (
                <Tag label="뇌수" danger />
              )}
              {plant.dna.flowerTeeth > 0.3 && (
                <Tag label="이빨꽃" danger />
              )}
              {plant.dna.tumorGrowth > 0.3 && (
                <Tag label="종양" danger />
              )}
              {plant.dna.bioluminescence > 0.3 && (
                <Tag label="발광" accent />
              )}
              {plant.dna.eyeFormation > 0.3 && (
                <Tag label="안구" danger />
              )}
              {plant.dna.mouthFormation > 0.3 && (
                <Tag label="입" danger />
              )}
              {plant.dna.leafFractalDepth > 0.3 && (
                <Tag label="프랙탈" />
              )}
              {plant.dna.mutationRate > 0.5 && (
                <Tag label="돌연변이" warning />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
})

export default PlantCard;

function Tag({ label, danger, warning, accent }: { label: string; danger?: boolean; warning?: boolean; accent?: boolean }) {
  const bg = danger ? '#650b0b' : warning ? '#df6500' : accent ? '#76b900' : '#1a1a1a';
  const color = danger ? '#ffffff' : warning ? '#ffffff' : accent ? '#000000' : '#ffffff';
  
  return (
    <span 
      className="inline-block px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
      style={{ 
        backgroundColor: bg,
        color,
        borderRadius: '2px',
        letterSpacing: '0.02em'
      }}
    >
      {label}
    </span>
  );
}
