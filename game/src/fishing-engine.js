// fishing-engine.js — the whole day of fishing as a state machine.
// No canvas, no DOM: a bot can play a hundred days through this file,
// and the renderer only ever reads the state it leaves behind.
//
// Phases: ready -> charging -> casting -> waiting -> nibble -> bite
//         -> reeling -> caught / escaped -> ready ... -> dayend
// One button does everything: hold to charge, release to cast,
// tap on the plunge to strike, hold-and-feather to reel.

import { SPECIES, SPOTS, BAITS, WEATHERS, feedingWeight, speciesById } from './fish-species.js';
import { tackleStats, nextRung } from './tackle-shop.js';
import { makeRandom } from './seeded-random.js';

export const DAY_START_HOUR = 6;
export const DAY_END_HOUR = 20;
// One real second is two lake minutes, so a full day is about seven
// minutes of play and the sky visibly travels while you fish.
export const HOURS_PER_SECOND = 2 / 60;

export class FishingDay {
  constructor(seed = 20261214, saved = null) {
    this.random = makeRandom(seed);
    this.dayNumber = saved?.dayNumber ?? 1;
    this.coins = saved?.coins ?? 40;
    this.owned = saved?.owned ?? { rod: 0, line: 0, tackle: 0 };
    this.journal = saved?.journal ?? {}; // speciesId -> {count, bestCm}
    this.bestDayCoins = saved?.bestDayCoins ?? 0;
    this.events = []; // sound + banner cues for the renderer to drain
    this.startDay();
  }

  startDay() {
    this.hour = DAY_START_HOUR;
    this.weather = this.random.pick(WEATHERS).id;
    this.weatherTimer = this.random.range(70, 130);
    this.spotId = 'pier';
    this.baitId = 'worm';
    this.phase = 'ready';
    this.phaseTime = 0;
    this.charge = 0;          // 0..1 while the cast is charging
    this.castMetres = 0;
    this.bobber = { x: 0.62, dip: 0 }; // x is 0..1 across the water
    this.waitFor = 0;         // seconds until the next nibble or bite
    this.nibblesLeft = 0;
    this.biteWindow = 0;      // seconds left to strike
    this.hooked = null;       // the fish on the line, while reeling
    this.tension = 0;         // 0 slack .. 1 at the line's cap
    this.lineDistance = 0;    // metres of line still out
    this.stamina = 1;         // hooked fish stamina 0..1
    this.fishPull = 0;        // how hard the fish runs right now
    this.leapTimer = 0;
    this.leaping = 0;         // seconds left in a leap arc
    this.lastCatch = null;
    this.message = 'Hold to charge your cast';
    this.dayLog = [];         // {speciesId, name, cm, kg, coins, hour}
    this.dayCoins = 0;
    this.casts = 0;
    this.goalCoins = 230 + (this.dayNumber - 1) * 130;
    this.goalSpecies = Math.min(3 + this.dayNumber, 8);
    this.panel = null;        // 'shop' | 'journal' | 'help' | null
    this.shopCursor = 0;
    this.banner = null;       // {text, seconds}
  }

