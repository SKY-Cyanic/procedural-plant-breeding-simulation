import { RenderState } from './types';

export function drawWeather(state: RenderState, isForeground: boolean): void {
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
