import { DNA } from '@/types';
import { RenderState } from './types';

export function drawParticles(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
  const { ctx, width, time } = state;
  if (state.isDead || width <= 150) return;

  // 1. Bioluminescent Spores (rising up, fading)
  if (dna.bioluminescence > 0.3) {
    const intensity = dna.bioluminescence;
    const count = Math.floor(intensity * 12);
    ctx.shadowBlur = 0; // reset shadow
    
    const r = Math.floor(dna.flowerColorR * 255);
    const g = Math.floor(dna.flowerColorG * 255);
    const b = Math.floor(dna.flowerColorB * 255);

    for (let i = 0; i < count; i++) {
      const startX = x + Math.sin(i * 12.3) * 60 * scale;
      const speed = 0.04 + (i % 3) * 0.02;
      const yOffset = ((time * speed + i * 80) % 250) * scale;
      const px = startX + Math.sin(time * 0.002 + i) * 20 * scale;
      const py = (y - 50 * scale) - yOffset;
      
      const opacity = Math.max(0, 1 - yOffset / (250 * scale)) * intensity;
      const size = (2 + (i % 3)) * scale;

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
      ctx.shadowColor = `rgb(${r}, ${g}, ${b})`;
      ctx.shadowBlur = 4 * scale;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0; // cleanup
  }

  // 2. Flower Pollen (floating around top area)
  if (dna.flowerPresence > 0.4) {
    const intensity = dna.flowerPresence;
    const count = Math.floor(intensity * 10);
    
    for (let i = 0; i < count; i++) {
      const angle = (time * 0.001 + i * 0.8) % (Math.PI * 2);
      const px = x + Math.sin(i * 9.7) * 80 * scale + Math.cos(angle) * 15 * scale;
      const py = (y - 180 * scale) + Math.cos(i * 4.3) * 80 * scale + Math.sin(angle) * 10 * scale;
      const size = 1.5 * scale;
      const opacity = (0.3 + Math.sin(time * 0.003 + i) * 0.3) * intensity;

      ctx.fillStyle = `rgba(255, 230, 100, ${opacity})`;
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Dripping Slime (falling down)
  if (dna.slimeProduction > 0.4) {
    const intensity = dna.slimeProduction;
    const count = Math.floor(intensity * 6);
    
    ctx.fillStyle = 'rgba(100, 220, 80, 0.7)';
    for (let i = 0; i < count; i++) {
      const dripX = x + Math.sin(i * 31.7) * 45 * scale;
      const dripStartVal = y - (80 + (i % 3) * 40) * scale;
      const fallSpeed = 0.08 + (i % 2) * 0.05;
      const fallProgress = ((time * fallSpeed + i * 150) % 200);
      const dripY = dripStartVal + fallProgress * scale;
      
      const size = (1.5 + Math.sin(time * 0.005 + i) * 0.5) * scale;
      ctx.beginPath();
      ctx.moveTo(dripX, dripY - size);
      ctx.quadraticCurveTo(dripX - size, dripY, dripX, dripY + size);
      ctx.quadraticCurveTo(dripX + size, dripY, dripX, dripY - size);
      ctx.fill();
    }
  }
}
