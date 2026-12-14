// shot-scenes.js — staged mornings for screenshots (?shot=reel|bite|
// catch|shop). Each one seeds a real FishingDay and plays it into the
// moment with the engine's own state, so every pixel is the game.

import { speciesById } from './fish-species.js';

function seedLog(game, entries) {
  game.dayLog = entries.map(([speciesId, cm, kg, coins, hour, perfect]) => ({
    speciesId, name: speciesById(speciesId).name, cm, kg, coins, hour, perfect: !!perfect,
  }));
  game.dayCoins = game.dayLog.reduce((sum, c) => sum + c.coins, 0);
  for (const c of game.dayLog) {
    const known = game.journal[c.speciesId] ?? { count: 0, bestCm: 0 };
    known.count += 1;
    known.bestCm = Math.max(known.bestCm, c.cm);
    game.journal[c.speciesId] = known;
  }
}

// Cover: dawn, a Reed Pike leaping on a taut line, needle in the green,
// four catches already counted in the day log.
export function stageReel(game) {
  game.hour = 7.35;
  game.weather = 'sunny';
  game.spotId = 'reeds';
  game.baitId = 'minnow';
  game.coins = 186;
  seedLog(game, [
    ['sunperch', 21, 0.5, 9, 6.4],
    ['reeddace', 18, 0.3, 7, 6.7],
    ['amberperch', 33, 1.3, 19, 7.0, true],
    ['silverrudd', 27, 0.8, 14, 7.2],
  ]);
  game.phase = 'reeling';
  game.castMetres = 24;
  game.lineDistance = 15.5;
  game.tension = 0.56;
  game.stamina = 0.58;
  game.fishPull = 0.9;
  game.leaping = 0.52; // mid-arc, spray flying
  game.leapTimer = 3;
  game.phaseTime = 4.2;
  game.hooked = { species: speciesById('reedpike'), cm: 64, kg: 2.6, perfect: true, seed: 4242 };
  game.message = 'In the green — keep feathering';
  return { holding: true, freeze: true };
}

// The plunge: bobber under, shadow circling, strike ring closing.
export function stageBite(game) {
  game.hour = 9.6;
  game.weather = 'cloudy';
  game.spotId = 'pier';
  game.baitId = 'worm';
  game.coins = 124;
  seedLog(game, [
    ['copperbream', 31, 1.1, 12, 8.8],
    ['sunperch', 19, 0.4, 8, 9.2],
  ]);
  game.phase = 'bite';
  game.castMetres = 19;
  game.bobber = { x: 0.66, dip: 1 };
  game.biteWindow = game.stats.strikeSeconds * 0.72;
  game.phaseTime = 0.18;
  game.message = 'IT PLUNGES — STRIKE!';
  return { holding: false, freeze: true };
}

// The catch card: a King Perch lands with weight, coins counted.
export function stageCatch(game) {
  game.hour = 8.15;
  game.weather = 'sunny';
  game.spotId = 'pier';
  game.baitId = 'minnow';
  game.coins = 312;
  seedLog(game, [
    ['amberperch', 35, 1.5, 21, 6.9, true],
    ['copperbream', 29, 0.9, 11, 7.4],
    ['kingperch', 47, 2.5, 64, 8.1, true],
  ]);
  const entry = game.dayLog[2];
  game.lastCatch = { ...entry, species: speciesById('kingperch'), isNew: true };
  game.phase = 'caught';
  game.phaseTime = 1.1;
  game.message = 'King Perch counted! +64 coins';
  return { holding: false, freeze: true };
}

// The shop: ladders, prices, and the numbers gear moves — depth on show.
export function stageShop(game) {
  game.hour = 15.4;
  game.weather = 'sunny';
  game.spotId = 'channel';
  game.baitId = 'glow';
  game.coins = 386;
  game.owned = { rod: 1, line: 1, tackle: 0 };
  seedLog(game, [
    ['channelcat', 58, 3.1, 28, 15.1],
    ['stormtrout', 44, 1.7, 41, 14.6],
  ]);
  game.panel = 'shop';
  game.phase = 'ready';
  return { holding: false, freeze: true };
}

export const SHOT_SCENES = {
  reel: stageReel,
  bite: stageBite,
  catch: stageCatch,
  shop: stageShop,
};
