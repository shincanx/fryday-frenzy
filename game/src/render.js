// FRYDAY FRENZY — every pixel: the diner, the HUD, the food, the screens.
// One job: draw the kitchen state. No rules live here, only pictures.

import { W, H, FLOOR_Y, BASKET_W, BASKET_H, GOLD_LO, GOLD_HI, cookOf } from './kitchen.js';
import { FOOD } from './food.js';

const RED = '#e4572e';
const CREAM = '#fff3dc';
const INK = '#2b1a12';
const GOLD = '#ffc53d';
const TEAL = '#2a9d8f';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGingham(ctx) {
  // Red-and-cream awning stripes across the top, above the HUD.
  const stripe = 80;
  for (let x = 0; x < W; x += stripe) {
    ctx.fillStyle = (x / stripe) % 2 === 0 ? RED : '#f6d8a8';
    ctx.fillRect(x, 0, stripe, 26);
  }
  ctx.fillStyle = 'rgba(43,26,18,0.25)';
  for (let x = 0; x < W; x += stripe) ctx.fillRect(x, 22, stripe, 4);
}

function drawWall(ctx, t) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  // Tile band behind the play field.
  ctx.fillStyle = '#fbe7bd';
  ctx.fillRect(0, 120, W, H - 120 - 72);
  ctx.strokeStyle = 'rgba(228,87,46,0.10)';
  ctx.lineWidth = 2;
  for (let y = 140; y < H - 72; y += 44) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  for (let x = 22; x < W; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, H - 72); ctx.stroke();
  }
  // Wall posters: the diner's specials, out of the HUD's way.
  for (const [px, title, line1, line2] of [
    [36, 'SPECIALS', 'GOLDEN HOUR', 'gold serve = x2'],
    [1104, 'HOUSE RULES', 'NO BURNING', 'the rush waits'],
  ]) {
    ctx.fillStyle = INK;
    rr(ctx, px, 170, 140, 96, 6); ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, px + 70, 196);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(line1, px + 70, 222);
    ctx.fillStyle = '#f6d8a8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(line2, px + 70, 244);
  }
  // Ticket rail the orders slide in on.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, 96, W, 10);
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(0, 96, W, 3);
  // Hanging lamps, kept clear of the centered score.
  for (const lx of [300, 980]) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 26); ctx.lineTo(lx, 52); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.moveTo(lx - 16, 52); ctx.lineTo(lx + 16, 52); ctx.lineTo(lx + 9, 66); ctx.lineTo(lx - 9, 66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,197,61,0.22)';
    ctx.beginPath(); ctx.arc(lx, 76, 20 + Math.sin(t * 2 + lx) * 2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCounter(ctx) {
  // The counter the basket slides on, with two fryer vats bubbling.
  ctx.fillStyle = '#7c4a16';
  ctx.fillRect(0, FLOOR_Y + BASKET_H, W, H - FLOOR_Y - BASKET_H);
  ctx.fillStyle = '#a86a2e';
  ctx.fillRect(0, FLOOR_Y + BASKET_H, W, 8);
  for (const vx of [90, 1090]) {
    ctx.fillStyle = '#3d3d3d';
    rr(ctx, vx, FLOOR_Y + BASKET_H + 12, 100, 34, 6); ctx.fill();
    ctx.fillStyle = '#ffb703';
    rr(ctx, vx + 6, FLOOR_Y + BASKET_H + 17, 88, 24, 4); ctx.fill();
    ctx.fillStyle = '#ffe08a';
    for (let i = 0; i < 5; i++) {
      const bx = vx + 14 + i * 16;
      ctx.beginPath(); ctx.arc(bx, FLOOR_Y + BASKET_H + 29, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Price legend on the counter, centered between the vats.
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRIES 10 · BURGER 20 · NUGGET 30 · RINGS 40 · SODA 50 · SHAKE 80 — GOLD = x2', W / 2, FLOOR_Y + BASKET_H + 32);
}

function drawFood(ctx, item) {
  const s = item.size;
  const x = item.x;
  const y = item.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(item.rot || 0);
  ctx.textAlign = 'center';
  if (item.kind === 'fire') {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.1, s * 0.3, s * 0.35);
    ctx.quadraticCurveTo(s * 0.15, s * 0.55, 0, s * 0.4);
    ctx.quadraticCurveTo(-s * 0.15, s * 0.55, -s * 0.3, s * 0.35);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.1, 0, -s * 0.7);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.22, 0, Math.PI * 2); ctx.fill();
  } else if (item.kind === 'burnt') {
    ctx.fillStyle = '#1c1c1c';
    rr(ctx, -s / 2, -s / 2, s, s * 0.8, 6); ctx.fill();
    ctx.fillStyle = '#555';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText('BURNT', 0, 4);
  } else if (item.kind === 'fries') {
    ctx.fillStyle = '#d92b1f';
    rr(ctx, -s / 2, -s * 0.32, s, s * 0.62, 4); ctx.fill();
    ctx.fillStyle = GOLD;
    for (let i = -1; i <= 1; i++) ctx.fillRect(i * (s / 3.4) - 3, -s * 0.72, 6, s * 0.5);
  } else if (item.kind === 'burger') {
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.arc(0, -s * 0.18, s * 0.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7cb342';
    ctx.fillRect(-s * 0.5, -s * 0.18, s, s * 0.12);
    ctx.fillStyle = '#6d3b16';
    ctx.fillRect(-s * 0.5, -s * 0.06, s, s * 0.16);
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.5, 0, Math.PI); ctx.fill();
  } else if (item.kind === 'nugget') {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.55, s * 0.4, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = item.dark;
    ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.08, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.18, s * 0.1, 3, 0, Math.PI * 2); ctx.fill();
  } else if (item.kind === 'rings') {
    ctx.strokeStyle = item.color; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.08, s * 0.26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.24, s * 0.12, s * 0.26, 0, Math.PI * 2); ctx.stroke();
  } else if (item.kind === 'soda') {
    ctx.fillStyle = item.color;
    ctx.beginPath(); ctx.moveTo(-s * 0.32, -s * 0.4); ctx.lineTo(s * 0.32, -s * 0.4); ctx.lineTo(s * 0.22, s * 0.45); ctx.lineTo(-s * 0.22, s * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-s * 0.32, -s * 0.14, s * 0.64, s * 0.2);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.4); ctx.lineTo(s * 0.28, -s * 0.78); ctx.stroke();
  } else if (item.kind === 'shake') {
    ctx.fillStyle = '#f7ede2';
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.35); ctx.lineTo(s * 0.3, -s * 0.35); ctx.lineTo(s * 0.2, s * 0.45); ctx.lineTo(-s * 0.2, s * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.arc(0, -s * 0.42, s * 0.3, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#d92b1f';
    ctx.beginPath(); ctx.arc(0, -s * 0.62, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Ticket label under each falling item — the order it belongs to.
  ctx.fillStyle = 'rgba(43,26,18,0.85)';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.label, x, y + s * 0.75 + 8);
}

function drawBasket(ctx, k) {
  const x = k.basketX;
  const y = FLOOR_Y - BASKET_H;
  // Cook meter above the basket: the gold zone is the money zone.
  const mw = BASKET_W + 26;
  const mx = x - 13;
  const my = y - 34;
  ctx.fillStyle = 'rgba(43,26,18,0.85)';
  rr(ctx, mx, my, mw, 16, 8); ctx.fill();
  ctx.fillStyle = '#ff9d00';
  ctx.fillRect(mx + 4 + (mw - 8) * GOLD_LO, my + 3, (mw - 8) * (GOLD_HI - GOLD_LO), 10);
  ctx.fillStyle = '#ffe08a';
  ctx.fillRect(mx + 4 + (mw - 8) * GOLD_LO, my + 3, 3, 10);
  ctx.fillStyle = INK;
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOLD ZONE — SERVE WITH SPACE', mx + mw / 2, my - 5);
  // Cooking items stacked in the basket, each with its own cook bar.
  k.cooking.forEach((item, i) => {
    const cx = x + 22 + i * 34;
    const cy = y + 8;
    const c = cookOf(item, k.time);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = c > 1 ? '#1c1c1c' : item.color;
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.fillText(item.label.slice(0, 2), 0, 3);
    ctx.restore();
    ctx.fillStyle = 'rgba(43,26,18,0.7)';
    ctx.fillRect(cx - 13, cy + 16, 26, 5);
    ctx.fillStyle = c > 1 ? '#ff3b00' : c >= GOLD_LO ? GOLD : '#7cb342';
    ctx.fillRect(cx - 13, cy + 16, 26 * Math.min(1, c), 5);
  });
  // The basket itself: a steel fryer basket with a handle.
  ctx.fillStyle = '#4a4a4a';
  rr(ctx, x, y + 26, BASKET_W, 20, 6); ctx.fill();
  ctx.fillStyle = '#8d8d8d';
  for (let gx = x + 10; gx < x + BASKET_W - 8; gx += 14) ctx.fillRect(gx, y + 28, 6, 16);
  ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + BASKET_W, y + 32); ctx.lineTo(x + BASKET_W + 26, y + 18); ctx.stroke();
  ctx.fillStyle = RED;
  ctx.beginPath(); ctx.arc(x + BASKET_W + 28, y + 16, 7, 0, Math.PI * 2); ctx.fill();
}

