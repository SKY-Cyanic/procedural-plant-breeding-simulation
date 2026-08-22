import { useEffect } from 'react';
import { usePlantStore } from '@/stores/usePlantStore';

export function useGrowthTick() {
  const plants = usePlantStore((s) => s.plants);
  const tickGrowth = usePlantStore((s) => s.tickGrowth);

  useEffect(() => {
    const activeGrowing = plants.some((p) => p.growthProgress !== undefined && p.growthProgress < 1.0 && !p.isDead);
    if (!activeGrowing) return;
    const interval = setInterval(() => {
      tickGrowth();
    }, 50);
    return () => clearInterval(interval);
  }, [plants, tickGrowth]);
}
