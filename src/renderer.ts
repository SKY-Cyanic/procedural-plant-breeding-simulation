import { DNA } from './types';
import { RenderState } from './render/types';
import { createRng, computeDnaSeed } from './render/utils';
import { drawRoots } from './render/roots';
import { drawStem } from './render/stem';
import { drawWeather } from './render/weather';
import { drawParticles } from './render/particles';

/**
 * Procedural plant renderer — modular orchestrator.
 * Detailed draw logic is in src/render/* modules.
 * Same DNA → same structure (seeded RNG for form).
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
  envFactors?: import('./types').EnvironmentalFactors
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
    envFactors,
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

  drawWeather(state, false);

  const centerX = width / 2;
  const groundY = height * 0.85;
  let scale = Math.min(width, height) / 500;

  const isGiant = dna.stemHeight > 0.85 && dna.stemBaseWidth > 0.7;
  const isDwarf = dna.stemHeight < 0.25 && dna.leafSize < 0.3;
  if (isGiant) scale *= 1.35;
  else if (isDwarf) scale *= 0.65;

  drawRoots(state, dna, centerX, groundY, scale);
  drawStem(state, dna, centerX, groundY, scale);
  drawWeather(state, true);
  drawParticles(state, dna, centerX, groundY, scale);
}

export { createRng, computeDnaSeed } from './render/utils';
export type { RenderState } from './render/types';
