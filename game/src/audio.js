// FRYDAY FRENZY — all sound is synthesized with Web Audio: no audio files.
// One job: sizzle, dings, thuds and jingles, and nothing else.

export function createAudio() {
  let ctx = null;
  let sizzle = null;
  const api = {
    ensure() {
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') void ctx.resume();
      } catch { /* headless or silent: the game plays mute */ }
      return ctx;
    },
    startSizzle() {
      const ac = api.ensure();
      if (!ac || sizzle) return;
      try {
        const len = ac.sampleRate * 1.2;
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.35;
        const src = ac.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 5200;
        filter.Q.value = 0.6;
        const gain = ac.createGain();
        gain.gain.value = 0.05;
        src.connect(filter).connect(gain).connect(ac.destination);
        src.start();
        sizzle = { src, gain };
      } catch { /* mute */ }
    },
    setSizzleLevel(level) {
      if (sizzle) {
        try { sizzle.gain.gain.setTargetAtTime(0.02 + level * 0.06, sizzle.src.context.currentTime, 0.1); } catch { /* mute */ }
      }
    },
    blip(freq, dur, type, vol) {
      const ac = api.ensure();
      if (!ac) return;
      try {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = type || 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
        osc.connect(gain).connect(ac.destination);
        osc.start();
        osc.stop(ac.currentTime + dur);
      } catch { /* mute */ }
    },
    catch() { api.blip(520, 0.08, 'triangle', 0.10); },
    serve(perfect) {
      api.blip(660, 0.1, 'square', 0.12);
      setTimeout(() => api.blip(perfect ? 990 : 780, 0.14, 'square', 0.12), 90);
      if (perfect) setTimeout(() => api.blip(1320, 0.2, 'square', 0.1), 180);
    },
    burn() {
      api.blip(140, 0.35, 'sawtooth', 0.16);
      setTimeout(() => api.blip(90, 0.4, 'sawtooth', 0.14), 120);
    },
    waveUp() {
      [523, 659, 784].forEach((f, i) => setTimeout(() => api.blip(f, 0.16, 'square', 0.12), i * 110));
    },
    gameOver() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => api.blip(f, 0.3, 'triangle', 0.14), i * 180));
    },
  };
  return api;
}
