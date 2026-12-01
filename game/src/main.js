// FRYDAY FRENZY — boot, the frame loop, and the wires between kitchen, input and sound.
// One job: run the game. The rules live in kitchen.js, the pictures in render.js.

import { createAudio } from './audio.js';
import { BASKET_W, burst, moveBasket, newKitchen, popup, serveBasket, startRun, stepKitchen } from './kitchen.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');

let kitchen = newKitchen();
let shotMode = false;
if (shot) {
  const staged = shotState(shot);
  if (staged) {
    kitchen = staged;
    shotMode = true;
  }
}

const audio = createAudio();
const input = createInput(canvas, {
  onServe: () => doServe(),
  onEnter: () => {
    audio.ensure();
    audio.startSizzle();
    if (kitchen.phase === 'title') kitchen = startRun(kitchen);
    else if (kitchen.phase === 'gameover') kitchen = startRun(kitchen);
  },
  onRestart: () => {
    if (kitchen.phase === 'gameover' || kitchen.phase === 'playing') kitchen = startRun(kitchen);
  },
  onMute: () => { kitchen.muted = !kitchen.muted; },
});

function doServe() {
  if (kitchen.phase !== 'playing') return;
  const before = kitchen.score;
  const result = serveBasket(kitchen);
  if (!result) return;
  if (result.burnt) {
    audio.burn();
    popup(kitchen, kitchen.basketX + BASKET_W / 2, 520, 'BURNT!', '#ff3b00');
  } else if (result.gained > 0) {
    audio.serve(result.perfect > 0 && result.soggy === 0);
    popup(kitchen, kitchen.basketX + BASKET_W / 2, 520, `+${result.gained}`, result.perfect > 0 ? '#ffc53d' : '#ffffff');
    burst(kitchen, kitchen.basketX + BASKET_W / 2, 560, '#ffc53d', result.perfect > 0 ? 18 : 8);
    if (result.waveUp) {
      audio.waveUp();
      popup(kitchen, 640, 200, `WAVE ${result.waveUp}!`, '#2a9d8f');
    }
  }
  void before;
}

let rngState = seed * 2654435761 >>> 0;
function rng() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 4294967296;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotMode) {
    // Keys win while held; the mouse steers when it last moved.
    const ax = input.axis();
    if (ax !== null && ax !== 0) {
      kitchen.basketVX = ax * 620;
      input.clearMouse();
      moveBasket(kitchen, null, dt);
    } else if (input.usingMouse()) {
      kitchen.basketVX = 0;
      moveBasket(kitchen, input.mouseX(), dt);
    } else {
      kitchen.basketVX = 0;
    }
    const events = [];
    const wasOver = kitchen.phase === 'gameover';
    stepKitchen(kitchen, dt, rng, events);
    for (const e of events) {
      if (e.type === 'catch') audio.catch();
      if (e.type === 'burn' || e.type === 'fire') audio.burn();
    }
    if (kitchen.phase === 'gameover' && !wasOver) audio.gameOver();
    audio.setSizzleLevel(kitchen.cooking.length / 4);
  }
  render(ctx, kitchen);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
