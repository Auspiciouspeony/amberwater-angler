// fish-species.js — the fourteen fish of Amberwater, and where they feed.
// Every species answers to a spot, a bait, an hour and the weather, so
// reading the lake (not mashing the button) is how the rare ones arrive.

export const SPOTS = [
  { id: 'pier', name: 'Old Pier', blurb: 'Posts, shade, steady fish', depth: 0.35 },
  { id: 'reeds', name: 'Reed Shallows', blurb: 'Warm edges, quick bites', depth: 0.18 },
  { id: 'channel', name: 'Deep Channel', blurb: 'Cold water, heavy fish', depth: 0.8 },
];

export const BAITS = [
  { id: 'worm', name: 'Worm', blurb: 'Everything nibbles it' },
  { id: 'corn', name: 'Sweet Corn', blurb: 'Gentle, golden fish' },
  { id: 'minnow', name: 'Live Minnow', blurb: 'Hunters cannot resist' },
  { id: 'glow', name: 'Glow Lure', blurb: 'Wakes the deep ones' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: 'sun' },
  { id: 'cloudy', name: 'Cloudy', icon: 'cloud' },
  { id: 'rain', name: 'Soft Rain', icon: 'rain' },
  { id: 'windy', name: 'Windy', icon: 'wind' },
];

