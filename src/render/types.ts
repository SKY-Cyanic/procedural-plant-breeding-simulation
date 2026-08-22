import { EnvironmentalFactors } from '@/types';

export interface RenderState {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  seed: number;
  rng: () => number;
  growthProgress: number;
  windSpeed: number;
  isDead: boolean;
  envFactors?: EnvironmentalFactors;
}
