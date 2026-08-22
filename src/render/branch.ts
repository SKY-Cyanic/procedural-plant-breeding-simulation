import { DNA } from '@/types';
import { RenderState } from './types';
import { drawLeaf } from './leaf';
import { drawFlower } from './flower';

export function drawBranch(
  state: RenderState, dna: DNA, x: number, y: number, 
  baseAngle: number, scale: number, maxDepth: number, depth: number, nodeIndex: number
): void {
  if (depth > maxDepth || scale < 0.3) return;

  const { ctx } = state;
  const branchCount = Math.floor(1 + dna.branchLateral * 2 + (depth === 0 ? dna.branchCount * 2 : 0));
  let branchIdx = 0;
  
  for (branchIdx = 0; branchIdx < branchCount; branchIdx++) {
    const side = (branchIdx % 2 === 0 ? 1 : -1) * (dna.branchSymmetry > 0.5 ? 1 : (0.3 + Math.random() * 0.7));
    const angleOffset = dna.branchAngle * Math.PI * 0.6 * side * (1 + (1 - dna.branchSymmetry) * (Math.random() - 0.5));
    const upwardBias = dna.branchUpwardBias * 0.3;
    const droop = (dna.branchDroop * 0.2 * depth) + (state.isDead ? 0.35 * (depth + 1) : 0);
    const spiral = dna.branchSpiral * nodeIndex * 0.3;
    const windEffect = Math.sin(state.time * 0.0035 + depth * 0.8 + state.seed) * state.windSpeed * dna.stemElasticity * 0.12 * (depth + 1);
    
    const angle = baseAngle + angleOffset + upwardBias - droop + spiral + windEffect;
    const length = (20 + dna.branchLengthRatio * 60) * scale * (1 - depth * 0.15) * state.growthProgress;
    const thickness = (2 + dna.branchThicknessRatio * 6) * scale * (1 - depth * 0.2) * (0.5 + state.growthProgress * 0.5);
    
    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;

    // Corkiness
    const corkiness = dna.branchCorkiness * (depth / maxDepth);
    let r = Math.floor((dna.stemColorR * 180 + corkiness * 70) * (1 - depth * 0.1));
    let g = Math.floor((dna.stemColorG * 160 + corkiness * 50) * (1 - depth * 0.1));
    let b = Math.floor((dna.stemColorB * 140 + corkiness * 30) * (1 - depth * 0.1));
    if (state.isDead) {
      r = Math.floor(90 + r * 0.1);
      g = Math.floor(75 + g * 0.1);
      b = Math.floor(60 + b * 0.1);
    }
    
    ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    
    // Curved branch
    const cpX = x + Math.cos(angle + 0.2) * length * 0.5;
    const cpY = y + Math.sin(angle + 0.2) * length * 0.5;
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();

    // Draw leaves on this branch
    const leafCount = Math.floor(dna.leafDensity * 4 * (1 - depth * 0.2));
    for (let l = 0; l < leafCount; l++) {
      const t = (l + 1) / (leafCount + 1);
      const lx = x + (endX - x) * t;
      const ly = y + (endY - y) * t;
      const leafAngle = angle + (l % 2 === 0 ? 1 : -1) * 0.8;
      drawLeaf(state, dna, lx, ly, leafAngle, scale * (1 - depth * 0.15));
    }

    // Terminal flower on end branches
    if (depth >= maxDepth - 1 && dna.flowerPresence > 0.2 && Math.random() < dna.branchTerminal) {
      drawFlower(state, dna, endX, endY, scale * 0.7);
    }

    // Recursive branching
    if (depth < maxDepth) {
      const forkAngle = dna.branchForkAngle * 0.5;
      const forkRatio = dna.branchForkRatio;
      
      drawBranch(state, dna, endX, endY, angle - forkAngle, scale * forkRatio, maxDepth, depth + 1, nodeIndex + branchIdx);
      drawBranch(state, dna, endX, endY, angle + forkAngle, scale * forkRatio, maxDepth, depth + 1, nodeIndex + branchIdx + 1);
    }
  }
}
