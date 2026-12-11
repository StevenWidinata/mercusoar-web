// Small shared state between the HTML page and the 3D scene.
// Plain modules instead of React state: the scene reads these every frame.

/* ---------- Scroll position, measured in sections ---------- */

let centers: number[] = [];

/** Re-measure the vertical centre of every [data-scene] section. */
export function measureSections() {
  const els = document.querySelectorAll<HTMLElement>('[data-scene]');
  centers = Array.from(els, (el) => {
    const r = el.getBoundingClientRect();
    return r.top + window.scrollY + r.height / 2;
  });
}

/**
 * Where the reader is, as a float: 0 = hero, 1 = second section, …
 * A section's shot is reached when its centre crosses the middle of the screen.
 * The first and last centres are clamped to what scrolling can reach,
 * so the hero shot shows at the top and the footer shot at the very bottom.
 */
export function sectionProgress(): number {
  const n = centers.length;
  if (n === 0) return 0;
  const half = window.innerHeight / 2;
  const maxFocus = document.documentElement.scrollHeight - half;
  const focus = window.scrollY + half;
  const c = (i: number) => (i === 0 ? Math.max(centers[0], half) : i === n - 1 ? Math.min(centers[i], maxFocus) : centers[i]);
  if (focus <= c(0)) return 0;
  for (let i = 0; i < n - 1; i++) {
    const a = c(i);
    const b = c(i + 1);
    if (focus < b) return i + (focus - a) / Math.max(1, b - a);
  }
  return n - 1;
}

/* ---------- Flares ---------- */

/** `fish` is the index of the fish that lights up for this Flare, picked by the fish school. */
export type Flare = { id: number; x: number; y: number; z: number; born: number; fish?: number };
export const FLARE_LIFE = 7; // seconds

export const flares: Flare[] = [];
let nextId = 1;

const COUNT_KEY = 'mercusoar-flares-sent';
let count = (() => {
  try {
    return Number(localStorage.getItem(COUNT_KEY)) || 0;
  } catch {
    return 0;
  }
})();
const listeners = new Set<() => void>();

export function addFlare(x: number, y: number, z: number, now: number, counted = true) {
  flares.push({ id: nextId++, x, y, z, born: now });
  if (flares.length > 6) flares.shift();
  if (!counted) return;
  count += 1;
  try {
    localStorage.setItem(COUNT_KEY, String(count));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function pruneFlares(now: number) {
  while (flares.length && now - flares[0].born > FLARE_LIFE) flares.shift();
}

export const flareCount = {
  get: () => count,
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

/** The "Send a Flare" button asks the scene for a Flare; the scene registers how. */
let flareRequest: (() => void) | null = null;
export const flareButton = {
  register: (fn: (() => void) | null) => void (flareRequest = fn),
  press: () => flareRequest?.(),
};

/* ---------- Pointer, in normalised device coordinates ---------- */

export const pointer = { x: 0, y: 0, active: false };

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Phones and tablets: touch-first or narrow screens. They get a lighter sea
 * (no fish school, no Flares, fewer particles) so scrolling stays smooth.
 */
export const isMobile =
  typeof window !== 'undefined' &&
  (window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.innerWidth < 760);
