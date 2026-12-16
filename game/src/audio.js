// audio.js — synthesized sound for THE SHADOW LIAR: no audio files, just
// WebAudio oscillators. Chimes climb with the streak, misses thud low,
// solving a scene plays a small brass fanfare over a dusk pad.
let ctx = null;
let enabled = true;
let padNodes = null;

export function setSoundEnabled(on) {
  enabled = on;
  if (!on) stopPad();
}
export function soundEnabled() { return enabled; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slideTo = null) {
  if (!enabled) return;
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find: bright pluck whose pitch climbs a pentatonic ladder with the streak.
export function playFind(streak) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349];
  const f = ladder[Math.min(streak, ladder.length - 1)];
  tone(f, 0.34, 'triangle', 0.2);
  tone(f * 2, 0.22, 'sine', 0.07);
  tone(f * 1.5, 0.28, 'sine', 0.05, 0.045);
}

export function playMiss() {
  tone(150, 0.22, 'sawtooth', 0.07, 0, 82);
  tone(76, 0.26, 'sine', 0.14, 0, 54);
}

export function playHint() {
  tone(1318.5, 0.4, 'sine', 0.1);
  tone(1975.5, 0.5, 'sine', 0.06, 0.09);
}

export function playClick() { tone(740, 0.07, 'triangle', 0.06); }

export function playSolved(stars) {
  const seq = [523.25, 659.25, 783.99, 1046.5];
  seq.forEach((f, i) => tone(f, 0.5, 'triangle', 0.18, i * 0.13));
  if (stars >= 3) {
    tone(1318.5, 0.7, 'triangle', 0.16, 0.56);
    tone(1568, 0.9, 'sine', 0.1, 0.7);
  }
  tone(261.63, 1.1, 'sine', 0.08, 0);
  tone(392, 1.1, 'sine', 0.06, 0.02);
}

export function playTimeUp() {
  tone(392, 0.3, 'triangle', 0.14);
  tone(311, 0.3, 'triangle', 0.14, 0.22);
  tone(233, 0.55, 'triangle', 0.15, 0.44);
}

// A quiet two-oscillator dusk pad under play; started on first user gesture.
export function startPad() {
  if (!enabled || padNodes) return;
  const a = ac();
  if (!a) return;
  const g = a.createGain();
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(0.028, a.currentTime + 2.5);
  const filter = a.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 640;
  const o1 = a.createOscillator(); o1.type = 'triangle'; o1.frequency.value = 174.61;
  const o2 = a.createOscillator(); o2.type = 'sine'; o2.frequency.value = 261.63;
  const lfo = a.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = a.createGain(); lfoGain.gain.value = 220;
  lfo.connect(lfoGain).connect(filter.frequency);
  o1.connect(filter); o2.connect(filter);
  filter.connect(g).connect(a.destination);
  o1.start(); o2.start(); lfo.start();
  padNodes = { g, o1, o2, lfo };
}

export function stopPad() {
  if (!padNodes || !ctx) return;
  const { g, o1, o2, lfo } = padNodes;
  g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  setTimeout(() => { try { o1.stop(); o2.stop(); lfo.stop(); } catch { /* already stopped */ } }, 750);
  padNodes = null;
}
