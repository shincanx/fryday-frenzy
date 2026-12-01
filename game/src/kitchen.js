// FRYDAY FRENZY — the kitchen: game state, waves, scoring and the golden window.
// One job: hold the rules. Rendering lives in render.js, sound in audio.js.

import { FOOD, fallSpeedForWave, ordersToClearWave, pickSpawn, spawnIntervalForWave } from './food.js';

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 620;          // top of the counter the basket slides on
export const BASKET_W = 150;
export const BASKET_H = 46;

/** The golden window: serve while an item's cook is inside it for full points. */
export const GOLD_LO = 0.68;
export const GOLD_HI = 0.95;

export const START_LIVES = 3;

export function newKitchen() {
  return {
    phase: 'title',        // title | playing | gameover
    score: 0,
    bestCombo: 0,
    combo: 0,
    lives: START_LIVES,
    wave: 1,
    servedThisWave: 0,
    time: 0,
    basketX: W / 2 - BASKET_W / 2,
    basketVX: 0,
    falling: [],           // {kind,label,color,dark,size,points,x,y,vy,rot,vr,cooked}
    cooking: [],           // caught items frying in the basket: {kind,...,cook}
    popups: [],            // floating score text: {x,y,text,color,life}
    particles: [],         // {x,y,vx,vy,life,color,size}
    shake: 0,              // screen shake timer
    flash: null,           // {color, life} full-screen flash
    spawnIn: 1.2,
    servedFlash: 0,        // gold "PERFECT SERVE" banner timer
    lastServeQuality: '',  // 'PERFECT' | 'SOGGY' | 'BURNT'
    finalScore: 0,
    finalWave: 1,
    muted: false,
  };
}

/** Start a fresh run from the title screen. */
export function startRun(k) {
  const fresh = newKitchen();
  fresh.phase = 'playing';
  return fresh;
}

function clampBasket(k) {
  k.basketX = Math.max(8, Math.min(W - BASKET_W - 8, k.basketX));
}

/** Move the basket toward a target x (mouse) or by a velocity (keys). */
export function moveBasket(k, targetX, dt) {
  if (targetX !== null && targetX !== undefined) {
    const want = targetX - BASKET_W / 2;
    k.basketX += (want - k.basketX) * Math.min(1, dt * 18);
  }
  k.basketX += k.basketVX * dt;
  clampBasket(k);
}

/** Cook progress of one frying item: 0 raw .. 1 done, past 1 it burns. */
export function cookOf(item, now) {
  return (now - item.caughtAt) / item.cookTime;
}

/** Serve everything in the basket. Returns what happened, for sound + popups. */
export function serveBasket(k) {
  if (k.phase !== 'playing' || k.cooking.length === 0) return null;
  let gained = 0;
  let perfect = 0;
  let soggy = 0;
  let burnt = false;
  for (const item of k.cooking) {
    const c = cookOf(item, k.time);
    if (c > 1) { burnt = true; continue; }
    const base = FOOD[item.kind]?.points ?? 10;
    if (c >= GOLD_LO && c <= GOLD_HI) { gained += base * 2; perfect++; }
    else if (c < GOLD_LO) { gained += Math.max(1, Math.round(base * 0.4)); soggy++; }
    else { gained += base; }
  }
  const result = { gained: 0, perfect, soggy, burnt, served: k.cooking.length };
  k.cooking = [];
  if (burnt) {
    k.lives -= 1;
    k.combo = 0;
    k.shake = 0.45;
    k.flash = { color: 'rgba(200,30,0,0.35)', life: 0.4 };
    k.lastServeQuality = 'BURNT';
    result.burnt = true;
    if (k.lives <= 0) return endRun(k, result);
  }
  if (gained > 0) {
    k.combo += 1;
    k.bestCombo = Math.max(k.bestCombo, k.combo);
    const mult = Math.min(8, k.combo);
    result.gained = gained * mult;
    result.mult = mult;
    k.score += result.gained;
    k.servedThisWave += result.served;
    k.servedFlash = 0.9;
    k.lastServeQuality = perfect > 0 && soggy === 0 ? 'PERFECT' : 'SOGGY';
    if (k.servedThisWave >= ordersToClearWave(k.wave)) {
      k.wave += 1;
      k.servedThisWave = 0;
      k.score += 100 * k.wave;
      result.waveUp = k.wave;
    }
  } else if (!burnt) {
    result.gained = 0;
  }
  return result;
}

