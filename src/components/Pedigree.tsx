import { useMemo, ReactNode } from 'react';
import { Plant } from '../types';
import PlantCanvas from './PlantCanvas';

interface PedigreeProps {
  plant: Plant;
  allPlants: Plant[]; // active + historical plants
  activePlants: Plant[]; // active plants currently in the seed library
  maxGenerations?: number;
  onSelect?: (p: Plant) => void;
  onReconstitute?: (p: Plant) => void; // 복구 콜백
}

interface PedigreeNode {
  plant: Plant | null;
  children: [PedigreeNode | null, PedigreeNode | null];
  depth: number;
}

/**
 * Pedigree (계통수) visualization.
 * 
 * Shows up to N generations of ancestors for a given plant,
 * arranged in a standard genealogy layout:
 * - Selected plant at bottom center
 * - Parents above
 * - Grandparents above that
 * - etc.
 * 
 * Extinct ancestors (not present in active library) are rendered in grayscale/dashed border
 * and can be reconstructed using the onReconstitute callback.
 */
export default function Pedigree({ 
  plant, 
  allPlants, 
  activePlants,
  maxGenerations = 3,
  onSelect,
  onReconstitute
}: PedigreeProps) {
  const plantMap = useMemo(() => {
    const m = new Map<string, Plant>();
    allPlants.forEach(p => m.set(p.id, p));
    return m;
  }, [allPlants]);

  const tree = useMemo(() => {
    return buildPedigree(plant, plantMap, maxGenerations, 0);
  }, [plant, plantMap, maxGenerations]);

  // Render tree recursively
  const renderNode = (node: PedigreeNode | null, key: string): ReactNode | null => {
    if (!node) {
      return (
        <div key={key} className="flex flex-col items-center">
          <div 
            className="w-[80px] h-[100px] border border-dashed border-[#cccccc] flex items-center justify-center text-[10px] text-[#a7a7a7]"
            style={{ borderRadius: '2px' }}
          >
            없음
          </div>
        </div>
      );
    }

    const isActive = node.plant ? activePlants.some(p => p.id === node.plant!.id) : false;
    const isLeaf = !node.children[0] && !node.children[1];

    return (
      <div key={key} className="flex flex-col items-center">
        {/* Ancestors row (if not leaf) */}
        {!isLeaf && (
          <div className="flex items-start justify-center gap-2 mb-3 relative">
            {/* Connecting line */}
            <div className="absolute top-[100px] left-1/2 -translate-x-1/2 w-px h-3 bg-[#5e5e5e]" />
            
            {renderNode(node.children[0], `${key}-p1`)}
            {renderNode(node.children[1], `${key}-p2`)}
          </div>
        )}

        {/* Current node */}
        <div className="relative flex flex-col items-center group/node">
          {/* Connector line from ancestors */}
          {!isLeaf && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-px h-3 bg-[#5e5e5e]" />
          )}
          
          <div
            onClick={() => node.plant && onSelect?.(node.plant)}
            className={`
              relative w-[80px] h-[100px] overflow-hidden cursor-pointer
              transition-all duration-100
              ${node.plant 
                ? isActive 
                  ? 'bg-[#f7f7f7] border border-[#cccccc] hover:border-[#76b900]' 
                  : 'bg-[#151515] border border-dashed border-[#e52020]/60 hover:border-[#e52020]' 
                : ''}
            `}
            style={{ borderRadius: '2px' }}
            title={node.plant ? isActive ? node.plant.name : `${node.plant.name} (멸종됨 - 마우스 오버 시 복구)` : ''}
          >
            {node.plant && (
              <>
                <div className="nv-corner-square" style={{ backgroundColor: isActive ? '#76b900' : '#e52020' }} />
                <div style={{ filter: isActive ? 'none' : 'grayscale(100%) opacity(45%)' }}>
                  <PlantCanvas 
                    plant={node.plant} 
                    width={80} 
                    height={80}
                    animate={false}
                    thumbnail
                  />
                </div>
                
                {/* Extinct Overlay with Restore Button */}
                {!isActive && onReconstitute && (
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      onReconstitute(node.plant!);
                    }}
                    className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-150"
                  >
                    <span className="text-[9px] font-bold text-[#e52020] mb-1">멸종됨</span>
                    <button className="px-1.5 py-0.5 bg-[#e52020] text-white text-[8px] font-bold uppercase tracking-wider rounded-[2px] hover:bg-red-700 transition-colors">
                      복구
                    </button>
                  </div>
                )}

                <div className="px-1 py-0.5 bg-white border-t border-[#cccccc] flex justify-between items-center">
                  <div className="text-[8px] font-mono font-bold text-[#1a1a1a] truncate flex-1">
                    G{node.plant.generation}
                  </div>
                  {!isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e52020]" title="멸종된 유전자" />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Count missing ancestors
  const stats = useMemo(() => {
    let found = 0;
    let missing = 0;
    
    const countNode = (n: PedigreeNode | null) => {
      if (!n) return;
      if (n.plant) found++;
      else missing++;
      countNode(n.children[0]);
      countNode(n.children[1]);
    };
    countNode(tree);
    
    return { found, missing };
  }, [tree]);

  return (
    <div className="nv-card p-6">
      <div className="nv-corner-square" />
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#cccccc]">
        <div>
          <div className="nv-eyebrow text-[10px]">PEDIGREE · 계통수</div>
          <div className="text-base font-bold mt-1">{plant.name}</div>
        </div>
        <div className="text-right">
          <div className="mono-display text-xs font-bold text-[#1a1a1a]">
            {stats.found} / {stats.found + stats.missing}
          </div>
          <div className="text-[10px] uppercase font-bold text-[#757575]">
            조상 기록
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-fit py-4 flex justify-center">
          {renderNode(tree, 'root')}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#cccccc] text-[10px] uppercase font-bold tracking-wider text-[#757575] flex justify-between">
        <span>최대 {maxGenerations}세대 · 상단 조상 → 하단 선택 개체</span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 border border-dashed border-[#e52020] bg-[#151515]" />
          <span className="text-[#e52020]">멸종된 개체 (복구 가능)</span>
        </span>
      </div>
    </div>
  );
}

function buildPedigree(
  plant: Plant | null,
  plantMap: Map<string, Plant>,
  maxDepth: number,
  depth: number
): PedigreeNode {
  if (!plant || depth > maxDepth) {
    return { plant: null, children: [null, null], depth };
  }

  // Get parents
  const parent1 = plant.parentIds[0] ? plantMap.get(plant.parentIds[0]) || null : null;
  const parent2 = plant.parentIds[1] ? plantMap.get(plant.parentIds[1]) || null : null;

  // Recursively build ancestors (parents are "children" in our tree layout - inverted genealogy)
  const child1: PedigreeNode | null = parent1 && depth < maxDepth 
    ? buildPedigree(parent1, plantMap, maxDepth, depth + 1) 
    : parent1 ? { plant: parent1, children: [null, null] as [PedigreeNode | null, PedigreeNode | null], depth: depth + 1 } : null;
  
  const child2: PedigreeNode | null = parent2 && depth < maxDepth 
    ? buildPedigree(parent2, plantMap, maxDepth, depth + 1) 
    : parent2 ? { plant: parent2, children: [null, null] as [PedigreeNode | null, PedigreeNode | null], depth: depth + 1 } : null;

  return {
    plant,
    children: [child1, child2],
    depth
  };
}
