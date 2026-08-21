import { useRef, useEffect, memo } from 'react';
import { Plant, EnvironmentalFactors } from '../types';
import { renderPlant } from '../renderer';
import { getCachedPlantRender, hashDna } from '../renderCache';
import { subscribe, unsubscribe, setVisible } from '../renderLoop';

interface PlantCanvasProps {
  plant: Plant;
  width?: number;
  height?: number;
  className?: string;
  animate?: boolean;
  /** When true, use a very lightweight low-quality render for tiny thumbnails */
  thumbnail?: boolean;
  windSpeed?: number;
  envFactors?: EnvironmentalFactors;
}

/**
 * Optimized PlantCanvas.
 * 
 * Three render modes:
 * - static (animate=false): one-time draw from cache, never re-renders
 * - animated (animate=true): joins global RAF loop
 * - thumbnail: ultra-low-res cached render
 * 
 * Uses IntersectionObserver to pause off-screen canvases.
 */
const PlantCanvas = memo(function PlantCanvas({ 
  plant, 
  width = 300, 
  height = 400, 
  className = '',
  animate = true,
  thumbnail = false,
  windSpeed = 0.2,
  envFactors,
}: PlantCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const visibleRef = useRef<boolean>(true);
  const rafIdRef = useRef<symbol | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Cap DPR for performance
    const dpr = Math.min(window.devicePixelRatio || 1, thumbnail ? 1 : 1.5);
    
    const canvasW = Math.round(width * dpr);
    const canvasH = Math.round(height * dpr);
    
    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // Static / thumbnail mode: draw once from cache (only if alive and grown), otherwise render directly
    const isSpecialState = (plant.growthProgress !== undefined && plant.growthProgress < 1.0) || plant.isDead || envFactors !== undefined;
    
    if (!animate) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (isSpecialState) {
        renderPlant(ctx, width, height, plant.dna, 0, plant.growthProgress ?? 1.0, windSpeed, plant.isDead ?? false, envFactors);
      } else {
        const cachedCanvas = getCachedPlantRender(plant.dna, width, height);
        ctx.drawImage(cachedCanvas, 0, 0, width, height);
      }
      return;
    }

    // Animated mode: join global RAF loop
    let lastDraw = 0;
    const frameInterval = thumbnail ? 100 : 33; // ~30fps for thumbnails, ~60fps for main
    
    const drawFrame = (time: number) => {
      if (!visibleRef.current) return;
      if (time - lastDraw < frameInterval) return;
      lastDraw = time;

      // Clear and re-render with time-based animation
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderPlant(ctx, width, height, plant.dna, time, plant.growthProgress ?? 1.0, windSpeed, plant.isDead ?? false, envFactors);
    };

    // Draw initial frame immediately
    drawFrame(performance.now());
    
    // Subscribe to loop
    const subId = subscribe(drawFrame);
    rafIdRef.current = subId;

    // React clean-up on dependency change and unmount
    return () => {
      unsubscribe(subId);
      rafIdRef.current = null;
    };
  }, [plant.dna, plant.growthProgress, plant.isDead, width, height, animate, thumbnail, windSpeed, envFactors]);

  // IntersectionObserver to pause off-screen canvases
  useEffect(() => {
    if (!animate) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRef.current = entry.isIntersecting;
          if (rafIdRef.current) {
            setVisible(rafIdRef.current, entry.isIntersecting);
          }
        });
      },
      { rootMargin: '100px' }
    );
    observerRef.current.observe(canvas);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [animate]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width, height, display: 'block' }}
    />
  );
}, (prev, next) => {
  // Custom equality: only re-render if DNA, dimensions, growth/death states, or envFactors changed
  return (
    prev.plant.id === next.plant.id &&
    prev.plant.dna === next.plant.dna &&
    prev.plant.growthProgress === next.plant.growthProgress &&
    prev.plant.isDead === next.plant.isDead &&
    prev.width === next.width &&
    prev.height === next.height &&
    prev.animate === next.animate &&
    prev.thumbnail === next.thumbnail &&
    prev.windSpeed === next.windSpeed &&
    prev.envFactors === next.envFactors
  );
});

export default PlantCanvas;