export function endRun(k, result) {
  k.phase = 'gameover';
  k.finalScore = k.score;
  k.finalWave = k.wave;
  return result;
}

/** Drop one more ticket from the rail. */
export function spawnFalling(k, rng) {
  const item = pickSpawn(rng, k.wave);
  item.x = 70 + rng() * (W - 140);
  item.y = -50;
  item.vy = fallSpeedForWave(k.wave) * (0.85 + rng() * 0.4);
  item.rot = (rng() - 0.5) * 0.6;
  item.vr = (rng() - 0.5) * 1.6;
  k.falling.push(item);
}

/** One simulation step. `events` collects {type, ...} for the sound layer. */
export function stepKitchen(k, dt, rng, events) {
  k.time += dt;
  if (k.shake > 0) k.shake -= dt;
  if (k.flash) { k.flash.life -= dt; if (k.flash.life <= 0) k.flash = null; }
  if (k.servedFlash > 0) k.servedFlash -= dt;
  for (const p of k.popups) { p.y -= 42 * dt; p.life -= dt; }
  k.popups = k.popups.filter((p) => p.life > 0);
  for (const p of k.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; }
  k.particles = k.particles.filter((p) => p.life > 0);

  if (k.phase !== 'playing') return;

  // Burn anything left frying too long.
  for (const item of k.cooking) {
    if (cookOf(item, k.time) > 1.25) {
      k.cooking = k.cooking.filter((c) => c !== item);
      k.lives -= 1;
      k.combo = 0;
      k.shake = 0.45;
      k.flash = { color: 'rgba(200,30,0,0.35)', life: 0.4 };
      events.push({ type: 'burn' });
      if (k.lives <= 0) { endRun(k); return; }
      break;
    }
  }

  // Spawn tickets.
  k.spawnIn -= dt;
  if (k.spawnIn <= 0) {
    spawnFalling(k, rng);
    k.spawnIn = spawnIntervalForWave(k.wave) * (0.7 + rng() * 0.6);
  }

  // Fall, catch, or miss.
  const basketTop = FLOOR_Y - BASKET_H;
  for (const item of [...k.falling]) {
    item.y += item.vy * dt;
    item.rot += item.vr * dt;
    const inBasketX = item.x > k.basketX - 6 && item.x < k.basketX + BASKET_W + 6;
    if (item.y >= basketTop - 10 && item.y <= FLOOR_Y + 6 && inBasketX) {
      k.falling = k.falling.filter((f) => f !== item);
      if (item.kind === 'fire') {
        k.lives -= 1;
        k.combo = 0;
        k.shake = 0.5;
        k.flash = { color: 'rgba(255,90,0,0.4)', life: 0.4 };
        events.push({ type: 'fire' });
        burst(k, item.x, basketTop, '#ff6b1a', 16);
        if (k.lives <= 0) { endRun(k); return; }
      } else if (item.kind === 'burnt') {
        // A burnt order in the basket poisons the batch: serve fast or lose it all.
        item.caughtAt = k.time;
        item.cookTime = 1.1;
        k.cooking.push(item);
        events.push({ type: 'catch' });
      } else {
        item.caughtAt = k.time;
        item.cookTime = 2.2 + (FOOD[item.kind]?.points ?? 10) / 60;
        k.cooking.push(item);
        events.push({ type: 'catch' });
      }
      continue;
    }
    if (item.y > H + 40) {
      k.falling = k.falling.filter((f) => f !== item);
      if (item.kind !== 'fire' && item.kind !== 'burnt') {
        // A dropped order breaks the combo — the customer walks out.
        if (k.combo > 0) events.push({ type: 'drop' });
        k.combo = 0;
      }
    }
  }
}

export function burst(k, x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 80 + Math.random() * 220;
    k.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: 0.5 + Math.random() * 0.4, color, size: 3 + Math.random() * 5 });
  }
}

export function popup(k, x, y, text, color) {
  k.popups.push({ x, y, text, color, life: 1.1 });
}
