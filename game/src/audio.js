// Tiny WebAudio sound effects — oscillators only, no audio files, so the
// game stays fully offline. The context is created lazily on the first user
// gesture (browser autoplay rules) and every call is safe before that.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startIn, dur, type = 'sine', volume = 0.16) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + startIn;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

// A bright two-note chime when a difference is found; pitch climbs a little
// with each consecutive find so a streak feels rewarding.
export function playFound(streak = 0) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
}

export function playWrong() {
  tone(160, 0, 0.2, 'square', 0.07);
  tone(120, 0.05, 0.24, 'square', 0.06);
}

export function playHint() {
  tone(880, 0, 0.14, 'triangle', 0.14);
  tone(1174, 0.1, 0.2, 'triangle', 0.12);
}

export function playClick() {
  tone(520, 0, 0.07, 'triangle', 0.1);
}

export function playLevelClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.26, 'triangle', 0.16));
}

export function playWin() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.17));
  tone(262, 0, 0.9, 'sine', 0.08);
}
