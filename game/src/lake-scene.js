// lake-scene.js — paints Amberwater itself: sky by the hour, far shore,
// pier and angler, water with weather on it, the line, bobber and fish.
// Everything is canvas paths; the mood changes from dawn to dusk.

import { drawFish } from './fish-art.js';

export const VIEW = { width: 1280, height: 800, sceneRight: 868, waterY: 458, topBar: 66 };

// Sky palettes keyed by hour: [top, horizon, waterTop, waterDeep, sun]
const SKIES = [
  [6, ['#7fa8c9', '#f6c177', '#7fb3b0', '#2e6b73', '#ffd98a']],
  [9, ['#6fb3dd', '#cfe8ef', '#6db3b8', '#256b78', '#fff3b0']],
  [13, ['#5ea9dd', '#dff2f2', '#5faeb8', '#1f6375', '#fff8c8']],
  [16, ['#6f9fd0', '#f2ddae', '#6aa8a8', '#2a6470', '#ffe29a']],
  [18.5, ['#7a7fb8', '#f49a6a', '#7a8ba8', '#33486b', '#ffb36b']],
  [20, ['#3d4a7a', '#c96f5a', '#4a5f85', '#22314f', '#ff9a5c']],
];

export function skyAt(hour) {
  let a = SKIES[0];
  let b = SKIES[SKIES.length - 1];
  for (let i = 0; i < SKIES.length - 1; i++) {
    if (hour >= SKIES[i][0] && hour <= SKIES[i + 1][0]) { a = SKIES[i]; b = SKIES[i + 1]; break; }
  }
  const t = a === b ? 0 : (hour - a[0]) / (b[0] - a[0]);
  const mix = (c1, c2) => {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const [r1, g1, b1] = p(c1);
    const [r2, g2, b2] = p(c2);
    return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(g1 + (g2 - g1) * t)},${Math.round(b1 + (b2 - b1) * t)})`;
  };
  return a[1].map((c, i) => mix(c, b[1][i]));
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundedRect };

function drawSky(ctx, game, time) {
  const [top, horizon] = skyAt(game.hour);
  const grad = ctx.createLinearGradient(0, VIEW.topBar, 0, VIEW.waterY);
  grad.addColorStop(0, top);
  grad.addColorStop(1, horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.topBar, VIEW.sceneRight, VIEW.waterY - VIEW.topBar);
  // Sun travels the same arc the clock does.
  const dayT = (game.hour - 6) / 14;
  const sunX = 215 + dayT * 540;
  const sunY = VIEW.waterY - 40 - Math.sin(dayT * Math.PI) * 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,226,150,0.95)');
  glow.addColorStop(0.35, 'rgba(255,200,110,0.45)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = skyAt(game.hour)[4];
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // Clouds drift; rain clouds sit lower and greyer.
  const grey = game.weather === 'rain' || game.weather === 'cloudy';
  for (let i = 0; i < 5; i++) {
    const speed = game.weather === 'windy' ? 26 : 7;
    const cx = ((i * 230 + time * speed) % 1020) - 90;
    const cy = 112 + (i % 3) * 44 + (grey ? 16 : 0);
    ctx.fillStyle = grey ? 'rgba(105,120,140,0.8)' : 'rgba(255,251,240,0.82)';
    for (const [dx, dy, r] of [[0, 0, 27], [29, 5, 21], [-30, 6, 19], [6, -11, 21]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (game.weather === 'rain') {
    ctx.strokeStyle = 'rgba(220,238,250,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = (i * 137 + time * 260) % VIEW.sceneRight;
      const y = VIEW.topBar + ((i * 89 + time * 520) % (VIEW.waterY - VIEW.topBar));
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  }
}

function drawFarShore(ctx, game) {
  const dusk = game.hour > 17.5;
  // Two mountain ridges, then a pine treeline on the far bank.
  ctx.fillStyle = dusk ? '#4a5578' : '#7d9bb5';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 330); ctx.lineTo(150, 238); ctx.lineTo(300, 322); ctx.lineTo(470, 222);
  ctx.lineTo(620, 318); ctx.lineTo(760, 252); ctx.lineTo(VIEW.sceneRight, 330);
  ctx.lineTo(VIEW.sceneRight, VIEW.waterY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = dusk ? '#37455f' : '#5d8568';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  ctx.lineTo(0, 392);
  for (let x = 0; x <= VIEW.sceneRight; x += 46) {
    ctx.lineTo(x + 23, 356 + ((x * 7) % 26));
    ctx.lineTo(x + 46, 392);
  }
  ctx.lineTo(VIEW.sceneRight, VIEW.waterY);
  ctx.closePath(); ctx.fill();
  // Pines.
  ctx.fillStyle = dusk ? '#26344a' : '#3d6b4a';
  for (let i = 0; i < 26; i++) {
    const x = 14 + i * 34 + ((i * 53) % 17);
    const h = 34 + ((i * 29) % 30);
    const base = VIEW.waterY - 6;
    ctx.beginPath();
    ctx.moveTo(x, base - h);
    ctx.lineTo(x - 11, base);
    ctx.lineTo(x + 11, base);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, game, time) {
  const [, , waterTop, waterDeep] = skyAt(game.hour);
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.height);
  grad.addColorStop(0, waterTop);
  grad.addColorStop(1, waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.sceneRight, VIEW.height - VIEW.waterY);
  // Sun glitter path.
  const dayT = (game.hour - 6) / 14;
  const sunX = 215 + dayT * 540;
  ctx.fillStyle = 'rgba(255,224,150,0.5)';
  for (let i = 0; i < 42; i++) {
    const y = VIEW.waterY + 12 + i * 8;
    const spread = 26 + i * 3.4;
    const wobble = Math.sin(time * 2.4 + i * 1.7) * spread * 0.5;
    const w = 16 + ((i * 37) % 40);
    ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(time * 1.8 + i));
    ctx.fillRect(sunX + wobble - w / 2, y, w, 3);
  }
  ctx.globalAlpha = 1;
  // Gentle wavelets everywhere else.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(time + i) * 14) % VIEW.sceneRight;
    const y = VIEW.waterY + 26 + ((i * 61) % 270);
    ctx.beginPath();
    ctx.arc(x, y, 16 + (i % 4) * 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  if (game.weather === 'rain') {
    ctx.strokeStyle = 'rgba(230,245,255,0.5)';
    for (let i = 0; i < 30; i++) {
      const x = (i * 211) % VIEW.sceneRight;
      const y = VIEW.waterY + 18 + ((i * 97 + time * 90) % 290);
      const r = 4 + ((time * 22 + i * 7) % 13);
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawSpotDressing(ctx, game, time) {
  // The chosen spot dresses the near water: reeds, pier posts or buoys.
  if (game.spotId === 'reeds') {
    for (let i = 0; i < 22; i++) {
      const x = 330 + i * 24 + ((i * 41) % 13);
      const h = 74 + ((i * 31) % 58);
      const sway = Math.sin(time * 1.6 + i) * (game.weather === 'windy' ? 13 : 5);
      ctx.strokeStyle = i % 3 ? '#4a7d4f' : '#63955a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.waterY + 96);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY + 96 - h * 0.6, x + sway, VIEW.waterY + 96 - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#7a5230';
        roundedRect(ctx, x + sway - 4, VIEW.waterY + 82 - h, 8, 26, 4);
        ctx.fill();
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = 390 + i * 76;
      const y = VIEW.waterY + 128 + ((i * 47) % 60);
      ctx.fillStyle = '#4f8f5f';
      ctx.beginPath(); ctx.ellipse(x, y, 30, 10, 0.2, 0, Math.PI * 2); ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = '#f6b8c9';
        ctx.beginPath(); ctx.arc(x + 8, y - 6, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (game.spotId === 'channel') {
    for (const bx of [560, 730]) {
      const bob = Math.sin(time * 2 + bx) * 4;
      ctx.fillStyle = '#d95436';
      ctx.beginPath();
      ctx.moveTo(bx - 15, VIEW.waterY + 74 + bob);
      ctx.lineTo(bx + 15, VIEW.waterY + 74 + bob);
      ctx.lineTo(bx + 8, VIEW.waterY + 104 + bob);
      ctx.lineTo(bx - 8, VIEW.waterY + 104 + bob);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(bx - 12, VIEW.waterY + 84 + bob, 24, 8);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.ellipse(bx, VIEW.waterY + 108 + bob, 30, 7, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

// Rod tip position: bends with charge and with line tension.
export function rodTip(game, time) {
  const bend = game.phase === 'charging' ? game.charge * 46
    : game.phase === 'reeling' ? game.tension * 58
    : game.phase === 'casting' ? -30 + game.phaseTime * 40
    : Math.sin(time * 1.3) * 4;
  return { x: 332 - bend * 0.55, y: 252 + bend };
}

function drawPierAndAngler(ctx, game, time) {
  const deckY = VIEW.waterY + 34;
  // Posts down into the water.
  ctx.fillStyle = '#6b4a2e';
  for (const x of [36, 128, 220, 300]) ctx.fillRect(x, deckY, 16, 150);
  // Planks.
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#96683e' : '#a97647';
    ctx.fillRect(8 + i * 47, deckY - 12, 45, 14);
  }
  ctx.fillStyle = '#7c5634';
  ctx.fillRect(8, deckY + 2, 330, 8);
  // Bucket with the day's catch peeking out, and a lantern for dusk.
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(66, deckY - 44); ctx.lineTo(112, deckY - 44); ctx.lineTo(104, deckY - 12); ctx.lineTo(74, deckY - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fa3ad';
  ctx.fillRect(64, deckY - 50, 50, 8);
  if (game.dayLog.length > 0) {
    const last = game.dayLog[game.dayLog.length - 1];
    ctx.save();
    ctx.translate(89, deckY - 52);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#7fb3b0';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-20, -13); ctx.lineTo(-16, 4); ctx.lineTo(-22, 16);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    void last;
  }
  const lanternGlow = game.hour > 16.5 ? 0.85 : 0.25;
  const lg = ctx.createRadialGradient(306, deckY - 58, 4, 306, deckY - 58, 74);
  lg.addColorStop(0, `rgba(255,190,90,${lanternGlow})`);
  lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(226, deckY - 138, 160, 160);
  ctx.fillStyle = '#3c4652';
  roundedRect(ctx, 294, deckY - 78, 24, 34, 5); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  roundedRect(ctx, 299, deckY - 72, 14, 22, 4); ctx.fill();

  // The angler: straw hat, teal coat, boots, both hands on the rod.
  const ax = 196;
  const ay = deckY - 12;
  const lean = game.phase === 'reeling' ? -game.tension * 9 : game.phase === 'charging' ? game.charge * 6 : 0;
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 62); ctx.lineTo(ax - 16, ay - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 62); ctx.lineTo(ax + 24, ay - 2); ctx.stroke();
  ctx.fillStyle = '#4a3520';
  roundedRect(ctx, ax - 30, ay - 10, 26, 10, 4); ctx.fill();
  roundedRect(ctx, ax + 12, ay - 10, 28, 10, 4); ctx.fill();
  ctx.fillStyle = '#2e7d7b';
  roundedRect(ctx, ax - 22 + lean, ay - 128, 48, 72, 16); ctx.fill();
  ctx.fillStyle = '#256b69';
  ctx.fillRect(ax - 22 + lean, ay - 74, 48, 9);
  // Scarf.
  ctx.fillStyle = '#e8873a';
  roundedRect(ctx, ax - 14 + lean, ay - 138, 36, 14, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ax - 12 + lean, ay - 128);
  ctx.quadraticCurveTo(ax - 34 + lean + Math.sin(time * 3) * 4, ay - 104, ax - 26 + lean, ay - 86);
  ctx.lineTo(ax - 10 + lean, ay - 92);
  ctx.closePath(); ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(ax + 4 + lean, ay - 150, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath(); ctx.arc(ax + 15 + lean, ay - 152, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97a52';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(ax + 12 + lean, ay - 140, 7, 0.2, 1.5); ctx.stroke();
  ctx.fillStyle = '#e8c877';
  ctx.beginPath(); ctx.ellipse(ax + 4 + lean, ay - 166, 40, 10, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 4 + lean, ay - 174, 22, 13, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c95436';
  ctx.fillRect(ax - 18 + lean, ay - 172, 44, 6);
  // Arms to the rod grip, then the rod itself, bending with the fight.
  const tip = rodTip(game, time);
  const grip = { x: ax + 34 + lean, y: ay - 104 };
  ctx.strokeStyle = '#2e7d7b';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax + 16 + lean, ay - 116); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 10 + lean, ay - 100); ctx.lineTo(grip.x + 26, grip.y - 14); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(grip.x, grip.y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x + 26, grip.y - 14, 8, 0, Math.PI * 2); ctx.fill();
  const midX = (grip.x + tip.x) / 2;
  const midY = (grip.y + tip.y) / 2 - 26;
  ctx.strokeStyle = '#5a3d22';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 12);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 10);
  ctx.quadraticCurveTo(midX, midY - 2, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 14, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7c5f22';
  ctx.beginPath(); ctx.arc(grip.x + 8, grip.y + 14, 4.5, 0, Math.PI * 2); ctx.fill();
  return tip;
}

export function bobberPoint(game, time) {
  const x = 250 + game.bobber.x * 540;
  const bob = Math.sin(time * 2.6) * 3.5;
  const y = VIEW.waterY + 66 + bob + game.bobber.dip * 22;
  return { x, y };
}

// Where the hooked fish is: distance out maps across the water,
// and a leap throws it clear in an arc with spray.
export function fishPoint(game, time) {
  const frac = game.castMetres > 0 ? Math.max(0, Math.min(1.15, game.lineDistance / game.castMetres)) : 0.6;
  const x = 360 + frac * 420;
  let y = VIEW.waterY + 92 + Math.sin(time * 3.1) * 7;
  let angle = Math.sin(time * 2.2) * 0.16 - 0.1;
  if (game.leaping > 0) {
    const t = 1 - game.leaping / 0.85;
    y -= Math.sin(t * Math.PI) * 168;
    angle = -0.85 + t * 1.55;
  }
  return { x, y, angle, frac };
}

function drawSplash(ctx, x, y, time, strength = 1) {
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = (14 + ((time * 46 + i * 17) % 44)) * strength;
    ctx.globalAlpha = Math.max(0, 0.75 - r / 80);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(240,252,255,0.95)';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI - Math.PI;
    const d = (26 + ((i * 29) % 42)) * strength;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.75 - ((time * 60 + i * 13) % 22);
    ctx.beginPath(); ctx.arc(px, py, 2.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawLineAndTackle(ctx, game, time, tip) {
  ctx.lineCap = 'round';
  if (game.phase === 'ready' || game.phase === 'dayend') {
    // Line hangs from the tip to the resting bobber by the pier.
    ctx.strokeStyle = 'rgba(255,252,240,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 26, tip.y + 120, tip.x + 6, VIEW.waterY + 58);
    ctx.stroke();
    drawBobber(ctx, tip.x + 6, VIEW.waterY + 62 + Math.sin(time * 2.4) * 3, 0);
    return;
  }
  if (game.phase === 'charging') {
    const swing = Math.sin(time * 9) * game.charge * 16;
    ctx.strokeStyle = 'rgba(255,252,240,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x - 70 - game.charge * 60, tip.y + 60 + swing, tip.x - 120 - game.charge * 70, tip.y + 130);
    ctx.stroke();
    drawBobber(ctx, tip.x - 120 - game.charge * 70, tip.y + 134, 0);
    return;
  }
  if (game.phase === 'casting') {
    const t = Math.min(1, game.phaseTime / 0.85);
    const target = bobberPoint(game, time);
    const x = tip.x + (target.x - tip.x) * t;
    const y = tip.y + (target.y - tip.y) * t - Math.sin(t * Math.PI) * 150;
    ctx.strokeStyle = 'rgba(255,252,240,0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) - 60, x, y);
    ctx.stroke();
    drawBobber(ctx, x, y, 0);
    return;
  }
  if (game.phase === 'waiting' || game.phase === 'nibble' || game.phase === 'bite') {
    const b = bobberPoint(game, time);
    const sag = game.phase === 'bite' ? 6 : 64;
    ctx.strokeStyle = 'rgba(255,252,240,0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y - 8);
    ctx.stroke();
    if (game.phase === 'bite') drawSplash(ctx, b.x, VIEW.waterY + 70, time, 1.25);
    else if (game.phase === 'nibble') drawSplash(ctx, b.x, VIEW.waterY + 68, time, 0.55);
    else {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      const r = 16 + ((time * 18) % 26);
      ctx.beginPath(); ctx.ellipse(b.x, VIEW.waterY + 70, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawBobber(ctx, b.x, b.y, game.bobber.dip);
    // A shadow circles under the bobber before the bite.
    if (game.phase !== 'waiting' || game.phaseTime > game.waitFor - 1.2) {
      ctx.save();
      ctx.translate(b.x + Math.sin(time * 1.7) * 44, VIEW.waterY + 118);
      ctx.rotate(Math.cos(time * 1.7) * 0.25);
      ctx.fillStyle = 'rgba(18,48,58,0.4)';
      ctx.beginPath(); ctx.ellipse(0, 0, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-48, 0); ctx.lineTo(-74, -15); ctx.lineTo(-70, 13);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    return;
  }
  if (game.phase === 'reeling' && game.hooked) {
    const f = fishPoint(game, time);
    const taut = game.tension;
    ctx.strokeStyle = taut > 0.82 ? '#ffdf6b' : 'rgba(255,252,240,0.97)';
    ctx.lineWidth = 2 + taut * 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sagY = Math.max(tip.y, f.y) + (1 - taut) * 90 - 12;
    ctx.quadraticCurveTo((tip.x + f.x) / 2, sagY, f.x + Math.cos(f.angle) * 66, f.y + Math.sin(f.angle) * 66 - 8);
    ctx.stroke();
    const len = 120 + Math.min(150, game.hooked.cm * 1.7);
    const wag = Math.sin(time * 11) * (0.5 + game.fishPull * 0.5);
    if (game.leaping > 0 || f.y < VIEW.waterY + 40) {
      drawSplash(ctx, f.x, VIEW.waterY + 86, time, 1.35);
    } else {
      drawSplash(ctx, f.x, f.y + 16, time, 0.9);
    }
    drawFish(ctx, game.hooked.species, f.x, f.y, len, f.angle, wag, game.hooked.seed, 0.85);
    return;
  }
  if (game.phase === 'caught' || game.phase === 'escaped') {
    ctx.strokeStyle = 'rgba(255,252,240,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 60, tip.y + 130, tip.x + 30, VIEW.waterY + 60);
    ctx.stroke();
    drawBobber(ctx, tip.x + 30, VIEW.waterY + 64, 0);
  }
}

export function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(x * 0.05) * 0.12 + dip * 0.3);
  ctx.fillStyle = '#fff6e8';
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d95436';
  ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-13, -2.5, 26, 5);
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -26); ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(0, -29, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The whole lake, back to front.
export function drawLake(ctx, game, time) {
  drawSky(ctx, game, time);
  drawFarShore(ctx, game);
  drawWater(ctx, game, time);
  drawSpotDressing(ctx, game, time);
  const tip = drawPierAndAngler(ctx, game, time);
  drawLineAndTackle(ctx, game, time, tip);
}
