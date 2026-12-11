// Scene colours, taken from the Mercusoar app's own tokens (app/src/App.css).
export const C = {
  night: '#071a33',
  navy: '#0b2545',
  fogAbove: '#0a2242',
  fogBelow: '#03263a',
  amber: '#ffc857',
  teal: '#13a89e',
  foam: '#f7f9fb',
  rock: '#1b2f45',
  seabed: '#0a2133',
  water: '#123a62',
  moon: '#f1eedf',
};

/** Deterministic pseudo-random numbers, so the scene looks the same on every visit. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
