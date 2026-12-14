// main.js — boots Amberwater Angler: restores the saved angler, wires
// input and sound to the engine, and paints lake + HUD every frame.
// ?shot=reel|bite|catch|shop stages a frozen morning for screenshots.

import { FishingDay } from './fishing-engine.js';
import { LakeSounds } from './sound-synth.js';
import { attachControls } from './input-controls.js';
import { drawLake } from './lake-scene.js';
import {
  drawTopBar, drawDayPanel, drawActionPrompt, drawGauges,
  drawBiteSignal, drawCatchCard, drawBanner,
  drawShop, drawJournal, drawHelp, drawDayEnd,
} from './hud-panels.js';
import { SHOT_SCENES } from './shot-scenes.js';

const SAVE_KEY = 'amberwater-angler-v1';

function loadSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const game = new FishingDay(20261214, shotName ? null : loadSaved());
const sounds = new LakeSounds();

function persist() {
  if (shotName) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game.snapshot()));
  } catch {
    // A full or blocked store never stops the fishing.
  }
}

let staged = null;
if (shotName && SHOT_SCENES[shotName]) {
  staged = SHOT_SCENES[shotName](game);
  game.drainEvents();
}

const input = attachControls(canvas, game, sounds, persist);

// Exposed for the headless playtest bot: the real engine, live.
window.amberwater = { game, input };

let lastStamp = performance.now();
let lakeTime = staged ? 12.6 : 0;
let saveTimer = 0;

function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!staged?.freeze) {
    lakeTime += dt;
    if (!game.panel) game.update(dt, input.holding);
    for (const cue of game.drainEvents()) {
      if (typeof sounds[cue] === 'function') sounds[cue]();
    }
    saveTimer += dt;
    if (saveTimer > 4) { saveTimer = 0; persist(); }
  }
  drawLake(ctx, game, lakeTime);
  drawDayPanel(ctx, game);
  drawTopBar(ctx, game);
  drawGauges(ctx, game);
  drawBiteSignal(ctx, game, lakeTime);
  drawCatchCard(ctx, game, lakeTime);
  drawBanner(ctx, game);
  drawActionPrompt(ctx, game, lakeTime);
  if (game.panel === 'shop') drawShop(ctx, game);
  else if (game.panel === 'journal') drawJournal(ctx, game);
  else if (game.panel === 'help') drawHelp(ctx);
  else if (game.phase === 'dayend') drawDayEnd(ctx, game);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
