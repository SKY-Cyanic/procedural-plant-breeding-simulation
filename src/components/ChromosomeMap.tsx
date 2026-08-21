import { useState } from 'react';
import { DNA, DnaKey } from '../types';
import { DOMINANT_GENES } from '../dna';

// 120 genes grouped into 7 chromosomes
export const CHROMOSOMES: { name: string; label: string; color: string; genes: DnaKey[] }[] = [
  {
    name: 'Chr 1',
    label: '줄기 (STEM)',
    color: '#ff3b30',
    genes: [
      'stemHeight', 'stemBaseWidth', 'stemTaper', 'stemTwist', 'stemSegments',
      'stemElasticity', 'stemWaviness', 'stemThicknessVar', 'stemBarkTexture',
      'stemColorR', 'stemColorG', 'stemColorB', 'stemNodeSpacing', 'stemNodeSwelling',
      'stemHollow', 'stemSpineDensity', 'stemSpineLength', 'stemSegmentCurve',
      'stemGravityBend', 'stemAerialRoot'
    ]
  },
  {
    name: 'Chr 2',
    label: '가지 (BRANCH)',
    color: '#ff9500',
    genes: [
      'branchCount', 'branchAngle', 'branchDepth', 'branchLengthRatio', 'branchThicknessRatio',
      'branchSymmetry', 'branchUpwardBias', 'branchDroop', 'branchSpiral', 'branchAlternate',
      'branchClustering', 'branchRegrowth', 'branchForkAngle', 'branchForkRatio',
      'branchBackbone', 'branchLateral', 'branchTerminal', 'branchSuckering',
      'branchDieback', 'branchCorkiness'
    ]
  },
  {
    name: 'Chr 3',
    label: '잎 (LEAF)',
    color: '#4cd964',
    genes: [
      'leafSize', 'leafShape', 'leafTipPoint', 'leafBaseShape', 'leafMargin',
      'leafTeethSize', 'leafTeethSharpness', 'leafVeinPattern', 'leafVeinProminence',
      'leafSurface', 'leafColorR', 'leafColorG', 'leafColorB', 'leafChlorophyll',
      'leafOpacity', 'leafArrangement', 'leafDensity', 'leafFolding', 'leafWaxiness',
      'leafHairs', 'leafTendril', 'leafFractalDepth', 'leafFractalAngle', 'leafLobing',
      'leafLobeDepth', 'leafFleshy'
    ]
  },
  {
    name: 'Chr 4',
    label: '꽃 (FLOWER)',
    color: '#ff2d55',
    genes: [
      'flowerPresence', 'flowerSize', 'flowerPetalCount', 'flowerPetalShape',
      'flowerPetalLength', 'flowerPetalWidth', 'flowerPetalCurve', 'flowerPetalTwist',
      'flowerSymmetry', 'flowerColorR', 'flowerColorG', 'flowerColorB',
      'flowerCenterSize', 'flowerCenterColorR', 'flowerCenterColorG', 'flowerCenterColorB',
      'flowerTeeth', 'flowerTeethSize', 'flowerNectarSpur', 'flowerStench'
    ]
  },
  {
    name: 'Chr 5',
    label: '뿌리 (ROOT)',
    color: '#8b572a',
    genes: [
      'rootDepth', 'rootSpread', 'rootBranching', 'rootThickness', 'rootHairDensity',
      'rootNodules', 'rootColorR', 'rootColorG', 'rootColorB', 'rootAerial'
    ]
  },
  {
    name: 'Chr 6',
    label: '변종/기형 (DEFORMITY)',
    color: '#af52de',
    genes: [
      'mutationRate', 'asymmetry', 'hypertrophy', 'atrophy', 'fasciation',
      'proliferation', 'variegation', 'tumorGrowth', 'parasiticTendency',
      'bioluminescence', 'crystalFormation', 'slimeProduction', 'eyeFormation',
      'mouthFormation', 'brainLike'
    ]
  },
  {
    name: 'Chr 7',
    label: '성장/수명 (GROWTH)',
    color: '#5ac8fa',
    genes: [
      'growthSpeed', 'apicalDominance', 'phototropism', 'gravitropism', 'thigmotropism',
      'circadianRhythm', 'dormancy', 'senescence', 'regeneration', 'longevity'
    ]
  }
];

