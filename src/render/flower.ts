import { DNA } from '@/types';
import { RenderState } from './types';
import { fr, fg, fb } from './utils';

export function drawFlower(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
  const { ctx } = state;
  const petalCount = Math.floor(3 + dna.flowerPetalCount * 12);
  const flowerSize = (8 + dna.flowerSize * 30) * scale * state.growthProgress;
  
  let fr = Math.floor(dna.flowerColorR * 255);
  let fg = Math.floor(dna.flowerColorG * 255);
  let fb = Math.floor(dna.flowerColorB * 255);
  
  if (state.isDead) {
    fr = Math.floor(110 + fr * 0.15);
    fg = Math.floor(90 + fg * 0.1);
    fb = Math.floor(80 + fb * 0.15);
  }
  
  ctx.save();
  ctx.translate(x, y);

  // Bioluminescence glow
  if (dna.bioluminescence > 0.1 && !state.isDead) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, flowerSize * 2);
    glow.addColorStop(0, `rgba(${fr}, ${fg}, ${fb}, ${dna.bioluminescence * 0.4})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, flowerSize * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Petals
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2 + state.time * 0.001 * (dna.flowerPetalTwist > 0.5 ? 1 : 0);
    const petalLen = flowerSize * (0.5 + dna.flowerPetalLength * 0.8);
    const petalWid = flowerSize * (0.2 + dna.flowerPetalWidth * 0.4);
    
    ctx.save();
    ctx.rotate(angle);
    
    const gradient = ctx.createLinearGradient(0, 0, 0, -petalLen);
    gradient.addColorStop(0, `rgba(${fr}, ${fg}, ${fb}, 0.9)`);
    gradient.addColorStop(0.7, `rgba(${fr + 30}, ${fg + 20}, ${fb + 40}, 0.8)`);
    gradient.addColorStop(1, `rgba(${fr + 60}, ${fg + 40}, ${fb + 60}, 0.6)`);
    ctx.fillStyle = gradient;
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const curve = dna.flowerPetalCurve * 20 * scale;
    ctx.bezierCurveTo(-petalWid, -petalLen * 0.4, -petalWid * 0.5 + curve, -petalLen * 0.8, 0, -petalLen);
    ctx.bezierCurveTo(petalWid * 0.5 + curve, -petalLen * 0.8, petalWid, -petalLen * 0.4, 0, 0);
    ctx.fill();
    
    // Teeth on petals
    if (dna.flowerTeeth > 0.2) {
      ctx.strokeStyle = `rgba(240, 240, 220, 0.9)`;
      ctx.fillStyle = `rgba(240, 240, 220, 0.9)`;
      const teethCount = Math.floor(3 + dna.flowerTeeth * 8);
      const teethSize = dna.flowerTeethSize * 5 * scale;
      
      for (let t = 0; t < teethCount; t++) {
        const tt = 0.5 + (t / teethCount) * 0.5;
        const tx = 0;
        const ty = -petalLen * tt;
        
        ctx.beginPath();
        ctx.moveTo(tx - teethSize * 0.3, ty);
        ctx.lineTo(tx, ty - teethSize);
        ctx.lineTo(tx + teethSize * 0.3, ty);
        ctx.closePath();
        ctx.fill();
      }
    }
    
    ctx.restore();
  }

  // Flower center
  const centerSize = flowerSize * (0.15 + dna.flowerCenterSize * 0.3);
  const cr = Math.floor(dna.flowerCenterColorR * 255);
  const cg = Math.floor(dna.flowerCenterColorG * 255);
  const cb = Math.floor(dna.flowerCenterColorB * 255);
  
  ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, 0.95)`;
  ctx.beginPath();
  ctx.arc(0, 0, centerSize, 0, Math.PI * 2);
  ctx.fill();

  // Stench visual (wavy lines)
  if (dna.flowerStench > 0.2) {
    ctx.strokeStyle = `rgba(${100 + dna.flowerStench * 100}, ${150 + dna.flowerStench * 50}, 100, ${dna.flowerStench * 0.5})`;
    ctx.lineWidth = 1;
    for (let s = 0; s < 6; s++) {
      const sa = (s / 6) * Math.PI * 2;
      ctx.beginPath();
      for (let d = 0; d < 15; d++) {
        const dx = Math.cos(sa) * (centerSize + d * 3);
        const dy = Math.sin(sa) * (centerSize + d * 3);
        const wave = Math.sin(d * 0.8 + state.time * 0.005) * 3;
        if (d === 0) ctx.moveTo(dx + wave, dy + wave);
        else ctx.lineTo(dx + wave, dy + wave);
      }
      ctx.stroke();
    }
  }

  // Nectar spur
  if (dna.flowerNectarSpur > 0.2) {
    const spurLen = flowerSize * dna.flowerNectarSpur;
    ctx.fillStyle = `rgba(${fr + 20}, ${fg + 10}, ${fb + 30}, 0.8)`;
    ctx.beginPath();
    ctx.ellipse(0, flowerSize * 0.3, spurLen * 0.15, spurLen, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eye in flower center
  if (dna.eyeFormation > 0.4) {
    const eyeSize = centerSize * 0.5 * dna.eyeFormation;
    ctx.fillStyle = 'rgba(250, 250, 230, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, eyeSize * 1.2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = `rgba(${30 + fr * 0.3}, ${30 + fg * 0.2}, ${50 + fb * 0.3}, 0.95)`;
    ctx.beginPath();
    ctx.arc(0, 0, eyeSize * 0.7, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(5, 5, 5, 0.95)';
    ctx.beginPath();
    ctx.arc(0, 0, eyeSize * 0.35, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(-eyeSize * 0.15, -eyeSize * 0.15, eyeSize * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth in flower center
  if (dna.mouthFormation > 0.4) {
    const mouthW = centerSize * dna.mouthFormation;
    ctx.strokeStyle = 'rgba(140, 40, 40, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-mouthW, 0);
    ctx.quadraticCurveTo(0, mouthW * 0.8, mouthW, 0);
    ctx.stroke();
    
    const innerTeeth = Math.floor(4 + dna.mouthFormation * 8);
    ctx.fillStyle = 'rgba(230, 230, 210, 0.9)';
    for (let t = 0; t < innerTeeth; t++) {
      const tx = -mouthW + (t / (innerTeeth - 1)) * mouthW * 2;
      const ty = Math.sin(t * Math.PI / (innerTeeth - 1)) * mouthW * 0.3;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 2, ty + 5);
      ctx.lineTo(tx + 2, ty + 5);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}
