// seeded-random.js — a tiny deterministic random source.
// The lake uses it so a screenshot scene and a bot playtest can replay
// the exact same morning, cast after cast.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    range: (low, high) => low + next() * (high - low),
    int: (low, high) => Math.floor(low + next() * (high - low + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    // Weighted choice: entries are [value, weight] pairs.
    weighted(pairs) {
      let total = 0;
      for (const [, w] of pairs) total += Math.max(0, w);
      if (total <= 0) return pairs[0][0];
      let roll = next() * total;
      for (const [value, w] of pairs) {
        roll -= Math.max(0, w);
        if (roll <= 0) return value;
      }
      return pairs[pairs.length - 1][0];
    },
  };
}
