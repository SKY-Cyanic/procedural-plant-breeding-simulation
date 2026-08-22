import { DNA } from '@/types';
import { DNA_KEYS } from '@/dna';

/** Mulberry32 seeded RNG for deterministic rendering */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Compute a stable seed from a DNA profile using FNV-1a */
export function computeDnaSeed(dna: DNA): number {
  let hash = 2166136261;
  for (let i = 0; i < DNA_KEYS.length; i++) {
    const key = DNA_KEYS[i];
    const value = Math.floor(dna[key] * 10000);
    hash ^= value;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function fr(dna: DNA): number {
  return Math.floor(dna.flowerColorR * 255);
}
export function fg(dna: DNA): number {
  return Math.floor(dna.flowerColorG * 255);
}
export function fb(dna: DNA): number {
  return Math.floor(dna.flowerColorB * 255);
}
