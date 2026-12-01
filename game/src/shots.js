// FRYDAY FRENZY — fixed states for the screenshots, built from the game's own code.
// One job: put the kitchen in a photogenic, deterministic state for ?shot=<name>.
// These are real renders of the running game, not pictures: the same update and
// draw code runs, only the starting state is staged (seeded, no live randomness).

import { FOOD, mulberry32 } from './food.js';
import { BASKET_W, FLOOR_Y, newKitchen } from './kitchen.js';

function stagedFalling(seed, specs) {
  const rng = mulberry32(seed);
  return specs.map(([kind, fx, fy]) => {
    const def = FOOD[kind];
    return {
      kind, ...def, x: fx, y: fy,
      vy: 200, rot: (rng() - 0.5) * 0.5, vr: 0,
    };
  });
}

export function shotState(name) {
  const k = newKitchen();
  k.time = 3.5;
  if (name === 'start') {
    k.phase = 'title';
    k.falling = stagedFalling(7, [
      ['fries', 220, 220], ['burger', 480, 180], ['nugget', 760, 240],
      ['rings', 1020, 200], ['soda', 620, 300], ['shake', 900, 320],
    ]);
    return k;
  }
  if (name === 'play') {
    k.phase = 'playing';
    k.score = 1250;
    k.combo = 4;
    k.bestCombo = 4;
    k.wave = 3;
    k.servedThisWave = 5;
    k.lives = 3;
    k.basketX = 565;
    k.cooking = [
      { kind: 'fries', ...FOOD.fries, caughtAt: 2.6, cookTime: 2.4 },
      { kind: 'burger', ...FOOD.burger, caughtAt: 2.9, cookTime: 2.6 },
      { kind: 'nugget', ...FOOD.nugget, caughtAt: 3.4, cookTime: 2.7 },
    ];
    k.falling = stagedFalling(11, [
      ['rings', 300, 260], ['soda', 700, 180], ['fries', 950, 300],
      ['burger', 180, 380], ['shake', 1000, 220], ['nugget', 420, 340],
      ['fries', 1080, 420], ['soda', 560, 420],
    ]);
    k.falling.push({ kind: 'fire', color: '#ff6b1a', dark: '#c22e00', label: 'FIRE', size: 38, points: 0, x: 830, y: 420, vy: 200, rot: 0.1, vr: 0 });
    return k;
  }
  if (name === 'golden') {
    k.phase = 'playing';
    k.score = 2840;
    k.combo = 6;
    k.bestCombo = 6;
    k.wave = 4;
    k.servedThisWave = 9;
    k.lives = 3;
    k.basketX = 565;
    k.servedFlash = 0.9;
    k.lastServeQuality = 'PERFECT';
    k.cooking = [
      { kind: 'soda', ...FOOD.soda, caughtAt: 3.9, cookTime: 2.9 },
    ];
    k.falling = stagedFalling(23, [
      ['fries', 260, 200], ['nugget', 520, 260], ['rings', 860, 180],
      ['burger', 1080, 300], ['shake', 420, 380], ['fries', 180, 420],
      ['rings', 700, 420], ['soda', 1180, 400],
    ]);
    k.popups = [
      { x: 640, y: 300, text: '+640  GOLDEN x6', color: '#ffc53d', life: 1.1 },
      { x: 420, y: 380, text: '+120', color: '#fff', life: 1.1 },
    ];
    return k;
  }
  if (name === 'end') {
    k.phase = 'gameover';
    k.score = 4860;
    k.finalScore = 4860;
    k.finalWave = 5;
    k.bestCombo = 7;
    k.wave = 5;
    k.lives = 0;
    k.basketX = 565;
    k.falling = stagedFalling(31, [
      ['fries', 300, 240], ['burger', 700, 200], ['nugget', 1000, 280],
    ]);
    return k;
  }
  return null;
}

export function shotNames() {
  return ['start', 'play', 'golden', 'end'];
}

export { BASKET_W, FLOOR_Y };
