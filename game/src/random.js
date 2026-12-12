// random.js — deterministic seeded RNG for THORNVEIL.
// Every run is reproducible from its seed (?seed=12345 in the URL), so a
// player can share a run and the screenshot scenes stage the same state
// on every machine. mulberry32: tiny, fast, good enough for shuffling.

export function makeRng(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  return {
    // next float in [0, 1)
    next() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // integer in [lo, hi] inclusive
    int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); },
    // true with probability p
    chance(p) { return this.next() < p; },
    pick(list) { return list[Math.floor(this.next() * list.length)]; },
    // weighted pick: entries are [value, weight] pairs
    weighted(pairs) {
      let total = 0;
      for (const [, w] of pairs) total += w;
      let roll = this.next() * total;
      for (const [value, w] of pairs) { roll -= w; if (roll <= 0) return value; }
      return pairs[pairs.length - 1][0];
    },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    // draw n distinct items (or fewer if the list is short)
    sample(list, n) { return this.shuffle(list).slice(0, n); },
  };
}

// A fresh random seed for a new run when the URL does not pin one.
export function randomSeed() {
  return Math.floor(Math.random() * 900000) + 100000;
}
