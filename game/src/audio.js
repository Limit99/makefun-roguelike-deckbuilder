// audio.js — tiny WebAudio synth for THORNVEIL: no audio files, every
// sound is a few oscillators. Created lazily on the first user gesture
// (browser autoplay rules), silent until then and in screenshot mode.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  click() { tone(660, 0.07, { type: 'triangle', gain: 0.06 }); },
  card() { tone(420, 0.12, { type: 'triangle', gain: 0.09, slide: 260 }); },
  hit() { tone(160, 0.16, { type: 'sawtooth', gain: 0.10, slide: -90 }); tone(90, 0.2, { gain: 0.12, slide: -40 }); },
  block() { tone(240, 0.14, { type: 'square', gain: 0.05 }); tone(360, 0.18, { type: 'triangle', gain: 0.07, delay: 0.03 }); },
  poison() { tone(880, 0.22, { gain: 0.05, slide: -520 }); },
  heal() { tone(523, 0.18, { type: 'triangle', gain: 0.08 }); tone(784, 0.24, { type: 'triangle', gain: 0.08, delay: 0.09 }); },
  gold() { tone(1180, 0.09, { type: 'triangle', gain: 0.07 }); tone(1560, 0.14, { type: 'triangle', gain: 0.07, delay: 0.06 }); },
  hurt() { tone(220, 0.22, { type: 'sawtooth', gain: 0.10, slide: -120 }); },
  death() { tone(392, 0.3, { type: 'triangle', gain: 0.09 }); tone(311, 0.34, { type: 'triangle', gain: 0.09, delay: 0.16 }); tone(233, 0.5, { type: 'triangle', gain: 0.09, delay: 0.34 }); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.09, delay: i * 0.13 })); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.08, delay: i * 0.18 })); },
};
