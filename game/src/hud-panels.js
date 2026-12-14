// hud-panels.js — everything the angler reads: clock and coins up top,
// the day log and spot/bait chips at the side, tension and prompts over
// the water, and the shop, journal, help and day-end panels.

import { VIEW, roundedRect, bobberPoint } from './lake-scene.js';
import { SPOTS, BAITS, WEATHERS, SPECIES, spotById, baitById } from './fish-species.js';
import { TACKLE_LADDERS, nextRung } from './tackle-shop.js';
import { drawFish } from './fish-art.js';

const INK = '#2c2118';
const PAPER = '#fff6e3';
const PANEL = '#fdf0d5';
const ACCENT = '#c95436';
const TEAL = '#256b69';

export const LAYOUT = {
  panelX: VIEW.sceneRight,
  spotChips: SPOTS.map((s, i) => ({ id: s.id, x: 886, y: 486 + i * 44, w: 376, h: 38 })),
  baitChips: BAITS.map((b, i) => ({
    id: b.id, x: 886 + (i % 2) * 192, y: 650 + Math.floor(i / 2) * 42, w: 184, h: 36,
  })),
  panelButtons: [
    { id: 'shop', label: 'Tackle Shop', x: 886, y: 742, w: 122, h: 40 },
    { id: 'journal', label: 'Journal', x: 1016, y: 742, w: 122, h: 40 },
    { id: 'help', label: '? Help', x: 1146, y: 742, w: 116, h: 40 },
  ],
};

export function shopBuyButtons() {
  return TACKLE_LADDERS.map((ladder, i) => ({
    id: ladder.id, x: 872, y: 252 + i * 138, w: 176, h: 52,
  }));
}

