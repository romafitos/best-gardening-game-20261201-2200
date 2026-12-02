// audio.js — one job: procedural WebAudio — watering noise, harvest chimes,
// coin clicks, and a slow golden-hour pad. No audio files, no network.
let ctx = null;
let padNodes = null;

export function ensureAudio() {
  if (ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
  } catch (e) { ctx = null; }
}

export function playWater() {
  if (!ctx) return;
  const dur = 0.4;
  const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 1200;
  const g = ctx.createGain();
  g.gain.value = 0.25;
  src.connect(f); f.connect(g); g.connect(ctx.destination);
  src.start();
}

export function playTone(freq, dur, type, vol, when) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol || 0.2, ctx.currentTime + (when || 0));
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (when || 0) + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(ctx.currentTime + (when || 0));
  o.stop(ctx.currentTime + (when || 0) + dur + 0.05);
}

export function playHarvest(gold) {
  playTone(660, 0.15, 'sine', 0.25, 0);
  playTone(880, 0.25, 'sine', 0.25, 0.08);
  if (gold) playTone(1320, 0.4, 'sine', 0.22, 0.16);
}

export function playCoin() {
  playTone(988, 0.1, 'triangle', 0.2, 0);
  playTone(1319, 0.2, 'triangle', 0.2, 0.07);
}

export function playPlant() {
  playTone(330, 0.12, 'triangle', 0.18, 0);
}

// A cold little shimmer for the morning the frost first arrives.
export function playFrost() {
  playTone(196, 0.5, 'sine', 0.2, 0);
  playTone(147, 0.7, 'sine', 0.18, 0.12);
  playTone(392, 0.4, 'sine', 0.12, 0.24);
}

export function startPad() {
  if (!ctx || padNodes) return;
  const notes = [220, 277, 330];
  padNodes = notes.map((f) => {
    const o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = 0.03;
    o.connect(g); g.connect(ctx.destination);
    o.start();
    return o;
  });
}
