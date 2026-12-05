import { SaveSystem } from './SaveSystem';
let ctx: AudioContext | null = null;
function ac() { if (!ctx) { const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (C) ctx = new C(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(f: number, d: number, type: OscillatorType = 'square', t0 = 0, f2 = f, v = 0.15) {
  const c = ac(); if (!c) return; const vol = v * SaveSystem.data.settings.sfx; if (vol <= 0) return;
  const o = c.createOscillator(), g = c.createGain(); const t = c.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.02);
}
export const Sfx = {
  unlock() { ac(); },
  jump() { tone(300, 0.14, 'square', 0, 620); }, jump2() { tone(450, 0.14, 'square', 0, 900); },
  coin() { tone(988, 0.08); tone(1319, 0.16, 'square', 0.07); },
  star() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', i * 0.08, f, 0.2)); },
  hurt() { tone(260, 0.3, 'sawtooth', 0, 80); }, stomp() { tone(200, 0.12, 'square', 0, 90); },
  dash() { tone(700, 0.12, 'sawtooth', 0, 200, 0.08); }, check() { tone(660, 0.1, 'triangle'); tone(880, 0.2, 'triangle', 0.1); },
  talk() { tone(520, 0.06, 'triangle'); }, win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', i * 0.12, f, 0.2)); },
  click() { tone(600, 0.06, 'square'); },
};