function text(ctx, str, x, y, size, colour = INK, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function coinIcon(ctx, x, y, r = 11) {
  ctx.fillStyle = '#f2b63c';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97e1e';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r - 2.5, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'c', x, y + 1, r * 1.15, '#8a5f10', 'center');
}

function weatherIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'sunny') {
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'windy') {
    ctx.strokeStyle = '#7fa8c9';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (const [dy, w] of [[-8, 30], [1, 38], [10, 26]]) {
      ctx.beginPath();
      ctx.moveTo(-w / 2, dy);
      ctx.quadraticCurveTo(w / 4, dy - 7, w / 2, dy);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = id === 'rain' ? '#8aa3b8' : '#c8d4dc';
    for (const [dx, dy, r] of [[-10, 2, 11], [4, -4, 14], [15, 3, 10]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    if (id === 'rain') {
      ctx.strokeStyle = '#5e93b8';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath(); ctx.moveTo(dx, 12); ctx.lineTo(dx - 4, 22); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawTopBar(ctx, game) {
  ctx.fillStyle = '#233447';
  ctx.fillRect(0, 0, VIEW.width, VIEW.topBar);
  ctx.fillStyle = '#f2b63c';
  ctx.fillRect(0, VIEW.topBar - 4, VIEW.width, 4);
  text(ctx, 'AMBERWATER ANGLER', 22, 34, 27, '#ffe9c4');
  text(ctx, `Day ${game.dayNumber}`, 408, 34, 20, '#bcd3e2');
  // Clock with a little sun-arc.
  text(ctx, game.clockText(), 520, 34, 32, '#ffffff', 'center');
  const weather = WEATHERS.find((w) => w.id === game.weather);
  weatherIcon(ctx, game.weather, 612, 32);
  text(ctx, weather.name, 642, 34, 21, '#ffe9c4');
  coinIcon(ctx, 806, 33, 13);
  text(ctx, `${game.coins}`, 828, 34, 28, '#ffd98a');
  // Goal, always in sight.
  const goalText = `Goal ${game.dayCoins}/${game.goalCoins} coins · ${game.speciesToday}/${game.goalSpecies} species`;
  text(ctx, goalText, 1258, 34, 21, game.goalMet ? '#9fe8b0' : '#ffe9c4', 'right');
}

function progressBar(ctx, x, y, w, frac, colour, label) {
  ctx.fillStyle = '#e6d3ac';
  roundedRect(ctx, x, y, w, 18, 9); ctx.fill();
  ctx.fillStyle = colour;
  if (frac > 0) {
    roundedRect(ctx, x, y, Math.max(18, w * Math.min(1, frac)), 18, 9); ctx.fill();
  }
  text(ctx, label, x + w / 2, y + 10, 14.5, INK, 'center');
}

export function drawDayPanel(ctx, game) {
  const x = LAYOUT.panelX;
  ctx.fillStyle = PANEL;
  ctx.fillRect(x, VIEW.topBar, VIEW.width - x, VIEW.height - VIEW.topBar);
  ctx.fillStyle = '#d9b878';
  ctx.fillRect(x, VIEW.topBar, 4, VIEW.height - VIEW.topBar);
  text(ctx, 'DAY LOG', x + 20, 96, 27, INK);
  coinIcon(ctx, x + 268, 95, 12);
  text(ctx, `+${game.dayCoins} today`, x + 288, 96, 21, '#8a5f10');
  progressBar(ctx, x + 20, 116, 372, game.dayCoins / game.goalCoins, '#f2b63c',
    `${game.dayCoins} / ${game.goalCoins} coins`);
  progressBar(ctx, x + 20, 140, 372, game.speciesToday / game.goalSpecies, TEAL,
    `${game.speciesToday} / ${game.goalSpecies} species`);
  // Counted catches, newest last, each with its coin worth.
  if (game.dayLog.length === 0) {
    text(ctx, 'No fish counted yet.', x + 20, 196, 20, '#7a6a52', 'left', 'normal');
    text(ctx, 'Your first cast is waiting…', x + 20, 226, 20, '#7a6a52', 'left', 'normal');
  } else {
    const rows = game.dayLog.slice(-6);
    rows.forEach((entry, i) => {
      const y = 188 + i * 40;
      const species = SPECIES.find((s) => s.id === entry.speciesId);
      drawFish(ctx, species, x + 78, y, 58, 0, 0.3, entry.cm, 0);
      text(ctx, `${game.dayLog.length - rows.length + i + 1}. ${entry.name}`, x + 114, y - 8, 19.5);
      text(ctx, `${entry.cm} cm · ${entry.kg} kg${entry.perfect ? ' · PERFECT' : ''}`,
        x + 114, y + 13, 15.5, '#7a6a52', 'left', 'normal');
      coinIcon(ctx, x + 330, y, 10);
      text(ctx, `+${entry.coins}`, x + 346, y, 20, '#8a5f10');
    });
    if (game.dayLog.length > 6) {
      text(ctx, `…and ${game.dayLog.length - 6} earlier`, x + 20, 436, 16, '#7a6a52', 'left', 'normal');
    }
  }
  if (game.dayLog.length <= 3) {
    const notesY = 188 + Math.max(1, game.dayLog.length) * 40 + 18;
    ctx.fillStyle = '#fffaf0';
    roundedRect(ctx, x + 20, notesY, 372, 118, 14); ctx.fill();
    ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 2;
    roundedRect(ctx, x + 20, notesY, 372, 118, 14); ctx.stroke();
    text(ctx, 'LAKE NOTES', x + 38, notesY + 24, 16.5, TEAL);
    const spot = spotById(game.spotId);
    const bait = baitById(game.baitId);
    text(ctx, `${spot.name}: ${spot.blurb}.`, x + 38, notesY + 52, 17.5, INK, 'left', 'normal');
    text(ctx, `${bait.name}: ${bait.blurb}.`, x + 38, notesY + 78, 17.5, INK, 'left', 'normal');
    text(ctx, 'Species feed by spot, bait, hour, weather.', x + 38, notesY + 102, 15.5, '#7a6a52', 'left', 'normal');
  }
  text(ctx, 'FISHING SPOT  (1 · 2 · 3)', x + 20, 466, 17, TEAL);
  for (const chip of LAYOUT.spotChips) {
    const spot = spotById(chip.id);
    const active = game.spotId === chip.id;
    ctx.fillStyle = active ? TEAL : '#fffaf0';
    roundedRect(ctx, chip.x, chip.y, chip.w, chip.h, 10); ctx.fill();
    ctx.strokeStyle = active ? TEAL : '#d9b878';
    ctx.lineWidth = 2;
    roundedRect(ctx, chip.x, chip.y, chip.w, chip.h, 10); ctx.stroke();
    text(ctx, spot.name, chip.x + 14, chip.y + chip.h / 2, 20, active ? '#ffffff' : INK);
    text(ctx, spot.blurb, chip.x + chip.w - 12, chip.y + chip.h / 2, 15.5,
      active ? '#cfe8e2' : '#7a6a52', 'right', 'normal');
  }
  text(ctx, 'BAIT  (Q · W · E · R)', x + 20, 632, 17, TEAL);
  for (const chip of LAYOUT.baitChips) {
    const bait = baitById(chip.id);
    const active = game.baitId === chip.id;
    ctx.fillStyle = active ? ACCENT : '#fffaf0';
    roundedRect(ctx, chip.x, chip.y, chip.w, chip.h, 10); ctx.fill();
    ctx.strokeStyle = active ? ACCENT : '#d9b878';
    ctx.lineWidth = 2;
    roundedRect(ctx, chip.x, chip.y, chip.w, chip.h, 10); ctx.stroke();
    text(ctx, bait.name, chip.x + chip.w / 2, chip.y + chip.h / 2, 18.5, active ? '#ffffff' : INK, 'center');
  }
  for (const btn of LAYOUT.panelButtons) {
    ctx.fillStyle = '#233447';
    roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
    text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2, 18, '#ffe9c4', 'center');
  }
}

// The big readable prompt over the water: what the one button does now.
export function drawActionPrompt(ctx, game, time) {
  const prompts = {
    ready: 'HOLD TO CHARGE CAST',
    charging: `CASTING POWER ${Math.round(game.charge * 100)}% — RELEASE!`,
    casting: `Cast away — ${game.castMetres} m`,
    waiting: 'WATCH THE BOBBER…',
    nibble: 'A nibble… not yet',
    bite: 'STRIKE! TAP NOW!',
    reeling: game.tension > 0.82 ? 'EASE OFF — NEAR THE SNAP!'
      : game.tension < 0.18 ? 'HOLD TO REEL — TOO SLACK' : 'HOLD TO REEL · FEATHER IT',
    caught: 'COUNTED! HOLD FOR NEXT CAST',
    escaped: 'HOLD TO CAST AGAIN',
    dayend: 'THE DAY IS DONE',
  };
  const label = prompts[game.phase] ?? '';
  const pulse = game.phase === 'bite' ? 1 + Math.sin(time * 18) * 0.045 : 1;
  ctx.save();
  ctx.translate(VIEW.sceneRight / 2, 756);
  ctx.scale(pulse, pulse);
  ctx.font = 'bold 27px Georgia, serif';
  const w = ctx.measureText(label).width + 56;
  ctx.fillStyle = game.phase === 'bite' ? ACCENT : 'rgba(35,52,71,0.92)';
  roundedRect(ctx, -w / 2, -27, w, 54, 27); ctx.fill();
  ctx.strokeStyle = '#f2b63c';
  ctx.lineWidth = 3;
  roundedRect(ctx, -w / 2, -27, w, 54, 27); ctx.stroke();
  text(ctx, label, 0, 1, 27, '#fff6e3', 'center');
  ctx.restore();
  if (game.message && game.phase !== 'bite') {
    text(ctx, game.message, VIEW.sceneRight / 2, 706, 20, '#ffffff', 'center');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.restore();
  }
}

// Charge meter while winding up, tension gauge while reeling.
export function drawGauges(ctx, game) {
  if (game.phase === 'charging') {
    const x = 234; const y = 648; const w = 400;
    ctx.fillStyle = 'rgba(35,52,71,0.9)';
    roundedRect(ctx, x - 14, y - 34, w + 28, 66, 14); ctx.fill();
    text(ctx, `CAST ${Math.round(6 + game.charge * (game.stats.castMetres - 6))} m`, x + w / 2, y - 16, 19, '#ffe9c4', 'center');
    ctx.fillStyle = '#e6d3ac';
    roundedRect(ctx, x, y, w, 20, 10); ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#7fc97f');
    grad.addColorStop(0.7, '#f2b63c');
    grad.addColorStop(1, '#d95436');
    ctx.fillStyle = grad;
    if (game.charge > 0.01) { roundedRect(ctx, x, y, w * game.charge, 20, 10); ctx.fill(); }
  }
  if (game.phase === 'reeling' && game.hooked) {
    const x = 164; const y = 618; const w = 540;
    ctx.fillStyle = 'rgba(35,52,71,0.92)';
    roundedRect(ctx, x - 16, y - 48, w + 32, 112, 16); ctx.fill();
    text(ctx, `LINE TENSION — ${game.hooked.species.name} · ${game.lineDistance.toFixed(0)} m out`,
      x + w / 2, y - 30, 19, '#ffe9c4', 'center');
    // Slack / green / snap zones.
    const zones = [[0, 0.18, '#7fa8c9', 'SLACK'], [0.18, 0.82, '#58b368', 'GREEN'], [0.82, 1, '#d95436', 'SNAP']];
    for (const [from, to, colour, label] of zones) {
      ctx.fillStyle = colour;
      ctx.fillRect(x + from * w, y, (to - from) * w, 24);
      text(ctx, label, x + ((from + to) / 2) * w, y + 13, 15, '#ffffff', 'center');
    }
    ctx.strokeStyle = '#fff6e3';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, 24);
    // Needle.
    const nx = x + Math.min(1, game.tension) * w;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(nx, y - 6); ctx.lineTo(nx - 8, y - 18); ctx.lineTo(nx + 8, y - 18);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 2, y - 4, 4, 32);
    // Fish stamina under the gauge.
    text(ctx, 'FISH STAMINA', x, y + 44, 14.5, '#bcd3e2');
    ctx.fillStyle = '#41586e';
    roundedRect(ctx, x + 128, y + 36, w - 128, 15, 7); ctx.fill();
    ctx.fillStyle = game.stamina > 0.35 ? '#f2b63c' : '#d95436';
    if (game.stamina > 0.01) { roundedRect(ctx, x + 128, y + 36, (w - 128) * game.stamina, 15, 7); ctx.fill(); }
  }
}

// The plunge, impossible to miss: a huge ! and a shrinking strike ring.
export function drawBiteSignal(ctx, game, time) {
  if (game.phase !== 'bite') return;
  const b = bobberPoint(game, time);
  const frac = Math.max(0, game.biteWindow / game.stats.strikeSeconds);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(b.x, b.y - 92, 44, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = ACCENT;
  ctx.beginPath(); ctx.arc(b.x, b.y - 92, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff6e3';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(b.x, b.y - 92, 38, 0, Math.PI * 2); ctx.stroke();
  text(ctx, '!', b.x, b.y - 90, 56, '#ffffff', 'center');
  text(ctx, 'STRIKE!', b.x, b.y - 152, 30, '#ffffff', 'center');
}

// The catch card: big fish, its name, its weight in coins, counted.
export function drawCatchCard(ctx, game, time) {
  if (game.phase !== 'caught' || !game.lastCatch) return;
  const c = game.lastCatch;
  const rise = Math.min(1, game.phaseTime / 0.45);
  const ease = 1 - Math.pow(1 - rise, 3);
  const cx = VIEW.sceneRight / 2;
  const cy = 330 - (1 - ease) * 60;
  ctx.save();
  ctx.globalAlpha = ease;
  ctx.fillStyle = 'rgba(35,52,71,0.35)';
  roundedRect(ctx, cx - 252, cy - 168 + 10, 520, 348, 24); ctx.fill();
  ctx.fillStyle = PAPER;
  roundedRect(ctx, cx - 260, cy - 178, 520, 348, 24); ctx.fill();
  ctx.strokeStyle = '#f2b63c';
  ctx.lineWidth = 5;
  roundedRect(ctx, cx - 260, cy - 178, 520, 348, 24); ctx.stroke();
  text(ctx, c.isNew ? 'NEW SPECIES!' : 'CAUGHT & COUNTED', cx, cy - 142, 25, ACCENT, 'center');
  const wag = Math.sin(time * 7) * 0.55;
  drawFish(ctx, c.species, cx, cy - 52, 302, Math.sin(time * 2.4) * 0.05, wag, c.cm, 0.4);
  text(ctx, c.name, cx, cy + 44, 40, INK, 'center');
  text(ctx, `${c.species.tier} · ${c.cm} cm · ${c.kg} kg${c.perfect ? ' · PERFECT HOOK' : ''}`,
    cx, cy + 82, 21, '#7a6a52', 'center', 'normal');
  coinIcon(ctx, cx - 196, cy + 126, 15);
  text(ctx, `+${c.coins} coins`, cx - 172, cy + 127, 30, '#8a5f10');
  text(ctx, `Day total ${game.dayCoins} · ${game.dayLog.length} fish`, cx + 228, cy + 127, 19, TEAL, 'right');
  ctx.restore();
}

export function drawBanner(ctx, game) {
  if (!game.banner) return;
  ctx.font = 'bold 24px Georgia, serif';
  const w = ctx.measureText(game.banner.text).width + 48;
  ctx.fillStyle = 'rgba(201,84,54,0.95)';
  roundedRect(ctx, VIEW.sceneRight / 2 - w / 2, 92, w, 48, 24); ctx.fill();
  text(ctx, game.banner.text, VIEW.sceneRight / 2, 117, 24, '#ffffff', 'center');
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(24,36,50,0.72)';
  ctx.fillRect(0, VIEW.topBar, VIEW.width, VIEW.height - VIEW.topBar);
  ctx.fillStyle = PAPER;
  roundedRect(ctx, 90, 104, 1100, 640, 26); ctx.fill();
  ctx.strokeStyle = '#f2b63c';
  ctx.lineWidth = 5;
  roundedRect(ctx, 90, 104, 1100, 640, 26); ctx.stroke();
  text(ctx, title, 640, 152, 38, INK, 'center');
  text(ctx, subtitle, 640, 190, 20, '#7a6a52', 'center', 'normal');
  text(ctx, 'Esc / tap outside to close', 1158, 722, 16.5, '#7a6a52', 'right', 'normal');
}

export function drawShop(ctx, game) {
  panelShell(ctx, 'TACKLE SHOP', 'Gear that changes the cast, the strike and the fight');
  coinIcon(ctx, 548, 222, 12);
  text(ctx, `You carry ${game.coins} coins`, 570, 223, 21, '#8a5f10');
  const buttons = shopBuyButtons();
  TACKLE_LADDERS.forEach((ladder, i) => {
    const y = 252 + i * 138;
    const ownedIndex = game.owned[ladder.id];
    const current = ladder.rungs[ownedIndex];
    const next = nextRung(ladder.id, game.owned);
    ctx.fillStyle = i % 2 ? '#fdf0d5' : '#fffaf0';
    roundedRect(ctx, 140, y - 14, 1000, 124, 16); ctx.fill();
    text(ctx, `${ladder.name} — ${ladder.changes}`, 168, y + 16, 23, TEAL);
    text(ctx, `Now: ${current.name}`, 168, y + 52, 21);
    // Rung pips.
    ladder.rungs.forEach((rung, r) => {
      ctx.fillStyle = r <= ownedIndex ? '#58b368' : '#e6d3ac';
      ctx.beginPath(); ctx.arc(560 + r * 34, y + 52, 11, 0, Math.PI * 2); ctx.fill();
      text(ctx, `${r + 1}`, 560 + r * 34, y + 53, 14, '#ffffff', 'center');
    });
    const btn = buttons[i];
    if (next) {
      const afford = game.coins >= next.rung.price;
      text(ctx, `Next: ${next.rung.name}`, 168, y + 86, 20, '#7a6a52', 'left', 'normal');
      ctx.fillStyle = afford ? ACCENT : '#b8a888';
      roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
      coinIcon(ctx, btn.x + 34, btn.y + btn.h / 2, 11);
      text(ctx, `Buy · ${next.rung.price}`, btn.x + 54, btn.y + btn.h / 2, 21, '#ffffff');
    } else {
      text(ctx, 'Finest on the shelf — nothing better exists', 168, y + 86, 20, '#58b368', 'left', 'normal');
      ctx.fillStyle = '#e6d3ac';
      roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 12); ctx.fill();
      text(ctx, 'MAXED', btn.x + btn.w / 2, btn.y + btn.h / 2, 21, '#7a6a52', 'center');
    }
  });
  const s = game.stats;
  text(ctx, `Cast ${s.castMetres} m · strike window ${s.strikeSeconds.toFixed(2)} s · line cap ×${s.tensionCap.toFixed(2)} · rare pull ×${s.rarePull.toFixed(1)}`,
    640, 692, 19, INK, 'center', 'normal');
}

export function drawJournal(ctx, game) {
  const found = SPECIES.filter((s) => game.journal[s.id]).length;
  panelShell(ctx, 'FISH JOURNAL', `${found} of ${SPECIES.length} species discovered — hints point at the rest`);
  SPECIES.forEach((species, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 140 + col * 512;
    const y = 228 + row * 68;
    const known = game.journal[species.id];
    ctx.fillStyle = known ? '#fffaf0' : '#efe3c8';
    roundedRect(ctx, x, y, 496, 60, 12); ctx.fill();
    if (known) {
      drawFish(ctx, species, x + 74, y + 30, 118, 0, 0.3, species.id.length * 13, 0);
      text(ctx, species.name, x + 152, y + 20, 20.5);
      text(ctx, `${species.tier} · caught ×${known.count} · best ${known.bestCm} cm`,
        x + 152, y + 44, 16, '#7a6a52', 'left', 'normal');
    } else {
      ctx.fillStyle = 'rgba(60,70,80,0.55)';
      ctx.beginPath(); ctx.ellipse(x + 74, y + 30, 52, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + 28, y + 30); ctx.lineTo(x + 4, y + 14); ctx.lineTo(x + 8, y + 46);
      ctx.closePath(); ctx.fill();
      text(ctx, '???', x + 152, y + 20, 20.5, '#7a6a52');
      text(ctx, species.hint, x + 152, y + 44, 15.5, '#7a6a52', 'left', 'normal');
    }
  });
}

export function drawHelp(ctx) {
  panelShell(ctx, 'HOW TO FISH', 'One button, read the water');
  const lines = [
    ['HOLD', 'Charge the cast — longer casts reach deeper, rarer water.'],
    ['RELEASE', 'Throw. Then watch the bobber and do nothing.'],
    ['NIBBLE', 'A teasing dip. Striking now spooks the fish.'],
    ['PLUNGE !', 'Tap fast to strike. A fast strike is a PERFECT HOOK (+coins).'],
    ['REEL', 'Hold to reel, release to ease. Keep the needle in the GREEN:'],
    ['', 'red snaps the line, slack lets the fish run and recover.'],
    ['SPOTS 1·2·3', 'Old Pier, Reed Shallows, Deep Channel — species live somewhere.'],
    ['BAIT Q·W·E·R', 'Worm, Sweet Corn, Live Minnow, Glow Lure. Match the fish.'],
    ['CLOCK', '06:00–20:00. Species feed at their hours; weather turns too.'],
    ['SHOP / JOURNAL', 'Coins buy gear that changes play; the journal keeps hints.'],
    ['KEYS', 'Space = the button · S shop · J journal · H help · M mute.'],
  ];
  lines.forEach(([key, line], i) => {
    const y = 246 + i * 42;
    text(ctx, key, 330, y, 20, ACCENT, 'right');
    text(ctx, line, 356, y, 20, INK, 'left', 'normal');
  });
}

export function drawDayEnd(ctx, game) {
  panelShell(ctx, `DAY ${game.dayNumber} — THE LAKE AT DUSK`,
    game.goalMet ? 'Goal met! The village eats well tonight.' : 'The goal slipped away — tomorrow the lake resets.');
  const best = game.dayLog.reduce((a, c) => (!a || c.coins > a.coins ? c : a), null);
  const rows = [
    ['Fish counted', `${game.dayLog.length}`],
    ['Species found', `${game.speciesToday} of ${game.goalSpecies} goal`],
    ['Coins earned', `${game.dayCoins} of ${game.goalCoins} goal`],
    ['Best catch', best ? `${best.name} · ${best.cm} cm · +${best.coins}` : '—'],
    ['Casts made', `${game.casts}`],
    ['Best day ever', `${Math.max(game.bestDayCoins, game.dayCoins)} coins`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 268 + i * 52;
    text(ctx, label, 470, y, 23, '#7a6a52', 'right', 'normal');
    text(ctx, value, 500, y, 25);
  });
  if (best) {
    const species = SPECIES.find((s) => s.id === best.speciesId);
    drawFish(ctx, species, 640, 616, 300, -0.04, 0.4, best.cm, 0.2);
  }
  ctx.fillStyle = ACCENT;
  roundedRect(ctx, 490, 656, 300, 56, 16); ctx.fill();
  text(ctx, 'CAST INTO DAY ' + (game.dayNumber + 1), 640, 685, 23, '#ffffff', 'center');
}

export const DAY_END_BUTTON = { x: 490, y: 656, w: 300, h: 56 };
