// Deterministic seeded RNG utilities so simulated performance is stable
// across re-renders/reloads but varies believably per entity + date.

function hashString(input: string): number {
  let h = 1779033703 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    h = Math.imul(h ^ input.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Returns a deterministic PRNG function in [0,1) seeded by the joined parts. */
export function rngFor(...parts: (string | number)[]): () => number {
  const seed = hashString(parts.join("|"));
  return mulberry32(seed);
}

/** Deterministic single random value in [0,1) for the given key parts. */
export function randFor(...parts: (string | number)[]): number {
  return rngFor(...parts)();
}

/** Deterministic random in [min, max) for the given key parts. */
export function rangeFor(min: number, max: number, ...parts: (string | number)[]): number {
  return min + randFor(...parts) * (max - min);
}
