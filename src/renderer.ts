import { DNA, EnvironmentalFactors } from './types';
import { DNA_KEYS } from './dna';

interface RenderState {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  seed: number;
  /** Seeded RNG — Mulberry32. Same DNA → same sequence → stable form. */
  rng: () => number;
  growthProgress: number;
  windSpeed: number;
  isDead: boolean;
  envFactors?: EnvironmentalFactors;
}

/** Mulberry32 seeded RNG for deterministic rendering */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Compute a stable seed from a DNA profile using FNV-1a */
function computeDnaSeed(dna: DNA): number {
  let hash = 2166136261;
  for (let i = 0; i < DNA_KEYS.length; i++) {
    const key = DNA_KEYS[i];
    const value = Math.floor(dna[key] * 10000);
    hash ^= value;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** 
 * Renders a plant procedurally from DNA.
 * Same DNA → same structure (seeded RNG for form).
 * Only `time` parameter drives animation.
 */
export function renderPlant(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  dna: DNA,
  time: number = 0,
  growthProgress: number = 1.0,
  windSpeed: number = 0.2,
  isDead: boolean = false,
  envFactors?: EnvironmentalFactors
): void {
  const seed = computeDnaSeed(dna);
  const state: RenderState = { 
    ctx, 
    width, 
    height, 
    time, 
    seed,
    rng: createRng(seed),
    growthProgress,
    windSpeed,
    isDead,
    envFactors
  };
  
  ctx.clearRect(0, 0, width, height);
  
  // Background based on bioluminescence
  if (dna.bioluminescence > 0.1) {
    const glow = dna.bioluminescence * 0.15;
    const r = Math.floor(dna.flowerColorR * 255);
    const g = Math.floor(dna.flowerColorG * 255);
    const b = Math.floor(dna.flowerColorB * 255);
    ctx.fillStyle = `rgba(${r * 0.1}, ${g * 0.1}, ${b * 0.15}, 1)`;
    ctx.fillRect(0, 0, width, height);
    
    // Glow spots
    for (let i = 0; i < 20; i++) {
      const gx = (Math.sin(i * 3.7 + time * 0.001) * 0.5 + 0.5) * width;
      const gy = (Math.cos(i * 2.3 + time * 0.0015) * 0.5 + 0.5) * height;
      const gr = 30 + dna.bioluminescence * 80;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${glow * 0.5})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, width, height);
  }

  // Draw weather background (Sunlight, toxic fog)
  drawWeather(state, false);

  const centerX = width / 2;
  const groundY = height * 0.85;
  let scale = Math.min(width, height) / 500;

  // Synergies scale override: Gigantism / Dwarfism
  const isGiant = dna.stemHeight > 0.85 && dna.stemBaseWidth > 0.7;
  const isDwarf = dna.stemHeight < 0.25 && dna.leafSize < 0.3;
  if (isGiant) {
    scale *= 1.35;
  } else if (isDwarf) {
    scale *= 0.65;
  }

  // Draw roots first
  drawRoots(state, dna, centerX, groundY, scale);

  // Draw main stem and branches
  drawStem(state, dna, centerX, groundY, scale);

  // Draw weather foreground (Rain, cosmic sparks)
  drawWeather(state, true);

  // Draw plant state particles
  drawParticles(state, dna, centerX, groundY, scale);
}

function drawRoots(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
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

function drawStem(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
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

function drawBranch(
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

function drawLeaf(state: RenderState, dna: DNA, x: number, y: number, angle: number, scale: number): void {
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

function drawFractalLeaf(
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

function drawBrainLeaf(ctx: CanvasRenderingContext2D, dna: DNA, size: number): void {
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

function drawFlower(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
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

function drawBrainStructure(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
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

function drawAerialRoot(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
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

function drawFasciation(state: RenderState, dna: DNA, points: { x: number; y: number; width: number }[], scale: number): void {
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

// Helper functions for bioluminescence colors
  function fr(dna: DNA) { return Math.floor(dna.flowerColorR * 255); }
  function fg(dna: DNA) { return Math.floor(dna.flowerColorG * 255); }
  function fb(dna: DNA) { return Math.floor(dna.flowerColorB * 255); }

function drawWeather(state: RenderState, isForeground: boolean): void {
  const { ctx, width, height, time, envFactors } = state;
  if (!envFactors || width <= 150) return;

  if (!isForeground) {
    // 1. Sunlight Beams (Background)
    if (envFactors.light > 0.7) {
      const li = envFactors.light;
      const grad = ctx.createRadialGradient(width, 0, 10, width, 0, width * 0.9);
      grad.addColorStop(0, `rgba(255, 235, 190, ${li * 0.25})`);
      grad.addColorStop(0.5, `rgba(255, 220, 160, ${li * 0.08})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(width, 0);
      ctx.arc(width, 0, width * 0.9, Math.PI / 2, Math.PI);
      ctx.closePath();
      ctx.fill();
    }
    
    // 2. Toxic Fog (Background / Underlay)
    if (envFactors.toxicity > 0.4) {
      const tox = envFactors.toxicity;
      const grad = ctx.createLinearGradient(0, height, 0, height * 0.3);
      grad.addColorStop(0, `rgba(25, 60, 25, ${tox * 0.5})`);
      grad.addColorStop(0.6, `rgba(15, 45, 15, ${tox * 0.2})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      
      // Floating fog puffs
      ctx.fillStyle = `rgba(35, 75, 35, ${tox * 0.12})`;
      for (let i = 0; i < 6; i++) {
        const offsetSeed = i * 4321;
        const fx = ((offsetSeed + time * 0.02) % (width + 100)) - 50;
        const fy = height * 0.75 + Math.sin(time * 0.001 + i) * 20;
        ctx.beginPath();
        ctx.arc(fx, fy, 40 + Math.sin(time * 0.002 + i) * 15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // 3. Rain (Foreground)
    if (envFactors.moisture > 0.65) {
      const moist = envFactors.moisture;
      const rainCount = Math.floor(moist * 35);
      ctx.strokeStyle = 'rgba(174, 219, 255, 0.35)';
      ctx.lineWidth = 1;
      for (let i = 0; i < rainCount; i++) {
        const rx = ((i * 7919 + time * 0.25) % width);
        const ry = ((i * 3571 + time * 0.9) % height);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 2, ry + 15);
        ctx.stroke();
      }
    }
    
    // 4. Cosmic Radiation Sparks (Foreground)
    if (envFactors.radiation > 0.45) {
      const rad = envFactors.radiation;
      const sparkCount = Math.floor(rad * 4);
      ctx.strokeStyle = `rgba(230, 100, 255, ${rad * 0.55})`;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < sparkCount; i++) {
        const tSeed = Math.floor((time + i * 250) / 120);
        if ((tSeed + i) % 6 === 0) {
          const sx = ((i * 997 + tSeed * 23) % width);
          const sy = ((i * 491 + tSeed * 37) % (height * 0.7));
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 12, sy + 12);
          ctx.stroke();
          
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sx, sy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

function drawParticles(state: RenderState, dna: DNA, x: number, y: number, scale: number): void {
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
