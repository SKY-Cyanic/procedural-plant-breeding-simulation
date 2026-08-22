import { DNA } from '@/types';
import { RenderState } from './types';

export function drawAerialRoot(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
  const { ctx } = state;
  const len = (20 + Math.random() * 40) * scale;
  const angle = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
  
  ctx.strokeStyle = `rgba(${dna.stemColorR * 200}, ${dna.stemColorG * 180}, ${dna.stemColorB * 160}, 0.7)`;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(
    x + Math.cos(angle) * len * 0.5 + (Math.random() - 0.5) * 10,
    y + Math.sin(angle) * len * 0.5,
    x + Math.cos(angle) * len,
    y + Math.sin(angle) * len
  );
  ctx.stroke();
}
