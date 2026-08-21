/**
 * Global Animation Loop Manager.
 * 
 * Instead of each PlantCanvas spinning its own requestAnimationFrame,
 * all canvases register themselves with a single shared loop.
 * The loop only runs when at least one subscriber exists.
 */

type FrameCallback = (time: number) => void;

interface Subscriber {
  id: symbol;
  callback: FrameCallback;
  paused: boolean;
  visible: boolean;
}

const subscribers: Map<symbol, Subscriber> = new Map();
let rafId: number | null = null;
function loop(time: number): void {
  if (subscribers.size === 0) {
    rafId = null;
    return;
  }

  subscribers.forEach((sub) => {
    if (!sub.paused && sub.visible) {
      try {
        sub.callback(time);
      } catch (e) {
        console.error('Subscriber error:', e);
      }
    }
  });

  rafId = requestAnimationFrame(loop);
}

export function subscribe(
  callback: FrameCallback,
  options: { visible?: boolean } = {}
): symbol {
  const id = Symbol('raf-subscriber');
  subscribers.set(id, {
    id,
    callback,
    paused: false,
    visible: options.visible !== false
  });

  if (rafId === null) {
    rafId = requestAnimationFrame(loop);
  }

  return id;
}

export function unsubscribe(id: symbol): void {
  subscribers.delete(id);
  if (subscribers.size === 0 && rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

export function setPaused(id: symbol, paused: boolean): void {
  const sub = subscribers.get(id);
  if (sub) sub.paused = paused;
}

export function setVisible(id: symbol, visible: boolean): void {
  const sub = subscribers.get(id);
  if (sub) sub.visible = visible;
}

export function getLoopStats(): { active: number; running: boolean } {
  return {
    active: subscribers.size,
    running: rafId !== null
  };
}
