import { DNA } from '@/types';
import { RenderState } from './types';

export function drawLeaf(state: RenderState, dna: DNA, x: number, y: number, angle: number, scale: number): void {
  const { ctx } = state;
  const size = (8 + dna.leafSize * 35) * scale * (0.1 + state.growthProgress * 0.9);
  
  ctx.save();
  ctx.translate(x, y);
  
  let leafAngle = angle;
  if (state.isDead) {
    leafAngle += Math.PI / 5; // droop down
  }
  ctx.rotate(leafAngle);

  // Leaf color with chlorophyll influence
  const chlorophyllFactor = dna.leafChlorophyll;
  let r = Math.floor(dna.leafColorR * 255 * (1 - chlorophyllFactor * 0.5));
  let g = Math.floor((dna.leafColorG * 255) * chlorophyllFactor + 50);
  let b = Math.floor(dna.leafColorB * 255 * (1 - chlorophyllFactor * 0.3));

  // Albinism (백화현상) synergy check and color override
  const isAlbino = dna.leafColorR > 0.75 && dna.leafColorG > 0.75 && dna.leafColorB > 0.75 && dna.leafChlorophyll < 0.3;
  if (isAlbino) {
    r = Math.floor(225 + dna.leafColorR * 30);
    g = Math.floor(220 + dna.leafColorG * 35);
    b = Math.floor(215 + dna.leafColorB * 40);
  }
  
  if (state.isDead) {
    r = Math.floor(100 + r * 0.1);
    g = Math.floor(80 + g * 0.1);
    b = Math.floor(60 + b * 0.1);
  }
  const alpha = state.isDead ? 0.7 : dna.leafOpacity;

  // Variegation
  if (dna.variegation > 0.2) {
    const pattern = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    pattern.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
    pattern.addColorStop(0.5, `rgba(${r + 40}, ${g - 20}, ${b + 30}, ${alpha * 0.8})`);
    pattern.addColorStop(1, `rgba(${r - 20}, ${g + 20}, ${b - 10}, ${alpha})`);
    ctx.fillStyle = pattern;
  } else {
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Bioluminescence on leaves (skip shadowBlur in thumbnails/compact cards)
  if (dna.bioluminescence > 0.2 && state.width > 150) {
    const glow = dna.bioluminescence * 0.3;
    ctx.shadowColor = `rgba(${r + 100}, ${g + 150}, ${b + 200}, ${glow})`;
    ctx.shadowBlur = 10 * dna.bioluminescence;
  }

  ctx.beginPath();

  // Leaf shape based on DNA
  const tipPoint = dna.leafTipPoint;
  
  if (dna.leafFractalDepth > 0.3) {
    // Fractal leaf structure
    drawFractalLeaf(ctx, dna, 0, 0, size, 0, Math.floor(dna.leafFractalDepth * 5));
  } else if (dna.brainLike > 0.3 && Math.random() < dna.brainLike) {
    // Brain-like leaf
    drawBrainLeaf(ctx, dna, size);
  } else {
    // Standard leaf with bezier curves
    const w = size * (0.3 + dna.leafShape * 0.5);
    const h = size;
    
    // Lobing
    const lobes = Math.floor(dna.leafLobing * 5);
    const lobeDepth = dna.leafLobeDepth;
    
    if (lobes > 1 && lobeDepth > 0.2) {
      // Lobed leaf
      ctx.moveTo(0, -h * 0.1);
      for (let i = 0; i < lobes; i++) {
        const t2 = (i + 0.5) / lobes;
        const t3 = (i + 1) / lobes;
        
        const x2 = -w * (1 - t2 * 2) * (1 - lobeDepth);
        const y2 = -h * t2;
        const x3 = -w * (1 - t3 * 2) * (1 - lobeDepth * Math.sin(t3 * Math.PI));
        const y3 = -h * t3;
        
        ctx.quadraticCurveTo(x2, y2, x3, y3);
      }
      ctx.lineTo(0, -h * (0.1 + tipPoint * 0.9));
      for (let i = lobes - 1; i >= 0; i--) {
        const t2 = (i + 0.5) / lobes;
        const t3 = (i + 1) / lobes;
        
        const x2 = w * (1 - t2 * 2) * (1 - lobeDepth);
        const y2 = -h * t2;
        const x3 = w * (1 - t3 * 2) * (1 - lobeDepth * Math.sin(t3 * Math.PI));
        const y3 = -h * t3;
        
        ctx.quadraticCurveTo(x2, y2, x3, y3);
      }
      ctx.closePath();
    } else {
      // Simple leaf shape
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-w, -h * 0.3, -w * 0.8, -h * 0.8, 0, -h * (0.5 + tipPoint * 0.5));
      ctx.bezierCurveTo(w * 0.8, -h * 0.8, w, -h * 0.3, 0, 0);
    }
    
    ctx.fill();

    // Leaf veins
    if (dna.leafVeinProminence > 0.1) {
      ctx.strokeStyle = `rgba(${r * 0.5}, ${g * 0.7}, ${b * 0.4}, ${dna.leafVeinProminence})`;
      ctx.lineWidth = 0.5 * scale;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size * 0.8);
      ctx.stroke();
      
      const veinCount = Math.floor(3 + dna.leafVeinPattern * 8);
      for (let v = 0; v < veinCount; v++) {
        const side = v % 2 === 0 ? -1 : 1;
        const vt = (Math.floor(v / 2) + 1) / (veinCount / 2 + 1);
        const vx = side * size * 0.4 * vt;
        const vy = -size * vt;
        ctx.beginPath();
        ctx.moveTo(0, -size * vt * 0.3);
        ctx.quadraticCurveTo(vx * 0.5, vy * 0.7, vx, vy);
        ctx.stroke();
      }
    }

    // Leaf margin teeth
    if (dna.leafMargin > 0.3 && dna.leafTeethSize > 0.1) {
      ctx.strokeStyle = `rgba(${r * 0.7}, ${g * 0.8}, ${b * 0.6}, 0.8)`;
      ctx.lineWidth = 0.5;
      const teethCount = Math.floor(5 + dna.leafMargin * 15);
      for (let t = 0; t < teethCount; t++) {
        const tt = t / teethCount;
        const tx = -size * 0.4 * (1 - tt * 2) * (0.3 + tt * 0.7);
        const ty = -size * tt;
        const ts = dna.leafTeethSize * 4 * scale;
        const sharpness = dna.leafTeethSharpness;
        
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - ts * (1 - sharpness * 0.5), ty - ts * sharpness);
        ctx.stroke();
      }
    }

    // Leaf hairs
    if (dna.leafHairs > 0.2) {
      ctx.strokeStyle = `rgba(${r + 50}, ${g + 30}, ${b + 20}, 0.4)`;
      ctx.lineWidth = 0.3;
      const hairCount = Math.floor(dna.leafHairs * 20);
      for (let h = 0; h < hairCount; h++) {
        const ha = Math.random() * Math.PI * 2;
        const hd = Math.random() * size * 0.8;
        const hl = 2 + Math.random() * 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ha) * hd, Math.sin(ha) * hd);
        ctx.lineTo(Math.cos(ha) * (hd + hl), Math.sin(ha) * (hd + hl));
        ctx.stroke();
      }
    }

    // Folding
    if (dna.leafFolding > 0.3) {
      ctx.strokeStyle = `rgba(0,0,0,${dna.leafFolding * 0.3})`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-size * 0.2, -size * 0.3);
      ctx.quadraticCurveTo(0, -size * 0.5, size * 0.2, -size * 0.3);
      ctx.stroke();
    }
  }

  // Tendril
  if (dna.leafTendril > 0.3 && Math.random() < 0.5) {
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.6)`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.9);
    for (let t = 0; t < 20; t++) {
      const ta = -Math.PI / 2 + t * 0.2;
      const td = size * 0.3 + t * 2;
      ctx.lineTo(Math.cos(ta) * td, -size * 0.9 + Math.sin(ta) * td * 0.3);
    }
    ctx.stroke();
  }

  // Eye formation on leaf
  if (dna.eyeFormation > 0.3 && Math.random() < dna.eyeFormation * 0.5) {
    const eyeSize = size * 0.15 * dna.eyeFormation;
    const eyeX = (Math.random() - 0.5) * size * 0.5;
    const eyeY = -size * (0.3 + Math.random() * 0.5);
    
    ctx.fillStyle = 'rgba(240, 240, 220, 0.8)';
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, eyeSize * 1.5, eyeSize, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = `rgba(${30 + dna.flowerColorR * 100}, ${30 + dna.flowerColorG * 80}, ${50 + dna.flowerColorB * 60}, 0.9)`;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeSize * 0.6, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeSize * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth formation on leaf
  if (dna.mouthFormation > 0.3 && Math.random() < dna.mouthFormation * 0.3) {
    const mouthSize = size * 0.2 * dna.mouthFormation;
    const mouthX = (Math.random() - 0.5) * size * 0.3;
    const mouthY = -size * (0.4 + Math.random() * 0.3);
    
    ctx.strokeStyle = 'rgba(120, 30, 30, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(mouthX - mouthSize, mouthY);
    ctx.quadraticCurveTo(mouthX, mouthY + mouthSize * 0.5, mouthX + mouthSize, mouthY);
    ctx.stroke();
    
    // Teeth in mouth
    const teethInMouth = Math.floor(3 + dna.mouthFormation * 6);
    ctx.fillStyle = 'rgba(220, 220, 200, 0.9)';
    for (let t = 0; t < teethInMouth; t++) {
      const tx = mouthX - mouthSize + (t / (teethInMouth - 1)) * mouthSize * 2;
      const ty = mouthY + Math.sin(t * Math.PI) * mouthSize * 0.3;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 2, ty + 4);
      ctx.lineTo(tx + 2, ty + 4);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Crystal formation
  if (dna.crystalFormation > 0.2 && Math.random() < dna.crystalFormation * 0.3) {
    const cx = (Math.random() - 0.5) * size * 0.6;
    const cy = -size * Math.random() * 0.7;
    const cs = 3 + Math.random() * 6 * dna.crystalFormation;
    
    ctx.fillStyle = `rgba(${200 + Math.random() * 55}, ${220 + Math.random() * 35}, ${240 + Math.random() * 15}, 0.7)`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - cs);
    ctx.lineTo(cx + cs * 0.7, cy);
    ctx.lineTo(cx, cy + cs * 0.5);
    ctx.lineTo(cx - cs * 0.7, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Slime
  if (dna.slimeProduction > 0.2) {
    ctx.fillStyle = `rgba(${100 + dna.leafColorG * 100}, ${150 + dna.leafColorG * 80}, ${100 + dna.leafColorB * 50}, ${dna.slimeProduction * 0.4})`;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.5, size * 0.3, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawFractalLeaf(
  ctx: CanvasRenderingContext2D, dna: DNA, 
  x: number, y: number, size: number, angle: number, depth: number
): void {
  if (depth <= 0) {
    ctx.lineTo(x, y);
    return;
  }

  const branchAngle = dna.leafFractalAngle * Math.PI * 0.5;
  const ratio = 0.6;
  
  const x1 = x + Math.cos(angle - branchAngle) * size * ratio;
  const y1 = y + Math.sin(angle - branchAngle) * size * ratio;
  const x2 = x + Math.cos(angle + branchAngle) * size * ratio;
  const y2 = y + Math.sin(angle + branchAngle) * size * ratio;

  ctx.lineTo(x, y);
  drawFractalLeaf(ctx, dna, x1, y1, size * ratio, angle - branchAngle, depth - 1);
  drawFractalLeaf(ctx, dna, x2, y2, size * ratio, angle + branchAngle, depth - 1);
}

export function drawBrainLeaf(ctx: CanvasRenderingContext2D, dna: DNA, size: number): void {
  const folds = Math.floor(5 + dna.brainLike * 15);
  
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.5, size * 0.4, size * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = `rgba(${dna.leafColorR * 100 + 50}, ${dna.leafColorG * 80 + 30}, ${dna.leafColorB * 60 + 20}, 0.6)`;
  ctx.lineWidth = 1;
  
  for (let i = 0; i < folds; i++) {
    const fy = -size * 0.9 + (i / folds) * size * 0.8;
    const fw = size * 0.35 * (0.7 + Math.sin(i * 1.5) * 0.3);
    ctx.beginPath();
    ctx.moveTo(-fw, fy);
    ctx.quadraticCurveTo(0, fy + Math.sin(i * 2.7) * 5, fw, fy + Math.cos(i * 1.3) * 3);
    ctx.stroke();
  }
}