function drawHud(ctx, k) {
  // Lives (hearts) top-left, score top-center, wave top-right.
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('LIVES', 28, 52);
  for (let i = 0; i < 3; i++) {
    const hx = 34 + i * 34;
    const hy = 66;
    ctx.fillStyle = i < k.lives ? '#e63946' : 'rgba(43,26,18,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 4, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 4, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('SCORE', W / 2, 46);
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(String(k.score).padStart(6, '0'), W / 2, 88);
  if (k.combo >= 2) {
    ctx.fillStyle = '#b5722e';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillText(`COMBO x${Math.min(8, k.combo)}`, W / 2, 116);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('WAVE', W - 28, 52);
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(String(k.wave), W - 28, 88);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillStyle = '#7c4a16';
  ctx.fillText(`ORDERS ${k.servedThisWave}/${8 + k.wave * 2}`, W - 28, 112);
}

function drawTitle(ctx, k) {
  ctx.fillStyle = 'rgba(43,26,18,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '900 110px system-ui, sans-serif';
  ctx.fillText('FRYDAY', W / 2, 300);
  ctx.fillStyle = RED;
  ctx.font = '900 110px system-ui, sans-serif';
  ctx.fillText('FRENZY', W / 2, 408);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Catch the orders. Fry them GOLDEN. Never burn the rush.', W / 2, 462);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Move with ← → or mouse · SPACE serves the basket · gold zone pays double · combo up to x8', W / 2, 498);
  const blink = Math.sin(k.time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = GOLD;
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO OPEN THE DINER', W / 2, 566);
  }
  ctx.fillStyle = '#f6d8a8';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('3 lives · waves get faster · a dropped order breaks your combo', W / 2, 610);
}

function drawGameOver(ctx, k) {
  ctx.fillStyle = 'rgba(43,26,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b4a';
  ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText('KITCHEN CLOSED', W / 2, 268);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('The dinner rush got the better of you.', W / 2, 312);
  ctx.fillStyle = GOLD;
  ctx.font = '900 72px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE  ${String(k.finalScore).padStart(6, '0')}`, W / 2, 420);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText(`Reached wave ${k.finalWave}  ·  Best combo x${k.bestCombo}`, W / 2, 470);
  const blink = Math.sin(k.time * 4) > -0.2;
  if (blink) {
    ctx.fillStyle = GOLD;
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText('PRESS R TO FRY AGAIN', W / 2, 540);
  }
}

function drawServeBanner(ctx, k) {
  if (k.servedFlash <= 0) return;
  const a = Math.min(1, k.servedFlash * 2);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.fillStyle = k.lastServeQuality === 'PERFECT' ? GOLD : '#fff';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText(k.lastServeQuality === 'PERFECT' ? '★ PERFECT SERVE ★' : k.lastServeQuality === 'BURNT' ? 'BURNT BATCH!' : 'SERVED', W / 2, 260);
  ctx.restore();
}

export function render(ctx, k) {
  ctx.save();
  if (k.shake > 0) {
    const s = k.shake * 14;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawWall(ctx, k.time);
  drawGingham(ctx);
  drawCounter(ctx);
  for (const item of k.falling) drawFood(ctx, item);
  for (const p of k.particles) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    ctx.globalAlpha = 1;
  }
  if (k.phase !== 'title') drawBasket(ctx, k);
  if (k.phase !== 'title') drawHud(ctx, k);
  for (const p of k.popups) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }
  drawServeBanner(ctx, k);
  if (k.phase === 'title') drawTitle(ctx, k);
  if (k.phase === 'gameover') drawGameOver(ctx, k);
  if (k.flash) {
    ctx.fillStyle = k.flash.color;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
  void FOOD;
}