// sizeCm / weightKg are [small, large]; fight is stamina + leap appetite.
// spots/baits list favourites; hours is the feeding window [from, to].
export const SPECIES = [
  { id: 'sunperch', name: 'Sun Perch', tier: 'Common', coins: 9, sizeCm: [14, 24], weightKg: [0.2, 0.6],
    spots: ['pier', 'reeds'], baits: ['worm', 'corn'], hours: [6, 18], weather: ['sunny', 'cloudy'],
    fight: 0.7, body: '#f2a541', belly: '#ffe3ae', fin: '#d97b2f', pattern: 'bars',
    hint: 'Sunshine by the pier posts, on worm or corn.' },
  { id: 'reeddace', name: 'Reed Dace', tier: 'Common', coins: 8, sizeCm: [12, 21], weightKg: [0.1, 0.4],
    spots: ['reeds'], baits: ['worm'], hours: [6, 20], weather: ['sunny', 'cloudy', 'rain', 'windy'],
    fight: 0.6, body: '#9fc98f', belly: '#eef3d8', fin: '#6f9e63', pattern: 'stripe',
    hint: 'Any hour among the reeds, if the bait is a worm.' },
  { id: 'copperbream', name: 'Copper Bream', tier: 'Common', coins: 12, sizeCm: [22, 36], weightKg: [0.5, 1.3],
    spots: ['pier'], baits: ['corn', 'worm'], hours: [8, 19], weather: ['cloudy', 'sunny'],
    fight: 0.9, body: '#c97e4a', belly: '#f4cf9e', fin: '#9c5a30', pattern: 'scales',
    hint: 'A broad copper flank under the pier at midday.' },
  { id: 'mudminnow', name: 'Mud Minnow', tier: 'Common', coins: 7, sizeCm: [10, 18], weightKg: [0.1, 0.3],
    spots: ['reeds', 'pier'], baits: ['worm', 'corn'], hours: [6, 20], weather: ['rain', 'cloudy'],
    fight: 0.5, body: '#8a7a5c', belly: '#d8c9a3', fin: '#6b5d43', pattern: 'speckle',
    hint: 'Rain stirs the shallows; minnows rise to corn.' },
  { id: 'amberperch', name: 'Amber Perch', tier: 'Fine', coins: 18, sizeCm: [24, 38], weightKg: [0.6, 1.6],
    spots: ['pier', 'channel'], baits: ['minnow', 'worm'], hours: [6, 11], weather: ['sunny', 'cloudy'],
    fight: 1.1, body: '#e8873a', belly: '#ffd9a0', fin: '#b85c22', pattern: 'bars',
    hint: 'First light, a minnow, and patience by the posts.' },
  { id: 'reedpike', name: 'Reed Pike', tier: 'Fine', coins: 26, sizeCm: [45, 78], weightKg: [1.2, 3.4],
    spots: ['reeds'], baits: ['minnow'], hours: [6, 12], weather: ['cloudy', 'windy'],
    fight: 1.6, body: '#5e8f5a', belly: '#e8efc8', fin: '#3f6b3e', pattern: 'speckle',
    hint: 'A green arrow in the reeds. Live minnow, early.' },
  { id: 'silverrudd', name: 'Silver Rudd', tier: 'Fine', coins: 16, sizeCm: [20, 32], weightKg: [0.4, 1.0],
    spots: ['reeds', 'pier'], baits: ['corn'], hours: [10, 17], weather: ['sunny'],
    fight: 0.95, body: '#c8d4d8', belly: '#f4f8f8', fin: '#d96a4a', pattern: 'stripe',
    hint: 'Bright noon, sweet corn, red fins flashing.' },
  { id: 'channelcat', name: 'Channel Catfish', tier: 'Fine', coins: 30, sizeCm: [40, 72], weightKg: [1.5, 4.2],
    spots: ['channel'], baits: ['worm', 'minnow'], hours: [15, 20], weather: ['cloudy', 'rain'],
    fight: 1.8, body: '#5c6b7a', belly: '#c9d2d8', fin: '#42505e', pattern: 'plain',
    hint: 'Evening in the deep channel; it pulls like a anchor.' },
  { id: 'duskcarp', name: 'Dusk Carp', tier: 'Rare', coins: 42, sizeCm: [42, 68], weightKg: [1.8, 4.6],
    spots: ['pier', 'channel'], baits: ['corn'], hours: [16, 20], weather: ['sunny', 'cloudy'],
    fight: 2.0, body: '#b8863b', belly: '#ecd9a8', fin: '#8a5f24', pattern: 'scales',
    hint: 'Golden hour, golden corn, golden carp.' },
  { id: 'stormtrout', name: 'Storm Trout', tier: 'Rare', coins: 48, sizeCm: [36, 58], weightKg: [0.9, 2.6],
    spots: ['channel'], baits: ['glow', 'minnow'], hours: [6, 20], weather: ['rain', 'windy'],
    fight: 2.1, body: '#7a9bb5', belly: '#e6eef2', fin: '#c96a7a', pattern: 'speckle',
    hint: 'Only foul weather wakes it in the channel.' },
  { id: 'lanterneel', name: 'Lantern Eel', tier: 'Rare', coins: 55, sizeCm: [55, 95], weightKg: [0.8, 2.2],
    spots: ['channel'], baits: ['glow'], hours: [17, 20], weather: ['cloudy', 'rain'],
    fight: 2.2, body: '#3e5a6b', belly: '#bfe3d8', fin: '#2c4250', pattern: 'glowdots',
    hint: 'A glow lure at dusk, deep down. Mind the teeth.' },
  { id: 'kingperch', name: 'King Perch', tier: 'Rare', coins: 62, sizeCm: [38, 55], weightKg: [1.4, 3.2],
    spots: ['pier', 'channel'], baits: ['minnow', 'glow'], hours: [6, 9], weather: ['sunny'],
    fight: 2.4, body: '#d94f30', belly: '#ffe0b3', fin: '#a8321e', pattern: 'bars',
    hint: 'Dawn royalty. First cast of a sunny morning.' },
  { id: 'moonkoi', name: 'Moon Koi', tier: 'Legend', coins: 110, sizeCm: [48, 74], weightKg: [2.0, 5.0],
    spots: ['reeds'], baits: ['corn', 'glow'], hours: [18, 20], weather: ['sunny', 'cloudy'],
    fight: 2.7, body: '#f2ead8', belly: '#ffffff', fin: '#e8873a', pattern: 'patches',
    hint: 'White as moonrise over the reeds at day’s end.' },
  { id: 'leviathan', name: 'Pale Leviathan', tier: 'Legend', coins: 160, sizeCm: [90, 140], weightKg: [6, 14],
    spots: ['channel'], baits: ['glow'], hours: [6, 8], weather: ['windy', 'rain'],
    fight: 3.4, body: '#aebfc9', belly: '#eef4f6', fin: '#7d94a3', pattern: 'scales',
    hint: 'Wind, rain, first light, a glowing lure in the deep.' },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export const spotById = (id) => SPOTS.find((s) => s.id === id);
export const baitById = (id) => BAITS.find((b) => b.id === id);

// How eagerly a species feeds right now: spot, bait, hour, weather and
// the tackle's rare-fish pull all multiply into one honest weight.
export function feedingWeight(species, spotId, baitId, hour, weatherId, rarePull = 1) {
  let w = species.tier === 'Common' ? 30 : species.tier === 'Fine' ? 15 : species.tier === 'Rare' ? 6 : 2.2;
  w *= species.spots.includes(spotId) ? 3.2 : 0.12;
  w *= species.baits.includes(baitId) ? 2.6 : 0.18;
  const [from, to] = species.hours;
  w *= hour >= from && hour <= to ? 2.2 : 0.15;
  w *= species.weather.includes(weatherId) ? 1.8 : 0.35;
  if (species.tier === 'Rare' || species.tier === 'Legend') w *= rarePull;
  return w;
}
