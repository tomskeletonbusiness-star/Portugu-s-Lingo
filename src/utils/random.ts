export type RandomSource = () => number;

export function getRuntimeRandom(): number {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

export function createSeededRng(seed: number): RandomSource {
  let state = (Math.abs(Math.floor(seed)) || 1) >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Unbiased Fisher-Yates shuffle using Web Crypto / Math.random by default,
 * or a custom RNG for deterministic tests.
 */
export function trueShuffle<T>(items: readonly T[], rng: RandomSource = getRuntimeRandom): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles an array of >= 2 items into a genuine derangement (no item remains at its
 * original index when all keys are distinct), avoiding predictable fixed permutations
 * like [0, 3, 2, 1].
 */
export function shuffleDeranged<T>(
  items: readonly T[],
  keyFn: (item: T) => string = (x) => String(x),
  rng: RandomSource = getRuntimeRandom
): T[] {
  if (items.length <= 1) return [...items];

  const uniqueKeys = new Set(items.map(keyFn));
  const canDerangeAll = uniqueKeys.size === items.length;

  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = trueShuffle(items, rng);
    const hasFixedPoint = candidate.some((item, idx) => keyFn(item) === keyFn(items[idx]));
    if (!hasFixedPoint && canDerangeAll) {
      return candidate;
    }
    if (!canDerangeAll && candidate.some((item, idx) => keyFn(item) !== keyFn(items[idx]))) {
      return candidate;
    }
  }

  // Fallback guaranteed cyclic shift by random non-zero offset >= 1
  const offset = 1 + Math.floor(rng() * (items.length - 1));
  return items.map((_, idx) => items[(idx + offset) % items.length]);
}
