// FRYDAY FRENZY — food, hazards and the ticket rail that drops them.
// One job: know every falling thing, what it is worth, and how fast it falls.

export const FOOD = {
  fries:  { points: 10, color: '#ffc53d', dark: '#d9930d', label: 'FRIES',  size: 34 },
  burger: { points: 20, color: '#b5722e', dark: '#7c4a16', label: 'BURGER', size: 40 },
  nugget: { points: 30, color: '#f4a259', dark: '#b96a1e', label: 'NUGGET', size: 32 },
  rings:  { points: 40, color: '#e07a3f', dark: '#9c4a1c', label: 'RINGS',  size: 36 },
  soda:   { points: 50, color: '#e4572e', dark: '#9e2f14', label: 'SODA',   size: 34 },
  shake:  { points: 80, color: '#f7ede2', dark: '#c9a582', label: 'SHAKE',  size: 36 },
};

export const FOOD_KEYS = Object.keys(FOOD);

/** A grease fire: not food. Touching one costs a life and breaks the combo. */
export const HAZARD = { kind: 'fire', points: 0, color: '#ff6b1a', dark: '#c22e00', label: 'FIRE', size: 38 };

/** A burnt order: catching it is safe, serving it is not — it burns the batch. */
export const BURNT = { kind: 'burnt', points: 0, color: '#2b2b2b', dark: '#000000', label: 'BURNT', size: 34 };

/** Fall speed (px/s) for a wave: readable at wave 1, frantic by wave 8. */
export function fallSpeedForWave(wave) {
  return 150 + wave * 26;
}

/** How often a new ticket drops (seconds between spawns) for a wave. */
export function spawnIntervalForWave(wave) {
  return Math.max(0.42, 1.05 - wave * 0.075);
}

/** Chance a spawn is a hazard instead of food, per wave. */
export function hazardChanceForWave(wave) {
  return Math.min(0.34, 0.08 + wave * 0.03);
}

/** Orders to serve before the wave is cleared and the next one starts. */
export function ordersToClearWave(wave) {
  return 8 + wave * 2;
}

/** Pick a falling item for a wave: weighted toward cheap food early, rare food late. */
export function pickSpawn(rng, wave) {
  const roll = rng();
  if (roll < hazardChanceForWave(wave)) {
    return rng() < 0.72 ? { ...HAZARD } : { ...BURNT };
  }
  const pool = ['fries', 'fries', 'burger', 'burger', 'nugget', 'rings'];
  if (wave >= 3) pool.push('soda', 'nugget');
  if (wave >= 5) pool.push('shake', 'soda');
  const key = pool[Math.floor(rng() * pool.length)];
  return { kind: key, ...FOOD[key] };
}

/** mulberry32: a tiny seeded RNG so screenshot states are reproducible. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
