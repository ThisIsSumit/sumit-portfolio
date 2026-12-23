/** Small, fast seeded PRNG (mulberry32). Same seed → same sequence, so generated art is stable. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    /** Uniform float in [min, max). */
    range: (min: number, max: number) => min + (max - min) * next(),
  };
}

export type Rng = ReturnType<typeof seededRandom>;
