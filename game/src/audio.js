// Procedural WebAudio sound: no audio files. A soft two-note chime on a find (rising
// with the combo), a low buzz on a miss, a harp gliss for a hint, a small arpeggio on
// a clear, and a barely-there pad under play. Everything is created lazily on the
// first user gesture, and M mutes the master gain.

let context = null;
let master = null;
let muted = false;
let padNodes = null;

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(context.destination);
  return context;
}

function tone(freq, { at = 0, length = 0.25, type = 'sine', gain = 0.22, slideTo = null } = {}) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(env).connect(master);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

/** Call on any pointer/key gesture so the context is allowed to start. */
export function unlockAudio() {
  ensureContext();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.5, context.currentTime, 0.02);
  return muted;
}

/** Find chime: the pitch climbs a pentatonic ladder as the combo grows. */
export function playFind(combo) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const base = ladder[Math.min(combo, ladder.length - 1)];
  tone(base, { length: 0.34, type: 'sine', gain: 0.24 });
  tone(base * 1.5, { at: 0.07, length: 0.4, type: 'sine', gain: 0.16 });
  tone(base * 2, { at: 0.07, length: 0.3, type: 'triangle', gain: 0.07 });
}

export function playWrong() {
  tone(164.81, { length: 0.28, type: 'sawtooth', gain: 0.1, slideTo: 130.81 });
  tone(82.41, { length: 0.3, type: 'triangle', gain: 0.14 });
}

export function playHint() {
  [659.25, 783.99, 987.77, 1318.51].forEach((freq, i) => {
    tone(freq, { at: i * 0.09, length: 0.5, type: 'sine', gain: 0.13 });
  });
}

export function playTick() {
  tone(1174.66, { length: 0.07, type: 'square', gain: 0.045 });
}

export function playClear(stars) {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.slice(0, 3 + stars).forEach((freq, i) => {
    tone(freq, { at: i * 0.13, length: 0.7, type: 'triangle', gain: 0.2 });
    tone(freq * 2, { at: i * 0.13, length: 0.5, type: 'sine', gain: 0.06 });
  });
}

export function playFail() {
  [392, 349.23, 293.66].forEach((freq, i) => {
    tone(freq, { at: i * 0.22, length: 0.55, type: 'triangle', gain: 0.16 });
  });
}

export function playClick() {
  tone(783.99, { length: 0.09, type: 'triangle', gain: 0.1 });
}

/** A quiet warm pad (two detuned triangles through a lowpass) while a level runs. */
export function startAmbience() {
  const ctx = ensureContext();
  if (!ctx || padNodes) return;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(0.035, ctx.currentTime, 1.2);
  filter.connect(gain).connect(master);
  const oscs = [130.81, 196, 261.63].map((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = i * 4 - 4;
    osc.connect(filter);
    osc.start();
    return osc;
  });
  padNodes = { oscs, gain };
}

export function stopAmbience() {
  if (!padNodes || !context) return;
  const { oscs, gain } = padNodes;
  gain.gain.setTargetAtTime(0, context.currentTime, 0.3);
  oscs.forEach((osc) => osc.stop(context.currentTime + 1.2));
  padNodes = null;
}
