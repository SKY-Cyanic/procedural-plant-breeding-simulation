import { DNA } from '@/types';
import { RenderState } from './types';

export function drawFasciation(state: RenderState, dna: DNA, points: { x: number; y: number; width: number }[], scale: number): void {
  const { ctx } = state;
  const ribbonWidth = 8 * scale * dna.fasciation;
  
  ctx.fillStyle = `rgba(${dna.stemColorR * 200}, ${dna.stemColorG * 180}, ${dna.stemColorB * 160}, 0.6)`;
  
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const angle = Math.atan2(points[i+1].y - points[i-1].y, points[i+1].x - points[i-1].x);
    const perp = angle + Math.PI / 2;
    
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(perp) * ribbonWidth, p.y + Math.sin(perp) * ribbonWidth);
    ctx.lineTo(points[i+1].x + Math.cos(perp) * ribbonWidth, points[i+1].y + Math.sin(perp) * ribbonWidth);
    ctx.lineTo(points[i+1].x - Math.cos(perp) * ribbonWidth, points[i+1].y - Math.sin(perp) * ribbonWidth);
    ctx.lineTo(p.x - Math.cos(perp) * ribbonWidth, p.y - Math.sin(perp) * ribbonWidth);
    ctx.closePath();
    ctx.fill();
  }
}
