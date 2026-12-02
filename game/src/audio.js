// audio.js — every sound is one oscillator and a little envelope. No files.
// One job: small blips for plant, water, harvest, coins, sailing, night.

let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted) return;
  try {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, c.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + when + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + when);
    o.stop(c.currentTime + when + dur);
  } catch { /* a browser without audio still plays the game */ }
}

export function sfx(name) {
  if (name === 'plant') tone(520, 0.12, 'triangle');
  else if (name === 'water') { tone(900, 0.1, 'sine', 0.08); tone(620, 0.16, 'sine', 0.08, 0.09); }
  else if (name === 'harvest') { tone(660, 0.1, 'triangle'); tone(880, 0.14, 'triangle', 0.12, 0.08); }
  else if (name === 'coins') { tone(990, 0.09, 'square', 0.05); tone(1320, 0.16, 'square', 0.05, 0.07); }
  else if (name === 'sail') { tone(330, 0.2, 'sine', 0.1); tone(440, 0.25, 'sine', 0.1, 0.15); }
  else if (name === 'compost') tone(220, 0.15, 'sawtooth', 0.05);
  else if (name === 'spray') { tone(1200, 0.08, 'sine', 0.06); tone(1500, 0.08, 'sine', 0.06, 0.06); }
  else if (name === 'night') { tone(392, 0.3, 'sine', 0.09); tone(311, 0.4, 'sine', 0.09, 0.25); }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
