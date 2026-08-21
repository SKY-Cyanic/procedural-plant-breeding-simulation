import { DNA, DnaKey } from '../types';
import { DNA_KEYS } from '../dna';

interface DnaFingerprintProps {
  dna: DNA;
  size?: number;
  label?: string;
}

/**
 * NVIDIA-design DNA fingerprint visualization.
 * Renders a polar heatmap where each of 120+ genes is a radial segment.
 * Color intensity = gene value. Category determines hue.
 * All monochrome + NVIDIA Green accent.
 */
export default function DnaFingerprint({ dna, size = 180, label }: DnaFingerprintProps) {
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 4;
  const rInner = size / 2 - 28;
  const geneCount = DNA_KEYS.length;

  // Category colors — monochrome except NV green accent
  const getCategoryShade = (key: DnaKey, value: number): string => {
    if (key.startsWith('stem')) {
      const v = 80 + value * 120;
      return `rgb(${v}, ${v * 0.85}, ${v * 0.7})`;
    }
    if (key.startsWith('branch')) {
      const v = 70 + value * 130;
      return `rgb(${v * 0.8}, ${v}, ${v * 0.85})`;
    }
    if (key.startsWith('leaf')) {
      const v = 60 + value * 150;
      return `rgb(${v * 0.55}, ${v}, ${v * 0.6})`;
    }
    if (key.startsWith('flower')) {
      const v = 80 + value * 140;
      return `rgb(${v}, ${v * 0.5}, ${v * 0.6})`;
    }
    if (key.startsWith('root')) {
      const v = 60 + value * 120;
      return `rgb(${v}, ${v * 0.7}, ${v * 0.45})`;
    }
    if ([
      'mutationRate', 'asymmetry', 'hypertrophy', 'atrophy', 'fasciation',
      'proliferation', 'variegation', 'tumorGrowth', 'parasiticTendency',
      'bioluminescence', 'crystalFormation', 'slimeProduction',
      'eyeFormation', 'mouthFormation', 'brainLike'
    ].includes(key)) {
      // Deformity genes → NV green accent
      const intensity = 0.3 + value * 0.7;
      return `rgba(118, 185, 0, ${intensity})`;
    }
    // Growth genes → muted gray
    const v = 100 + value * 100;
    return `rgb(${v}, ${v}, ${v})`;
  };

  return (
    <div className="relative inline-block">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#cccccc" strokeWidth="0.5" />
        <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#cccccc" strokeWidth="0.5" />
        
        {/* Gene segments */}
        {DNA_KEYS.map((key, i) => {
          const a0 = (i / geneCount) * Math.PI * 2 - Math.PI / 2;
          const a1 = ((i + 1) / geneCount) * Math.PI * 2 - Math.PI / 2;
          
          const x0i = cx + Math.cos(a0) * rInner;
          const y0i = cy + Math.sin(a0) * rInner;
          const x1i = cx + Math.cos(a1) * rInner;
          const y1i = cy + Math.sin(a1) * rInner;

          const value = dna[key];
          // Gene value also determines radial thickness
          const rMid = rInner + (rOuter - rInner) * (0.3 + value * 0.7);
          const x0m = cx + Math.cos(a0) * rMid;
          const y0m = cy + Math.sin(a0) * rMid;
          const x1m = cx + Math.cos(a1) * rMid;
          const y1m = cy + Math.sin(a1) * rMid;

          const d = `M ${x0i} ${y0i} L ${x0m} ${y0m} L ${x1m} ${y1m} L ${x1i} ${y1i} Z`;
          
          return (
            <path
              key={key}
              d={d}
              fill={getCategoryShade(key, value)}
              stroke="none"
            >
              <title>{`${key}: ${Math.round(value * 100)}`}</title>
            </path>
          );
        })}

        {/* Inner label */}
        <text 
          x={cx} 
          y={cy - 4} 
          textAnchor="middle" 
          fontFamily="Inter, sans-serif"
          fontSize="10"
          fontWeight="700"
          fill="#1a1a1a"
          letterSpacing="0"
        >
          DNA
        </text>
        <text 
          x={cx} 
          y={cy + 8} 
          textAnchor="middle" 
          fontFamily="JetBrains Mono, monospace"
          fontSize="9"
          fill="#757575"
        >
          {geneCount} GENES
        </text>

        {/* Outer tick marks every 20 genes */}
        {Array.from({ length: Math.floor(geneCount / 20) }).map((_, i) => {
          const a = (i * 20 / geneCount) * Math.PI * 2 - Math.PI / 2;
          const x1 = cx + Math.cos(a) * (rOuter + 2);
          const y1 = cy + Math.sin(a) * (rOuter + 2);
          const x2 = cx + Math.cos(a) * (rOuter - 3);
          const y2 = cy + Math.sin(a) * (rOuter - 3);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5e5e5e" strokeWidth="1" />;
        })}
      </svg>

      {label && (
        <div className="absolute -bottom-5 left-0 right-0 text-center text-[10px] font-bold uppercase tracking-wide text-[#1a1a1a] truncate">
          {label}
        </div>
      )}
    </div>
  );
}
