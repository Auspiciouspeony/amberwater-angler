// fish-art.js — every fish is drawn from its species colours and pattern.
// One painter, fourteen silhouettes: long pike, deep bream, ribbon eel,
// whiskered catfish, patched koi. No images, only paths.

function bodyPath(ctx, len, depth) {
  const nose = len * 0.5;
  const tailBase = -len * 0.38;
  ctx.beginPath();
  ctx.moveTo(nose, 0);
  ctx.bezierCurveTo(len * 0.28, -depth, -len * 0.1, -depth * 1.05, tailBase, -depth * 0.32);
  ctx.lineTo(tailBase, depth * 0.32);
  ctx.bezierCurveTo(-len * 0.1, depth * 1.05, len * 0.28, depth, nose, 0);
  ctx.closePath();
}

function tailFin(ctx, len, depth, colour, wag) {
  const x = -len * 0.36;
  const spread = depth * (1.5 + wag * 0.35);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.quadraticCurveTo(x - len * 0.16, -spread, x - len * 0.24, -spread * 1.05);
  ctx.quadraticCurveTo(x - len * 0.13, 0, x - len * 0.24, spread * 1.05);
  ctx.quadraticCurveTo(x - len * 0.16, spread, x, 0);
  ctx.closePath();
  ctx.fill();
}

function sideFins(ctx, len, depth, colour, wag) {
  ctx.fillStyle = colour;
  // Dorsal fin along the back.
  ctx.beginPath();
  ctx.moveTo(len * 0.12, -depth * 0.92);
  ctx.quadraticCurveTo(-len * 0.05, -depth * (1.55 + wag * 0.2), -len * 0.24, -depth * 0.7);
  ctx.quadraticCurveTo(-len * 0.05, -depth * 0.82, len * 0.12, -depth * 0.92);
  ctx.fill();
  // Pectoral fin, fanned toward the viewer.
  ctx.beginPath();
  ctx.moveTo(len * 0.16, depth * 0.35);
  ctx.quadraticCurveTo(len * 0.02, depth * (1.25 + wag * 0.3), -len * 0.1, depth * 0.95);
  ctx.quadraticCurveTo(len * 0.02, depth * 0.45, len * 0.16, depth * 0.35);
  ctx.fill();
}

function paintPattern(ctx, species, len, depth, seed) {
  ctx.save();
  bodyPath(ctx, len, depth);
  ctx.clip();
  // Pale belly first, so every pattern sits on a lit underside.
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(len * 0.02, depth * 0.78, len * 0.46, depth * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  const rand = (n) => {
    const v = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(40,30,20,0.35)';
    for (let i = 0; i < 5; i++) {
      const x = len * (0.28 - i * 0.15);
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(0.18);
      ctx.fillRect(-len * 0.035, -depth * 1.1, len * 0.07, depth * 2.2);
      ctx.restore();
    }
  } else if (species.pattern === 'stripe') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = depth * 0.34;
    ctx.beginPath();
    ctx.moveTo(len * 0.44, -depth * 0.1);
    ctx.quadraticCurveTo(0, -depth * 0.35, -len * 0.38, 0);
    ctx.stroke();
  } else if (species.pattern === 'speckle' || species.pattern === 'glowdots') {
    for (let i = 0; i < 46; i++) {
      const x = (rand(i) - 0.5) * len * 0.82;
      const y = (rand(i + 90) - 0.5) * depth * 1.7;
      ctx.fillStyle = species.pattern === 'glowdots'
        ? 'rgba(140,255,220,0.9)' : 'rgba(255,246,210,0.75)';
      ctx.beginPath();
      ctx.arc(x, y, depth * (0.07 + rand(i + 7) * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(60,40,15,0.28)';
    ctx.lineWidth = Math.max(1.4, depth * 0.05);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const x = len * (0.36 - col * 0.11) + (row % 2) * len * 0.05;
        const y = depth * (-0.62 + row * 0.42);
        ctx.beginPath();
        ctx.arc(x, y, depth * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 5; i++) {
      const x = (rand(i + 3) - 0.5) * len * 0.7;
      const y = (rand(i + 40) - 0.5) * depth * 1.3;
      ctx.beginPath();
      ctx.ellipse(x, y, len * (0.07 + rand(i) * 0.08), depth * 0.42, rand(i) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Silhouette depth per family: pike and eel run long, bream runs deep.
function depthFor(species, len) {
  if (species.id === 'reedpike' || species.id === 'lanterneel') return len * 0.13;
  if (species.id === 'copperbream' || species.id === 'duskcarp' || species.id === 'moonkoi') return len * 0.27;
  if (species.id === 'leviathan') return len * 0.2;
  return len * 0.21;
}

// Draw one fish centred at (x, y), nose toward +x before rotation.
// wag is -1..1 tail beat; mouthOpen 0..1 for the hooked gasp.
export function drawFish(ctx, species, x, y, len, angle, wag = 0, seed = 7, mouthOpen = 0) {
  const depth = depthFor(species, len);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  tailFin(ctx, len, depth, species.fin, wag);
  bodyPath(ctx, len, depth);
  const grad = ctx.createLinearGradient(0, -depth, 0, depth);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  paintPattern(ctx, species, len, depth, seed);
  sideFins(ctx, len, depth, species.fin, wag);
  // Gill curve.
  ctx.strokeStyle = 'rgba(40,30,20,0.4)';
  ctx.lineWidth = Math.max(1.6, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.2, 0, depth * 0.78, -1.05, 1.05);
  ctx.stroke();
  // Catfish whiskers sweep from the snout.
  if (species.id === 'channelcat') {
    ctx.strokeStyle = 'rgba(30,40,50,0.75)';
    ctx.lineWidth = Math.max(1.6, len * 0.01);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, depth * 0.18 * s);
      ctx.quadraticCurveTo(len * 0.62, depth * 0.7 * s, len * 0.5, depth * 1.25 * s);
      ctx.stroke();
    }
  }
  // Eye: white, dark pupil, one bright glint.
  const eyeX = len * 0.34;
  const eyeY = -depth * 0.32;
  const eyeR = Math.max(2.6, len * 0.038);
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c242c';
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.25, eyeY, eyeR * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.45, eyeY - eyeR * 0.35, eyeR * 0.22, 0, Math.PI * 2); ctx.fill();
  // Mouth, opening when hooked.
  ctx.strokeStyle = 'rgba(60,30,20,0.65)';
  ctx.lineWidth = Math.max(1.8, len * 0.014);
  ctx.beginPath();
  if (mouthOpen > 0.05) {
    ctx.ellipse(len * 0.47, depth * 0.12, len * 0.035, depth * 0.3 * mouthOpen, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#7a3b34';
    ctx.fill();
  } else {
    ctx.moveTo(len * 0.5, depth * 0.08);
    ctx.quadraticCurveTo(len * 0.42, depth * 0.22, len * 0.36, depth * 0.14);
    ctx.stroke();
  }
  ctx.restore();
}
