/**
 * Global plant rendering cache.
 * 
 * Same DNA → same rendered image (OffscreenCanvas / Canvas bitmap).
 * This is the single biggest optimization we can make: a 20-card collection
 * with 10 unique DNA profiles will render 10× instead of 20×.
 */
import { DNA } from './types';
import { DNA_KEYS } from './dna';
import { renderPlant } from './renderer';

interface CacheEntry {
  canvas: HTMLCanvasElement;
  dnaHash: string;
  sizeKey: string;
  lastUsed: number;
}

const CACHE = new Map<string, CacheEntry>();
const MAX_CACHE_SIZE = 60;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Fast DNA hash — 120 genes packed into 30 bytes as 2-bit quantization */
export function hashDna(dna: DNA): string {
  // FNV-1a on quantized DNA (4 bits per gene = 60 bytes total)
  let hash = 2166136261;
  for (let i = 0; i < DNA_KEYS.length; i++) {
    // Quantize to 16 levels (4 bits) — visually identical but cache-friendly
    const q = Math.floor(dna[DNA_KEYS[i]] * 15);
    hash ^= q;
    hash = Math.imul(hash, 16777619);
    // Mix in gene index to make order matter
    hash ^= (i & 0xff);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

/** Evict oldest entries when cache is full */
function evictIfNeeded(): void {
  if (CACHE.size <= MAX_CACHE_SIZE) return;
  
  const now = Date.now();
  // First: remove expired
  for (const [key, entry] of CACHE) {
    if (now - entry.lastUsed > CACHE_TTL_MS) {
      CACHE.delete(key);
    }
  }
  
  // Then: LRU eviction
  if (CACHE.size > MAX_CACHE_SIZE) {
    const sorted = Array.from(CACHE.entries())
      .sort((a, b) => a[1].lastUsed - b[1].lastUsed);
    const toRemove = sorted.slice(0, CACHE.size - MAX_CACHE_SIZE);
    toRemove.forEach(([key]) => CACHE.delete(key));
  }
}

/**
 * Get a cached render of a plant DNA at a specific size.
 * Returns an HTMLCanvasElement that can be drawn onto another canvas.
 */
export function getCachedPlantRender(
  dna: DNA,
  width: number,
  height: number
): HTMLCanvasElement {
  const dnaHash = hashDna(dna);
  // Quantize size to reduce cache variants
  const qWidth = Math.round(width / 20) * 20;
  const qHeight = Math.round(height / 20) * 20;
  const sizeKey = `${qWidth}x${qHeight}`;
  const cacheKey = `${dnaHash}:${sizeKey}`;

  const existing = CACHE.get(cacheKey);
  if (existing) {
    existing.lastUsed = Date.now();
    return existing.canvas;
  }

  // Create offscreen canvas and render
  const canvas = document.createElement('canvas');
  canvas.width = qWidth;
  canvas.height = qHeight;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (ctx) {
    renderPlant(ctx, qWidth, qHeight, dna, 0);
  }

  evictIfNeeded();
  CACHE.set(cacheKey, {
    canvas,
    dnaHash,
    sizeKey,
    lastUsed: Date.now()
  });

  return canvas;
}

/** Clear the entire cache (e.g. when memory pressure is high) */
export function clearRenderCache(): void {
  CACHE.clear();
}

/** Get cache stats for debugging */
export function getCacheStats(): { size: number; maxSize: number } {
  return { size: CACHE.size, maxSize: MAX_CACHE_SIZE };
}
