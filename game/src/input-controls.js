// input-controls.js — keyboard, mouse and touch all drive one button.
// Space / click / tap: hold to charge and reel, release to cast and
// ease, tap on the plunge to strike. Chips and panels are clickable.

import { LAYOUT, shopBuyButtons, DAY_END_BUTTON } from './hud-panels.js';
import { SPOTS, BAITS } from './fish-species.js';

const inside = (rect, x, y) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;

export function attachControls(canvas, game, sounds, persist) {
  const input = { holding: false };
  let pointerHeld = false;
  let keyHeld = false;
  const syncHolding = () => { input.holding = pointerHeld || keyHeld; };

  const toGameCoords = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const pressButton = () => {
    sounds.wake();
    if (game.phase === 'dayend') return;
    game.press();
  };

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    sounds.wake();
    const { x, y } = toGameCoords(event);
    if (game.panel === 'shop') {
      const btn = shopBuyButtons().find((b) => inside(b, x, y));
      if (btn) {
        const result = game.buy(btn.id);
        game.say(result.why);
        persist();
        return;
      }
      if (x < 90 || x > 1190 || y < 104 || y > 744) game.panel = null;
      return;
    }
    if (game.panel) {
      if (x < 90 || x > 1190 || y < 104 || y > 744) game.panel = null;
      return;
    }
    if (game.phase === 'dayend') {
      if (inside(DAY_END_BUTTON, x, y)) { game.nextDay(); persist(); }
      return;
    }
    const spot = LAYOUT.spotChips.find((c) => inside(c, x, y));
    if (spot) { game.chooseSpot(spot.id); return; }
    const bait = LAYOUT.baitChips.find((c) => inside(c, x, y));
    if (bait) { game.chooseBait(bait.id); return; }
    const panelBtn = LAYOUT.panelButtons.find((b) => inside(b, x, y));
    if (panelBtn) { game.panel = panelBtn.id; return; }
    pointerHeld = true;
    syncHolding();
    pressButton();
  });

  const releasePointer = () => {
    if (!pointerHeld) return;
    pointerHeld = false;
    syncHolding();
    if (!input.holding) game.release();
  };
  canvas.addEventListener('pointerup', releasePointer);
  canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('pointerleave', releasePointer);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    sounds.wake();
    if (key === ' ' || key === 'arrowdown') {
      event.preventDefault();
      if (game.phase === 'dayend' && !game.panel) { game.nextDay(); persist(); return; }
      keyHeld = true;
      syncHolding();
      pressButton();
    } else if (key === 'escape') {
      game.panel = null;
    } else if (key === 's') game.panel = game.panel === 'shop' ? null : 'shop';
    else if (key === 'j') game.panel = game.panel === 'journal' ? null : 'journal';
    else if (key === 'h' || key === '?') game.panel = game.panel === 'help' ? null : 'help';
    else if (key === 'm') game.say(sounds.toggleMute() ? 'Sound off' : 'Sound on');
    else if (['1', '2', '3'].includes(key)) game.chooseSpot(SPOTS[Number(key) - 1].id);
    else if (['q', 'w', 'e', 'r'].includes(key)) game.chooseBait(BAITS[['q', 'w', 'e', 'r'].indexOf(key)].id);
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'arrowdown') {
      keyHeld = false;
      syncHolding();
      if (!input.holding) game.release();
    }
  });

  return input;
}
