// random.js — a tiny seeded random generator, so a screenshot seed replays the
// same grid and the same refill. One job: deterministic randomness, nothing else.

// mulberry32: a small, well-behaved seeded PRNG.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one item from a string bag (each character is one ticket).
export function pickFromBag(rng, bag) {
  return bag[Math.floor(rng() * bag.length)];
}

// Fisher-Yates shuffle that uses the seeded rng.
export function shuffle(rng, array) {
  const out = array.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