  get stats() { return tackleStats(this.owned); }
  get speciesToday() { return new Set(this.dayLog.map((c) => c.speciesId)).size; }
  get goalMet() { return this.dayCoins >= this.goalCoins && this.speciesToday >= this.goalSpecies; }
  clockText() {
    const h = Math.floor(this.hour);
    const m = Math.floor((this.hour - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  say(text, seconds = 2.2) { this.banner = { text, seconds }; }
  cue(name) { this.events.push(name); }

  chooseSpot(spotId) {
    if (this.phase !== 'ready' && this.phase !== 'caught') return false;
    this.spotId = spotId;
    this.message = `${SPOTS.find((s) => s.id === spotId).name} — hold to cast`;
    return true;
  }

  chooseBait(baitId) {
    if (this.phase !== 'ready' && this.phase !== 'caught') return false;
    this.baitId = baitId;
    this.message = `${BAITS.find((b) => b.id === baitId).name} on the hook`;
    return true;
  }

  // The one button goes down.
  press() {
    if (this.panel) return;
    if (this.phase === 'ready' || this.phase === 'caught' || this.phase === 'escaped') {
      this.phase = 'charging';
      this.phaseTime = 0;
      this.charge = 0;
      this.lastCatch = this.phase === 'charging' ? this.lastCatch : null;
      this.message = 'Charging… release to cast';
    } else if (this.phase === 'bite') {
      this.strike();
    } else if (this.phase === 'nibble' || this.phase === 'waiting') {
      // Striking at a nibble spooks the fish: reading the bobber matters.
      this.phase = 'escaped';
      this.phaseTime = 0;
      this.message = 'Too soon — that was only a nibble';
      this.say('Spooked it! Wait for the plunge');
      this.cue('lineSnap');
    }
  }

  // The one button comes up.
  release() {
    if (this.phase !== 'charging') return;
    const stats = this.stats;
    this.castMetres = Math.round(6 + this.charge * (stats.castMetres - 6));
    this.bobber.x = 0.3 + this.charge * 0.62;
    this.phase = 'casting';
    this.phaseTime = 0;
    this.casts += 1;
    this.message = `Cast ${this.castMetres} m…`;
    this.cue('castWhoosh');
  }

  strike() {
    const stats = this.stats;
    const fast = this.biteWindow > stats.strikeSeconds * 0.55;
    const species = this.pickSpecies();
    const sizeT = Math.pow(this.random.next(), 1.4);
    const cm = Math.round(species.sizeCm[0] + sizeT * (species.sizeCm[1] - species.sizeCm[0]));
    const kg = +(species.weightKg[0] + sizeT * (species.weightKg[1] - species.weightKg[0])).toFixed(1);
    this.hooked = { species, cm, kg, perfect: fast, seed: this.random.int(1, 99999) };
    this.phase = 'reeling';
    this.phaseTime = 0;
    this.lineDistance = this.castMetres;
    this.stamina = 1;
    this.tension = 0.45;
    this.fishPull = 0.4;
    this.leapTimer = this.random.range(1.2, 2.4);
    this.leaping = 0;
    this.message = fast ? 'PERFECT HOOK! Feather the tension' : 'Hooked! Feather the tension';
    if (fast) this.say('PERFECT HOOK +bonus');
    this.cue('strikeSnap');
  }

  pickSpecies() {
    const stats = this.stats;
    const pairs = SPECIES.map((s) => [
      s, feedingWeight(s, this.spotId, this.baitId, this.hour, this.weather, stats.rarePull),
    ]);
    // A longer cast reaches deeper, rarer water.
    const deepBonus = this.castMetres / Math.max(10, stats.castMetres);
    for (const pair of pairs) {
      if (pair[0].tier === 'Rare' || pair[0].tier === 'Legend') pair[1] *= 0.6 + deepBonus;
    }
    return this.random.weighted(pairs);
  }

  landFish() {
    const { species, cm, kg, perfect } = this.hooked;
    const sizeBonus = Math.round(species.coins * (cm / species.sizeCm[1]) * 0.6);
    const perfectBonus = perfect ? Math.round(species.coins * this.stats.perfectBonus) : 0;
    const coins = Math.round((species.coins + sizeBonus + perfectBonus) * 0.58);
    const entry = { speciesId: species.id, name: species.name, cm, kg, coins, hour: this.hour, perfect };
    this.dayLog.push(entry);
    this.dayCoins += coins;
    this.coins += coins;
    const known = this.journal[species.id] ?? { count: 0, bestCm: 0 };
    known.count += 1;
    known.bestCm = Math.max(known.bestCm, cm);
    this.journal[species.id] = known;
    this.lastCatch = { ...entry, species, isNew: known.count === 1 };
    this.hooked = null;
    this.phase = 'caught';
    this.phaseTime = 0;
    this.message = `${species.name} counted! +${coins} coins`;
    this.cue('catchChime');
    this.cue('coinClink');
  }

  loseFish(reason) {
    this.hooked = null;
    this.phase = 'escaped';
    this.phaseTime = 0;
    this.message = reason;
    this.say(reason);
    this.cue('lineSnap');
  }

  buy(ladderId) {
    const next = nextRung(ladderId, this.owned);
    if (!next) return { ok: false, why: 'Top of the shelf already' };
    if (this.coins < next.rung.price) return { ok: false, why: `Need ${next.rung.price} coins` };
    this.coins -= next.rung.price;
    this.owned[ladderId] = next.index;
    this.cue('coinClink');
    return { ok: true, why: `${next.rung.name} is yours` };
  }

  // Advance the lake. `holding` is the one button's current state.
  update(dt, holding) {
    this.phaseTime += dt;
    if (this.banner) {
      this.banner.seconds -= dt;
      if (this.banner.seconds <= 0) this.banner = null;
    }
    if (this.phase !== 'dayend') {
      this.hour += dt * HOURS_PER_SECOND;
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        this.weather = this.random.pick(WEATHERS).id;
        this.weatherTimer = this.random.range(70, 130);
        this.say(`Weather turns: ${WEATHERS.find((w) => w.id === this.weather).name}`);
      }
      if (this.hour >= DAY_END_HOUR) {
        this.hour = DAY_END_HOUR;
        this.phase = 'dayend';
        this.phaseTime = 0;
        this.bestDayCoins = Math.max(this.bestDayCoins, this.dayCoins);
        this.cue('dayEndBell');
        return;
      }
    }

    switch (this.phase) {
      case 'charging': {
        this.charge = Math.min(1, this.phaseTime / 1.15);
        if (!holding && this.phaseTime > 0.05) this.release();
        break;
      }
      case 'casting': {
        if (this.phaseTime >= 0.85) {
          this.phase = 'waiting';
          this.phaseTime = 0;
          this.nibblesLeft = this.random.int(0, 2);
          this.waitFor = this.random.range(1.6, 4.2);
          this.message = 'Watch the bobber…';
          this.cue('bobberPlop');
        }
        break;
      }
      case 'waiting': {
        this.bobber.dip = Math.max(0, this.bobber.dip - dt * 3);
        if (this.phaseTime >= this.waitFor) {
          this.phaseTime = 0;
          if (this.nibblesLeft > 0) {
            this.nibblesLeft -= 1;
            this.phase = 'nibble';
            this.waitFor = this.random.range(0.7, 1.4);
            this.bobber.dip = 0.45;
            this.message = 'A nibble… not yet';
            this.cue('nibbleTick');
          } else {
            this.phase = 'bite';
            this.biteWindow = this.stats.strikeSeconds;
            this.bobber.dip = 1;
            this.message = 'IT PLUNGES — STRIKE!';
            this.cue('bobberPlop');
          }
        }
        break;
      }
      case 'nibble': {
        this.bobber.dip = Math.max(0.15, this.bobber.dip - dt * 1.2);
        if (this.phaseTime >= this.waitFor) {
          this.phase = 'waiting';
          this.phaseTime = 0;
          this.waitFor = this.random.range(1.2, 3.2);
          this.message = 'Watch the bobber…';
        }
        break;
      }
      case 'bite': {
        this.biteWindow -= dt;
        this.bobber.dip = 1;
        if (this.biteWindow <= 0) this.loseFish('It spat the hook — strike faster');
        break;
      }
      case 'reeling': this.updateReeling(dt, holding); break;
      case 'caught':
      case 'escaped': {
        if (this.phaseTime > 6) { this.phase = 'ready'; this.phaseTime = 0; this.message = 'Hold to charge your cast'; }
        break;
      }
      default: break;
    }
  }

  updateReeling(dt, holding) {
    const fish = this.hooked;
    const fight = fish.species.fight;
    // The fish surges and rests in readable waves; leaps spike the pull.
    this.leapTimer -= dt;
    if (this.leapTimer <= 0 && this.leaping <= 0) {
      this.leaping = 0.85;
      this.leapTimer = this.random.range(2.2, 4.2) / Math.min(2, fight);
      this.cue('fishLeap');
    }
    if (this.leaping > 0) this.leaping -= dt;
    const surge = 0.5 + 0.5 * Math.sin(this.phaseTime * (1.1 + fight * 0.35) + fish.seed % 7);
    const leapSpike = this.leaping > 0 ? 0.55 : 0;
    this.fishPull = (0.25 + surge * 0.75 + leapSpike) * Math.min(1.6, fight * 0.62) * (0.35 + this.stamina * 0.65);

    const cap = this.stats.tensionCap;
    if (holding) {
      this.tension += dt * (0.68 + this.fishPull * 0.62) / cap;
      this.lineDistance -= dt * (2.3 + (1 - this.stamina) * 2.0) * (this.tension > 0.25 ? 1 : 0.4);
      this.stamina -= dt * 0.04 * (this.tension > 0.35 && this.tension < 0.9 ? 1.5 : 0.7);
      if (Math.random() < dt * 9) this.cue('reelClick');
    } else {
      this.tension -= dt * 0.85 / cap;
      this.lineDistance += dt * this.fishPull * 1.5; // slack lets it run
      this.stamina += dt * 0.012; // and catch its breath
    }
    this.tension = Math.max(0, this.tension);
    this.stamina = Math.max(0, Math.min(1, this.stamina));
    this.lineDistance = Math.max(0, this.lineDistance);

    if (this.tension >= 1) return this.loseFish('SNAP! The line gave way');
    if (this.lineDistance > this.castMetres + 14) return this.loseFish('It ran to deep water and shook free');
    if (this.lineDistance <= 0.5) return this.landFish();
    this.message = this.tension > 0.82 ? 'EASE OFF — near the snap!'
      : this.tension < 0.18 ? 'Too slack — reel, reel!'
      : 'In the green — keep feathering';
  }

  nextDay() {
    this.dayNumber += 1;
    this.startDay();
  }

  snapshot() {
    return {
      dayNumber: this.dayNumber, coins: this.coins, owned: this.owned,
      journal: this.journal, bestDayCoins: this.bestDayCoins,
    };
  }

  drainEvents() {
    const out = this.events;
    this.events = [];
    return out;
  }
}

export { speciesById };
