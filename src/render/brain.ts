import { DNA } from '@/types';
import { RenderState } from './types';
import { fr, fg, fb } from './utils';

export function drawBrainStructure(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
  const { ctx } = state;
  const size = (15 + dna.brainLike * 40) * scale;
  const folds = Math.floor(8 + dna.brainLike * 20);
  
  const br = Math.floor(dna.stemColorR * 180 + 40);
  const bg = Math.floor(dna.stemColorG * 140 + 30);
  const bb = Math.floor(dna.stemColorB * 120 + 30);
  
  ctx.fillStyle = `rgba(${br}, ${bg}, ${bb}, 0.85)`;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  
  // Gyri and sulci (brain folds)
  ctx.strokeStyle = `rgba(${br * 0.6}, ${bg * 0.5}, ${bb * 0.5}, 0.7)`;
  ctx.lineWidth = 1.5;
  
  for (let i = 0; i < folds; i++) {
    const angle = (i / folds) * Math.PI * 2 + state.seed * 0.1;
    const radius = size * (0.3 + Math.random() * 0.6);
    const wobble = Math.sin(i * 3.7) * size * 0.2;
    
    ctx.beginPath();
    for (let a = angle - 0.5; a < angle + 0.5; a += 0.1) {
      const r = radius + Math.sin(a * 8 + i) * wobble;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (a === angle - 0.5) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  
  // Bioluminescent veins (skip shadowBlur in thumbnails)
  if (dna.bioluminescence > 0.2) {
    ctx.strokeStyle = `rgba(${fr(dna) + 100}, ${fg(dna) + 150}, ${fb(dna) + 200}, ${dna.bioluminescence * 0.5})`;
    ctx.lineWidth = 0.8;
    
    const useShadow = state.width > 150;
    if (useShadow) {
      ctx.shadowColor = `rgba(${fr(dna) + 100}, ${fg(dna) + 150}, ${fb(dna) + 200}, 0.5)`;
      ctx.shadowBlur = 8;
    }
    
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let d = 0; d < 10; d++) {
        const da = angle + Math.sin(d * 0.7 + state.time * 0.003) * 0.5;
        const dist = (d / 10) * size;
        ctx.lineTo(x + Math.cos(da) * dist, y + Math.sin(da) * dist);
      }
      ctx.stroke();
    }
    
    if (useShadow) {
      ctx.shadowBlur = 0;
    }
  }
}
