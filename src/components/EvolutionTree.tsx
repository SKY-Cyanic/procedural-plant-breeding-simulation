import { Plant } from '../types';
import { useRef, useEffect } from 'react';
import { calculateDeformityScore } from '../genetics';

interface EvolutionTreeProps {
  plants: Plant[];
  onSelectPlant?: (plant: Plant) => void;
  selectedId?: string | null;
}

interface TreeNode {
  plant: Plant;
  x: number;
  y: number;
  level: number;
  children: TreeNode[];
  parents: TreeNode[];
}

export default function EvolutionTree({ plants, onSelectPlant, selectedId }: EvolutionTreeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<TreeNode[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Clear
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // Build tree structure
    const nodeMap = new Map<string, TreeNode>();
    plants.forEach(plant => {
      nodeMap.set(plant.id, {
        plant,
        x: 0,
        y: 0,
        level: plant.generation,
        children: [],
        parents: []
      });
    });

    plants.forEach(plant => {
      const node = nodeMap.get(plant.id)!;
      [plant.parentIds[0], plant.parentIds[1]].forEach(pid => {
        if (pid) {
          const p = nodeMap.get(pid);
          if (p && !p.children.includes(node)) {
            p.children.push(node);
            node.parents.push(p);
          }
        }
      });
    });

    nodesRef.current = Array.from(nodeMap.values());

    // Layout by generation
    const maxGen = Math.max(...plants.map(p => p.generation), 0);
    const levelHeight = Math.min(80, (height - 60) / (maxGen + 1));
    const nodeRadius = 10;

    // Group by generation
    const byGeneration: Map<number, TreeNode[]> = new Map();
    nodesRef.current.forEach(n => {
      if (!byGeneration.has(n.level)) byGeneration.set(n.level, []);
      byGeneration.get(n.level)!.push(n);
    });

    // Position each generation
    byGeneration.forEach((nodes, gen) => {
      const y = 30 + gen * levelHeight;
      const spacing = Math.min(80, (width - 40) / (nodes.length + 1));
      const startX = 20 + ((width - 40) - spacing * (nodes.length - 1)) / 2;
      
      nodes.forEach((n, i) => {
        n.x = nodes.length === 1 ? width / 2 : startX + i * spacing;
        n.y = y;
      });
    });

    // Draw generation labels
    ctx.fillStyle = '#76b900';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    byGeneration.forEach((_, gen) => {
      ctx.fillText(`G${gen}`, 8, 30 + gen * levelHeight + 4);
    });

    // Draw connections (parent → child)
    ctx.lineWidth = 1;
    nodesRef.current.forEach(node => {
      node.parents.forEach(parent => {
        const gradient = ctx.createLinearGradient(parent.x, parent.y, node.x, node.y);
        gradient.addColorStop(0, 'rgba(118, 185, 0, 0.4)');
        gradient.addColorStop(1, 'rgba(118, 185, 0, 0.15)');
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(parent.x, parent.y + nodeRadius);
        const midY = (parent.y + node.y) / 2;
        ctx.bezierCurveTo(
          parent.x, midY,
          node.x, midY,
          node.x, node.y - nodeRadius
        );
        ctx.stroke();
      });
    });

    // Draw nodes
    nodesRef.current.forEach(node => {
      const isSelected = node.plant.id === selectedId;
      const deformity = calculateDeformityScore(node.plant.dna);

      // Color based on deformity
      let fill = '#1a1a1a';
      let stroke = '#5e5e5e';
      if (deformity > 0.3) {
        fill = '#650b0b';
        stroke = '#e52020';
      } else if (deformity > 0.15) {
        fill = '#3d1a00';
        stroke = '#df6500';
      } else {
        fill = '#0a2500';
        stroke = '#76b900';
      }
      
      if (isSelected) {
        stroke = '#76b900';
      }

      // Draw square (NVIDIA angular)
      const size = nodeRadius * 1.8;
      ctx.fillStyle = fill;
      ctx.fillRect(node.x - size/2, node.y - size/2, size, size);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeRect(node.x - size/2, node.y - size/2, size, size);

      // Corner square accent for extreme deformity
      if (deformity > 0.3) {
        ctx.fillStyle = '#76b900';
        ctx.fillRect(node.x - size/2, node.y - size/2, 4, 4);
      }

      // Generation text below
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`G${node.plant.generation}`, node.x, node.y + size/2 + 12);
    });

  }, [plants, selectedId]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !onSelectPlant) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let closest: Plant | null = null;
    let closestDist = Infinity;

    nodesRef.current.forEach(node => {
      const dist = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      if (dist < 20 && dist < closestDist) {
        closest = node.plant;
        closestDist = dist;
      }
    });

    if (closest) onSelectPlant(closest);
  };

  return (
    <div className="relative w-full h-full" style={{ minHeight: '200px' }}>
      <div className="absolute top-2 left-3 nv-eyebrow text-[10px]" style={{ color: '#76b900' }}>
        진화 계보 (EVOLUTIONARY LINEAGE)
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer"
        style={{ minHeight: '200px' }}
        onClick={handleClick}
      />
    </div>
  );
}
