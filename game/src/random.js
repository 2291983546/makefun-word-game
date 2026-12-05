// random.js — small seeded randomness for FORGE.
//
// One job: a deterministic random-number source so a round (and a
// screenshot staging) can be replayed from one seed number.

/** mulberry32: a tiny seeded PRNG. `seed` is any integer. */
export function makeRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer from 0 (inclusive) to `max` (exclusive). */
export function randomInt(rng, max) {
  return Math.floor(rng() * max);
}

/** A new array with `items` shuffled (Fisher-Yates), using `rng`. */
export function shuffle(rng, items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** One random item from `items`, using `rng`. */
export function pickOne(rng, items) {
  return items[randomInt(rng, items.length)];
}