interface ChromosomeMapProps {
  dna1: DNA;
  dna2?: DNA;
  title1?: string;
  title2?: string;
}

export default function ChromosomeMap({ dna1, dna2, title1 = "개체 A", title2 = "개체 B" }: ChromosomeMapProps) {
  const [hoveredGene, setHoveredGene] = useState<{
    key: DnaKey;
    val1: number;
    val2?: number;
    category: string;
    dominant: boolean;
  } | null>(null);

  const getIntensityColor = (val: number, baseColor: string) => {
    return `rgba(${hexToRgb(baseColor)}, ${0.15 + val * 0.85})`;
  };

  const hexToRgb = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  };

  return (
    <div className="bg-[#0a0a0f] border border-[#5e5e5e] p-6 text-white" style={{ borderRadius: '2px' }}>
      <div className="flex justify-between items-center mb-6 border-b border-white/20 pb-4">
        <div>
          <h4 className="text-sm font-bold font-mono tracking-wider uppercase text-[#76b900]">Chromosome Genome Map</h4>
          <p className="text-[11px] text-white/50">120개 유전자를 7쌍의 염색체 지도로 분석한 구조도입니다.</p>
        </div>
        {dna2 && (
          <div className="flex gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-cyan-500 inline-block rounded-sm"></span> {title1}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-pink-500 inline-block rounded-sm"></span> {title2}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-7 gap-4 min-h-[300px]">
        {CHROMOSOMES.map((chr) => {
          const geneCount = chr.genes.length;
          
          return (
            <div key={chr.name} className="flex flex-col items-center bg-black/40 border border-white/5 p-2 rounded-sm relative">
              <span className="text-xs font-bold font-mono text-[#76b900]">{chr.name}</span>
              <span className="text-[9px] text-white/60 mb-3 truncate max-w-full">{chr.label}</span>

              <svg width="60" height="280" className="overflow-visible">
                <defs>
                  <linearGradient id={`grad-${chr.name}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1a1a24" />
                    <stop offset="50%" stopColor="#2c2c3d" />
                    <stop offset="100%" stopColor="#1a1a24" />
                  </linearGradient>
                </defs>

                {!dna2 ? (
                  <g>
                    <rect 
                      x="18" 
                      y="10" 
                      width="24" 
                      height="250" 
                      rx="12" 
                      fill={`url(#grad-${chr.name})`}
                      stroke="rgba(255,255,255,0.15)"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="30" cy="130" rx="14" ry="8" fill="#000000" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />

                    {chr.genes.map((gene, idx) => {
                      const val1 = dna1[gene];
                      const isDominant = DOMINANT_GENES.includes(gene);
                      
                      const yPos = 18 + (idx / (geneCount - 1)) * 230;
                      const adjustedY = Math.abs(yPos - 130) < 10 ? (yPos < 130 ? yPos - 5 : yPos + 5) : yPos;

                      return (
                        <g 
                          key={gene}
                          className="cursor-pointer group/stripe"
                          onMouseEnter={() => setHoveredGene({ key: gene, val1, category: chr.label, dominant: isDominant })}
                          onMouseLeave={() => setHoveredGene(null)}
                        >
                          <rect 
                            x="19" 
                            y={adjustedY} 
                            width="22" 
                            height="4" 
                            fill={getIntensityColor(val1, chr.color)}
                            className="transition-all hover:stroke-white hover:stroke-[1.5]"
                          />
                          {isDominant && (
                            <circle cx="15" cy={adjustedY + 2} r="1.5" fill="#76b900" />
                          )}
                        </g>
                      );
                    })}
                  </g>
                ) : (
                  <g>
                    <rect 
                      x="6" 
                      y="10" 
                      width="18" 
                      height="250" 
                      rx="9" 
                      fill="url(#grad-comparison)"
                      stroke="rgba(6, 182, 212, 0.4)"
                      strokeWidth="1"
                    />

                    <rect 
                      x="36" 
                      y="10" 
                      width="18" 
                      height="250" 
                      rx="9" 
                      fill="url(#grad-comparison)"
                      stroke="rgba(236, 72, 153, 0.4)"
                      strokeWidth="1"
                    />
                    
                    <ellipse cx="30" cy="130" rx="20" ry="6" fill="#000000" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />

                    {chr.genes.map((gene, idx) => {
                      const val1 = dna1[gene];
                      const val2 = dna2[gene];
                      const isDominant = DOMINANT_GENES.includes(gene);
                      const isDifferent = Math.abs(val1 - val2) > 0.15;
                      
                      const yPos = 18 + (idx / (geneCount - 1)) * 230;
                      const adjustedY = Math.abs(yPos - 130) < 10 ? (yPos < 130 ? yPos - 5 : yPos + 5) : yPos;

                      return (
                        <g 
                          key={gene}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredGene({ key: gene, val1, val2, category: chr.label, dominant: isDominant })}
                          onMouseLeave={() => setHoveredGene(null)}
                        >
                          <rect 
                            x="7" 
                            y={adjustedY} 
                            width="16" 
                            height="4" 
                            fill={getIntensityColor(val1, chr.color)}
                            className="hover:stroke-white"
                          />
                          <rect 
                            x="37" 
                            y={adjustedY} 
                            width="16" 
                            height="4" 
                            fill={getIntensityColor(val2, chr.color)}
                            className="hover:stroke-white"
                          />
                          {isDifferent && (
                            <line 
                              x1="23" 
                              y1={adjustedY + 2} 
                              x2="37" 
                              y2={adjustedY + 2} 
                              stroke="rgba(239, 145, 0, 0.7)" 
                              strokeWidth="1"
                              strokeDasharray="2,1"
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>
                )}
              </svg>
            </div>
          );
        })}
      </div>

      <div className="mt-6 bg-black/60 border border-white/10 p-4 min-h-[72px] flex items-center justify-between">
        {hoveredGene ? (
          <div className="w-full flex justify-between items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-[#76b900]">{hoveredGene.key}</span>
                <span className="text-[10px] text-white/40 bg-white/10 px-1.5 py-0.5 rounded-sm">{hoveredGene.category}</span>
                {hoveredGene.dominant && (
                  <span className="text-[9px] text-black bg-[#76b900] font-bold px-1.5 rounded-sm">DOMINANT 우성</span>
                )}
              </div>
              <p className="text-[11px] text-white/60 mt-1">마우스 오버 유전자의 발현 정보를 출력합니다.</p>
            </div>
            
            <div className="flex gap-6 text-right font-mono">
              <div>
                <span className="text-[9px] block text-cyan-400 font-bold">INDIVIDUAL A</span>
                <span className="text-lg font-bold">{Math.round(hoveredGene.val1 * 100)}%</span>
              </div>
              {hoveredGene.val2 !== undefined && (
                <div>
                  <span className="text-[9px] block text-pink-400 font-bold">INDIVIDUAL B</span>
                  <span className="text-lg font-bold">{Math.round(hoveredGene.val2 * 100)}%</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center w-full text-xs text-white/40">
            염색체 지도의 밴드 위에 마우스를 올리면 각 유전자의 상세 형질 및 수치가 상세 출력됩니다.
          </div>
        )}
      </div>
      
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="grad-comparison" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1a1a24" />
            <stop offset="50%" stopColor="#2c2c3d" />
            <stop offset="100%" stopColor="#1a1a24" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
