import { DNA } from '@/types';
import { RenderState } from './types';

export function drawRoots(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
  const { ctx } = state;
  const depth = state.width <= 150 ? Math.min(2, Math.floor(2 + dna.rootDepth * 5)) : Math.floor(2 + dna.rootDepth * 5);
  const spread = dna.rootSpread * 120 * scale;
  
  ctx.strokeStyle = `rgb(${dna.rootColorR * 180}, ${dna.rootColorG * 120}, ${dna.rootColorB * 80})`;
  ctx.lineCap = 'round';
  
  function drawRootSegment(px: number, py: number, angle: number, len: number, thick: number, level: number): void {
    if (level > depth || len < 2) return;
    
    const endX = px + Math.cos(angle) * len;
    const endY = py + Math.sin(angle) * len;
    
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.quadraticCurveTo(
      px + Math.cos(angle + 0.1) * len * 0.5,
      py + Math.sin(angle + 0.1) * len * 0.5,
      endX, endY
    );
    ctx.stroke();

    // Root hairs
    if (dna.rootHairDensity > 0.3 && level > 1) {
      const hairCount = Math.floor(dna.rootHairDensity * 8);
      for (let i = 0; i < hairCount; i++) {
        const t = Math.random();
        const hx = px + (endX - px) * t;
        const hy = py + (endY - py) * t;
        const ha = angle + (Math.random() - 0.5) * 2;
        const hl = 3 + Math.random() * 8;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(ha) * hl, hy + Math.sin(ha) * hl);
        ctx.stroke();
      }
    }

    // Nodules
    if (dna.rootNodules > 0.3 && Math.random() < dna.rootNodules * 0.5) {
      const nx = px + (endX - px) * 0.7;
      const ny = py + (endY - py) * 0.7;
      const ns = 2 + dna.rootNodules * 6;
      ctx.fillStyle = `rgba(${dna.rootColorR * 200 + 50}, ${dna.rootColorG * 150}, ${dna.rootColorB * 100}, 0.7)`;
      ctx.beginPath();
      ctx.arc(nx, ny, ns, 0, Math.PI * 2);
      ctx.fill();
    }

    // Branching
    const branches = Math.floor(dna.rootBranching * 3) + 1;
    for (let i = 0; i < branches; i++) {
      const newAngle = angle + (Math.random() - 0.5) * 1.2;
      const newLen = len * (0.5 + Math.random() * 0.4);
      const newThick = thick * 0.7;
      drawRootSegment(endX, endY, newAngle, newLen, newThick, level + 1);
    }
  }

  const mainRoots = 3 + Math.floor(dna.rootBranching * 4);
  for (let i = 0; i < mainRoots; i++) {
    const angle = Math.PI / 2 + (i - mainRoots / 2) * (spread / mainRoots / 50);
    const len = (20 + dna.rootDepth * 60) * scale;
    const thick = (2 + dna.rootThickness * 6) * scale;
    drawRootSegment(x, y, angle, len, thick, 0);
  }
}
