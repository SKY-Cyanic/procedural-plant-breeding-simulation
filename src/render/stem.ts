import { DNA } from '@/types';
import { RenderState } from './types';
import { drawBranch } from './branch';
import { drawFlower } from './flower';
import { drawBrainStructure } from './brain';
import { drawAerialRoot } from './aerialRoot';
import { drawFasciation } from './fasciation';

export function drawStem(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
  const { ctx } = state;
  const segments = state.width <= 150 
    ? Math.floor(3 + dna.stemSegments * 8) 
    : Math.floor(5 + dna.stemSegments * 25);
  const totalHeight = (80 + dna.stemHeight * 250) * scale * state.growthProgress;
  const baseWidth = (4 + dna.stemBaseWidth * 20) * scale * (0.3 + state.growthProgress * 0.7);
  
  let stemColor = `rgb(${dna.stemColorR * 200}, ${dna.stemColorG * 180}, ${dna.stemColorB * 160})`;
  let stemColorDark = `rgb(${dna.stemColorR * 120}, ${dna.stemColorG * 100}, ${dna.stemColorB * 80})`;
  if (state.isDead) {
    stemColor = 'rgb(90, 75, 60)';
    stemColorDark = 'rgb(60, 50, 40)';
  }

  // Draw main stem path
  const points: { x: number; y: number; width: number; angle: number }[] = [];
  let currentX = x;
  let currentY = y;
  let currentAngle = -Math.PI / 2;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const progress = t * t * (3 - 2 * t); // smoothstep
    
    // Twist and waviness
    const twist = dna.stemTwist * Math.sin(progress * Math.PI * 4 + state.time * 0.002) * 30 * scale;
    const wave = dna.stemWaviness * Math.sin(progress * Math.PI * 6 + state.seed) * 20 * scale;
    const gravity = dna.stemGravityBend * progress * progress * 40 * scale;
    const curve = dna.stemSegmentCurve * Math.sin(progress * Math.PI * 2) * 25 * scale;
    
    // Wind Sway effect: larger at the top (progress closer to 1)
    const windEffect = Math.sin(state.time * 0.0035 + progress * Math.PI + state.seed) * state.windSpeed * dna.stemElasticity * 35 * scale * progress;
    
    const asymmetryOffset = dna.asymmetry > 0.3 ? (Math.random() - 0.5) * dna.asymmetry * 20 * scale : 0;
    
    const px = currentX + twist + wave + gravity + curve + asymmetryOffset + windEffect;
    const py = currentY - (totalHeight / segments);
    
    const taper = 1 - progress * dna.stemTaper;
    const thicknessVar = 1 + Math.sin(progress * Math.PI * dna.stemThicknessVar * 10) * 0.3;
    const width = baseWidth * taper * thicknessVar;
    
    points.push({ x: px, y: py, width, angle: currentAngle });
    
    currentX = px;
    currentY = py;
    currentAngle = Math.atan2(py - (points[i-1]?.y ?? y), px - (points[i-1]?.x ?? x));
  }

  // Draw stem segments with nodes
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    
    // Bark texture
    if (dna.stemBarkTexture > 0.2) {
      ctx.strokeStyle = stemColorDark;
      ctx.lineWidth = p1.width * (0.8 + dna.stemBarkTexture * 0.4);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    
    ctx.strokeStyle = stemColor;
    ctx.lineWidth = p1.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Node swelling
    if (dna.stemNodeSwelling > 0.1 && i % Math.max(1, Math.floor((1 - dna.stemNodeSpacing) * 5 + 1)) === 0) {
      const swell = p1.width * (1 + dna.stemNodeSwelling * 1.5);
      ctx.fillStyle = stemColor;
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, swell * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spines
    if (dna.stemSpineDensity > 0.1) {
      const spineCount = Math.floor(dna.stemSpineDensity * 6);
      for (let s = 0; s < spineCount; s++) {
        const sa = (s / spineCount) * Math.PI * 2 + state.time * 0.001;
        const sl = dna.stemSpineLength * 8 * scale;
        ctx.strokeStyle = `rgb(200, ${200 - dna.stemSpineDensity * 100}, 150)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p1.x + Math.cos(sa) * sl, p1.y + Math.sin(sa) * sl);
        ctx.stroke();
      }
    }

    // Aerial roots
    if (dna.stemAerialRoot > 0.2 && i > segments * 0.3 && Math.random() < dna.stemAerialRoot * 0.3) {
      drawAerialRoot(state, dna, p1.x, p1.y, scale);
    }
  }

  // Draw branches at each node
  const branchNodes = Math.floor(points.length * dna.branchCount * 0.8);
  let maxDepth = Math.floor(1 + dna.branchDepth * 4);
  if (state.width <= 150) {
    maxDepth = Math.min(2, maxDepth);
  }
  for (let i = 1; i < points.length && i < branchNodes + 2; i++) {
    const node = points[i];
    drawBranch(state, dna, node.x, node.y, -Math.PI / 2, scale * 0.8, maxDepth, 0, i);
  }

  // Draw terminal flower or growth
  if (points.length > 0) {
    const tip = points[points.length - 1];
    if (dna.flowerPresence > 0.1) {
      drawFlower(state, dna, tip.x, tip.y, scale);
    }
    
    // Brain-like structure at tip
    if (dna.brainLike > 0.2) {
      drawBrainStructure(state, dna, tip.x, tip.y, scale);
    }
  }

  // Tumor growths
  if (dna.tumorGrowth > 0.1) {
    const tumorCount = Math.floor(dna.tumorGrowth * 8);
    for (let t = 0; t < tumorCount; t++) {
      const idx = Math.floor(Math.random() * (points.length - 2)) + 1;
      const tp = points[idx];
      const ts = (3 + Math.random() * 10) * scale * dna.tumorGrowth;
      ctx.fillStyle = `rgba(${150 + Math.random() * 100}, ${80 + Math.random() * 60}, ${80 + Math.random() * 60}, 0.7)`;
      ctx.beginPath();
      ctx.arc(tp.x + (Math.random() - 0.5) * 15, tp.y + (Math.random() - 0.5) * 15, ts, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fasciation (flattened ribbon-like growth)
  if (dna.fasciation > 0.2) {
    drawFasciation(state, dna, points, scale);
  }
}
