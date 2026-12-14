// tackle-shop.js — gear that changes how the cast, strike and fight feel.
// Three ladders, four rungs each; every rung names the number it moves.

export const TACKLE_LADDERS = [
  {
    id: 'rod', name: 'Rod', changes: 'cast distance + strike window',
    rungs: [
      { name: 'Hazel Switch', price: 0, castMetres: 26, strikeSeconds: 0.62 },
      { name: 'Split-Cane Rod', price: 90, castMetres: 34, strikeSeconds: 0.74 },
      { name: 'Carbon Whisper', price: 220, castMetres: 44, strikeSeconds: 0.88 },
      { name: 'Dawnlight Pro', price: 480, castMetres: 56, strikeSeconds: 1.05 },
    ],
  },
  {
    id: 'line', name: 'Line', changes: 'tension cap before the snap',
    rungs: [
      { name: 'Twine Line', price: 0, tensionCap: 1.0 },
      { name: 'Braided Line', price: 80, tensionCap: 1.22 },
      { name: 'Silk-Core Line', price: 200, tensionCap: 1.45 },
      { name: 'Leviathan Thread', price: 430, tensionCap: 1.75 },
    ],
  },
  {
    id: 'tackle', name: 'Tackle', changes: 'rare fish pull + perfect-hook bonus',
    rungs: [
      { name: 'Tin Tackle Box', price: 0, rarePull: 1.0, perfectBonus: 0.25 },
      { name: 'Brass Tackle Box', price: 110, rarePull: 1.5, perfectBonus: 0.4 },
      { name: 'Enamel Tackle Box', price: 260, rarePull: 2.1, perfectBonus: 0.6 },
      { name: 'Amber Tackle Chest', price: 520, rarePull: 3.0, perfectBonus: 0.9 },
    ],
  },
];

// The numbers the engine actually fishes with, from owned rung indexes.
export function tackleStats(owned) {
  const rod = TACKLE_LADDERS[0].rungs[owned.rod];
  const line = TACKLE_LADDERS[1].rungs[owned.line];
  const box = TACKLE_LADDERS[2].rungs[owned.tackle];
  return {
    rodName: rod.name, lineName: line.name, boxName: box.name,
    castMetres: rod.castMetres, strikeSeconds: rod.strikeSeconds,
    tensionCap: line.tensionCap, rarePull: box.rarePull,
    perfectBonus: box.perfectBonus,
  };
}

// Next rung of a ladder, or null when the shelf is empty.
export function nextRung(ladderId, owned) {
  const ladder = TACKLE_LADDERS.find((l) => l.id === ladderId);
  const index = owned[ladderId] + 1;
  return index < ladder.rungs.length ? { ladder, rung: ladder.rungs[index], index } : null;
}
