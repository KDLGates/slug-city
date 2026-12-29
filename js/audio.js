'use strict';
// ================================================================
// Everything you hear is synthesised: layered noise + oscillators,
// positioned by distance and yaw, plus a small step sequencer for music.
// ================================================================
// A level that sets no `rain` gets Level 1's loudness (docs/SPEC-SOUND.md).
const RAIN = 0.2;
const Snd = {
  ctx: null, out: null, last: {},
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const c = (this.ctx = new AC());
      this.master = c.createGain(); this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 6;
      this.out = c.createGain(); this.mus = c.createGain();
      this.out.connect(this.comp); this.mus.connect(this.comp); this.comp.connect(this.master); this.master.connect(c.destination);
      // short dirty room
      const len = c.sampleRate * 0.5, ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      this.verb = c.createConvolver(); this.verb.buffer = ir; const vg = c.createGain(); vg.gain.value = 0.22; this.verb.connect(vg); vg.connect(this.comp);
      const nb = (this.noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const rs = c.createBufferSource(), rf = c.createBiquadFilter(); this.rain = c.createGain(); this.rain.gain.value = 0; rs.buffer = nb; rs.loop = true; rf.type = 'bandpass'; rf.frequency.value = 1500; rf.Q.value = 0.35; rs.connect(rf); rf.connect(this.rain); this.rain.connect(this.comp); rs.start();
      this.setVol();
      c.resume();
    } catch (e) { this.ctx = null; }
  },
  setVol() { if (this.ctx) { this.master.gain.value = G.opts.vol; this.mus.gain.value = G.opts.music * 0.55; } },
  setRain() { if (this.rain) { const s = G.mode === 'play' && G.player.sec, v = !s ? 0 : (s.sky ? 0.11 : 0.035) * (G.level.rain ?? RAIN); this.rain.gain.value += (v - this.rain.gain.value) * 0.08; } },
  // Returns an input node panned/attenuated for a world position (or straight to the bus)
  bus(pos, gain = 1, wet = 0.5) {
    const c = this.ctx, g = c.createGain(), p = G.player;
    let v = gain, pan = 0, cut = 18000;
    if (pos && p) {
      const dx = pos.x - p.x, dz = pos.z - p.z, d = Math.hypot(dx, dz);
      v *= 1 / (1 + (d / 7) ** 1.6); cut = 16000 / (1 + d / 12);
      if (d > 0.5) pan = clamp((dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / d, -1, 1) * 0.75;
    }
    if (v < 0.004) return null;
    g.gain.value = v;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; g.connect(f);
    let n = f;
    if (c.createStereoPanner) { const s = c.createStereoPanner(); s.pan.value = pan; f.connect(s); n = s; }
    n.connect(this.out);
    if (wet) { const w = c.createGain(); w.gain.value = wet; n.connect(w); w.connect(this.verb); }
    return g;
  },
  noise(dst, { t = 0, dur = 0.2, vol = 1, type = 'lowpass', f0 = 4000, f1 = f0, q = 0.7, att = 0.001 } = {}) {
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), T = c.currentTime + t;
    s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + dur);
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(vol, T + att); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    s.connect(f); f.connect(g); g.connect(dst); s.start(T, Math.random() * 1.5); s.stop(T + dur + 0.02);
  },
  tone(dst, { t = 0, dur = 0.2, vol = 1, type = 'sine', f0 = 200, f1 = f0, att = 0.002 } = {}) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), T + dur);
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(vol, T + att); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    o.connect(g); g.connect(dst); o.start(T); o.stop(T + dur + 0.02);
  },
  play(name, pos = null, k = 1, arg) {
    if (!this.ctx || G.mode === 'menu') return;
    const now = this.ctx.currentTime, gap = SFX_GAP[name] || 0.02;
    if (this.last[name] && now - this.last[name] < gap) return;
    this.last[name] = now;
    const fn = SFX[name]; if (!fn) return;
    const b = this.bus(pos, k, name.startsWith('ui') ? 0 : 0.5);
    if (b) fn(b, this, arg);
  },
};
const SFX_GAP = { impact: 0.03, flesh: 0.04, casing: 0.06, glass: 0.05, step: 0.1, squish: 0.05, ball: 0.03, whiz: 0.07, creak: 0.3 };
const SFX = {
  pistol(b, s) { s.noise(b, { dur: 0.16, vol: 0.9, f0: 6500, f1: 500 }); s.tone(b, { dur: 0.13, vol: 0.9, f0: 190, f1: 48 }); s.noise(b, { dur: 0.03, vol: 0.7, type: 'highpass', f0: 3000 }); s.noise(b, { t: 0.05, dur: 0.25, vol: 0.2, f0: 1400, f1: 200 }); },
  shotgun(b, s) { s.noise(b, { dur: 0.34, vol: 1.3, f0: 5200, f1: 220 }); s.tone(b, { dur: 0.24, vol: 1.3, f0: 140, f1: 32 }); s.noise(b, { dur: 0.05, vol: 0.9, type: 'highpass', f0: 2200 }); s.noise(b, { t: 0.08, dur: 0.5, vol: 0.3, f0: 900, f1: 120 }); },
  smg(b, s) { s.noise(b, { dur: 0.1, vol: 0.75, f0: 5200, f1: 700 }); s.tone(b, { dur: 0.08, vol: 0.8, type: 'triangle', f0: 230, f1: 60 }); s.noise(b, { dur: 0.02, vol: 0.5, type: 'highpass', f0: 4200 }); },
  tommy(b, s) { s.noise(b, { dur: 0.12, vol: 0.7, f0: 3400, f1: 400 }); s.tone(b, { dur: 0.09, vol: 0.7, type: 'square', f0: 150, f1: 50 }); },
  launch(b, s) { s.noise(b, { dur: 0.6, vol: 0.9, type: 'bandpass', f0: 500, f1: 2200, q: 1.2, att: 0.02 }); s.tone(b, { dur: 0.3, vol: 1, f0: 100, f1: 40 }); },
  boom(b, s) { s.noise(b, { dur: 1.1, vol: 1.9, f0: 2600, f1: 60 }); s.tone(b, { dur: 0.7, vol: 1.8, f0: 90, f1: 22 }); s.noise(b, { dur: 0.12, vol: 1.1, f0: 9000, f1: 900 }); s.noise(b, { t: 0.2, dur: 1.3, vol: 0.4, type: 'bandpass', f0: 500, f1: 90, q: 0.8 }); },
  bigboom(b, s) { SFX.boom(b, s); s.tone(b, { t: 0.15, dur: 1.8, vol: 1.8, f0: 60, f1: 18 }); s.noise(b, { t: 0.25, dur: 2.4, vol: 0.9, f0: 900, f1: 50 }); for (let i = 0; i < 9; i++) s.noise(b, { t: 0.5 + i * 0.16 + Math.random() * 0.1, dur: 0.2, vol: 0.45, f0: 900 + Math.random() * 900, f1: 100 }); },
  dry(b, s) { s.noise(b, { dur: 0.03, vol: 0.5, type: 'highpass', f0: 2500 }); s.tone(b, { dur: 0.03, vol: 0.2, type: 'square', f0: 900, f1: 500 }); },
  magout(b, s) { s.noise(b, { dur: 0.06, vol: 0.5, type: 'bandpass', f0: 2400, f1: 1200, q: 3 }); s.noise(b, { t: 0.05, dur: 0.05, vol: 0.3, type: 'bandpass', f0: 1100, q: 3 }); },
  magin(b, s) { s.noise(b, { dur: 0.05, vol: 0.6, type: 'bandpass', f0: 1500, q: 3 }); s.tone(b, { dur: 0.05, vol: 0.4, type: 'square', f0: 260, f1: 130 }); s.noise(b, { t: 0.13, dur: 0.05, vol: 0.6, type: 'bandpass', f0: 3000, q: 4 }); },
  perfect(b, s) { SFX.magin(b, s); s.tone(b, { t: 0.02, dur: 0.25, vol: 0.25, type: 'triangle', f0: 880 }); s.tone(b, { t: 0.09, dur: 0.35, vol: 0.25, type: 'triangle', f0: 1320 }); },
  jam(b, s) { s.noise(b, { dur: 0.1, vol: 0.6, type: 'bandpass', f0: 700, q: 4 }); s.tone(b, { dur: 0.16, vol: 0.35, type: 'square', f0: 120, f1: 90 }); },
  shell(b, s) { s.noise(b, { dur: 0.05, vol: 0.55, type: 'bandpass', f0: 1700, q: 4 }); s.tone(b, { t: 0.02, dur: 0.05, vol: 0.3, type: 'square', f0: 330, f1: 180 }); },
  pump(b, s) { s.noise(b, { dur: 0.08, vol: 0.7, type: 'bandpass', f0: 1200, f1: 800, q: 2.5 }); s.noise(b, { t: 0.14, dur: 0.08, vol: 0.8, type: 'bandpass', f0: 1700, f1: 2400, q: 2.5 }); },
  casing(b, s) { const f = 3800 + Math.random() * 1800; s.tone(b, { dur: 0.09, vol: 0.1, f0: f, f1: f * 0.96 }); s.tone(b, { t: 0.09, dur: 0.06, vol: 0.05, f0: f * 1.1 }); },
  impact(b, s) { s.noise(b, { dur: 0.09, vol: 0.5, type: 'bandpass', f0: 1800 + Math.random() * 1500, f1: 600, q: 1.4 }); if (Math.random() < 0.3) s.tone(b, { dur: 0.24, vol: 0.13, f0: 2600 + Math.random() * 1500, f1: 900 }); },
  clang(b, s) { const f = 500 + Math.random() * 300; for (const m of [1, 2.7, 4.3]) s.tone(b, { dur: 0.3 / m + 0.05, vol: 0.25 / m, type: 'triangle', f0: f * m }); s.noise(b, { dur: 0.04, vol: 0.4, type: 'highpass', f0: 3000 }); },
  wood(b, s) { s.noise(b, { dur: 0.1, vol: 0.7, type: 'bandpass', f0: 700, f1: 260, q: 1.5 }); s.tone(b, { dur: 0.07, vol: 0.5, type: 'triangle', f0: 240, f1: 100 }); },
  crash(b, s) { for (let i = 0; i < 5; i++) s.noise(b, { t: i * 0.045 * Math.random() * 2, dur: 0.14, vol: 0.6, type: 'bandpass', f0: 500 + Math.random() * 1200, f1: 200, q: 1.2 }); s.tone(b, { dur: 0.15, vol: 0.7, f0: 120, f1: 50 }); },
  glass(b, s) { for (let i = 0; i < 8; i++) s.tone(b, { t: Math.random() * 0.16, dur: 0.1 + Math.random() * 0.2, vol: 0.14, f0: 2200 + Math.random() * 5200 }); s.noise(b, { dur: 0.22, vol: 0.55, type: 'highpass', f0: 3600 }); },
  flesh(b, s) { s.noise(b, { dur: 0.09, vol: 0.8, f0: 1400, f1: 250 }); s.tone(b, { dur: 0.08, vol: 0.4, f0: 200, f1: 70 }); },
  head(b, s) { s.noise(b, { dur: 0.2, vol: 1, f0: 2600, f1: 200 }); s.tone(b, { dur: 0.16, vol: 0.6, type: 'triangle', f0: 420, f1: 90 }); s.tone(b, { dur: 0.2, vol: 0.18, f0: 1500, f1: 1450 }); },
  squish(b, s) { s.noise(b, { dur: 0.25, vol: 0.9, type: 'bandpass', f0: 900, f1: 180, q: 2.2 }); s.tone(b, { t: 0.03, dur: 0.2, vol: 0.4, f0: 320, f1: 70 }); },
  gib(b, s) { SFX.squish(b, s); for (let i = 0; i < 4; i++) s.noise(b, { t: 0.1 + i * 0.09, dur: 0.12, vol: 0.5, type: 'bandpass', f0: 600 + Math.random() * 500, f1: 180, q: 2 }); },
  whiz(b, s) { s.noise(b, { dur: 0.13, vol: 0.45, type: 'bandpass', f0: 4200, f1: 1200, q: 5, att: 0.02 }); },
  hurt(b, s) { s.noise(b, { dur: 0.12, vol: 0.6, f0: 900, f1: 200 }); s.tone(b, { dur: 0.22, vol: 0.45, type: 'sawtooth', f0: 170, f1: 95 }); },
  die(b, s) { s.tone(b, { dur: 0.9, vol: 0.5, type: 'sawtooth', f0: 190, f1: 45 }); s.noise(b, { dur: 0.5, vol: 0.5, f0: 700, f1: 90 }); },
  kick(b, s) { s.noise(b, { dur: 0.12, vol: 0.5, type: 'bandpass', f0: 500, f1: 1500, q: 1 }); },
  kickhit(b, s) { s.tone(b, { dur: 0.16, vol: 1.2, f0: 130, f1: 40 }); s.noise(b, { dur: 0.1, vol: 0.8, f0: 1700, f1: 200 }); },
  step(b, s) { s.noise(b, { dur: 0.06, vol: 0.22, f0: 700 + Math.random() * 300, f1: 200 }); s.tone(b, { dur: 0.05, vol: 0.2, f0: 90, f1: 50 }); },
  land(b, s) { s.noise(b, { dur: 0.12, vol: 0.5, f0: 600, f1: 120 }); s.tone(b, { dur: 0.1, vol: 0.5, f0: 100, f1: 40 }); },
  slide(b, s) { s.noise(b, { dur: 0.55, vol: 0.35, type: 'bandpass', f0: 1300, f1: 500, q: 0.8, att: 0.03 }); },
  cover(b, s) { s.noise(b, { dur: 0.13, vol: 0.4, f0: 1000, f1: 200 }); s.tone(b, { dur: 0.09, vol: 0.4, f0: 110, f1: 55 }); },
  mutter(b, s) { let t = 0; for (let i = 0, n = 3 + ((Math.random() * 4) | 0); i < n; i++) { const f = 95 + Math.random() * 80, d = 0.05 + Math.random() * 0.07; s.tone(b, { t, dur: d, vol: 0.22, type: 'sawtooth', f0: f, f1: f * (0.75 + Math.random() * 0.5) }); s.noise(b, { t, dur: d, vol: 0.12, type: 'bandpass', f0: 500 + Math.random() * 900, q: 5 }); t += d + 0.02 + Math.random() * 0.03; } },
  alert(b, s) { const f = 150 + Math.random() * 90; for (let i = 0; i < 3; i++) s.tone(b, { t: i * 0.11, dur: 0.12, vol: 0.4, type: 'sawtooth', f0: f * (1 + Math.random() * 0.5), f1: f * 0.7 }); s.noise(b, { dur: 0.3, vol: 0.25, type: 'bandpass', f0: 600, f1: 300, q: 4 }); },
  pain(b, s) { const f = 240 + Math.random() * 120; s.tone(b, { dur: 0.2, vol: 0.45, type: 'sawtooth', f0: f, f1: f * 0.45 }); s.noise(b, { dur: 0.12, vol: 0.3, type: 'bandpass', f0: 700, q: 3 }); },
  death(b, s) { const f = 260 + Math.random() * 100; s.tone(b, { dur: 0.65, vol: 0.45, type: 'sawtooth', f0: f, f1: 48 }); s.noise(b, { t: 0.1, dur: 0.6, vol: 0.5, type: 'bandpass', f0: 800, f1: 140, q: 3 }); },
  roar(b, s) { s.tone(b, { dur: 1.3, vol: 0.9, type: 'sawtooth', f0: 110, f1: 40 }); s.tone(b, { dur: 1.3, vol: 0.7, type: 'square', f0: 73, f1: 31 }); s.noise(b, { dur: 1.2, vol: 0.6, type: 'bandpass', f0: 500, f1: 150, q: 2, att: 0.1 }); },
  spin(b, s) { s.tone(b, { dur: 0.8, vol: 0.3, type: 'sawtooth', f0: 60, f1: 340, att: 0.1 }); },
  plasma(b, s) { s.tone(b, { dur: 0.25, vol: 0.4, type: 'square', f0: 900, f1: 140 }); s.tone(b, { dur: 0.25, vol: 0.3, f0: 1400, f1: 300 }); },
  glob(b, s) { s.tone(b, { dur: 0.3, vol: 0.7, f0: 90, f1: 260 }); s.noise(b, { dur: 0.2, vol: 0.5, type: 'bandpass', f0: 400, f1: 900, q: 2 }); },
  bounce(b, s) { s.tone(b, { dur: 0.06, vol: 0.4, type: 'triangle', f0: 640, f1: 420 }); s.noise(b, { dur: 0.03, vol: 0.3, type: 'highpass', f0: 2500 }); },
  door(b, s) { s.noise(b, { dur: 0.6, vol: 0.4, type: 'bandpass', f0: 260, f1: 420, q: 2, att: 0.05 }); s.tone(b, { dur: 0.6, vol: 0.25, type: 'sawtooth', f0: 55, f1: 72 }); s.noise(b, { t: 0.55, dur: 0.1, vol: 0.5, f0: 600, f1: 100 }); },
  locked(b, s) { s.tone(b, { dur: 0.12, vol: 0.3, type: 'square', f0: 160 }); s.tone(b, { t: 0.15, dur: 0.18, vol: 0.3, type: 'square', f0: 120 }); },
  lift(b, s) { s.tone(b, { dur: 1.8, vol: 0.3, type: 'sawtooth', f0: 62, f1: 88, att: 0.1 }); s.noise(b, { dur: 1.8, vol: 0.2, type: 'bandpass', f0: 340, q: 3, att: 0.1 }); },
  click(b, s) { s.noise(b, { dur: 0.025, vol: 0.6, type: 'highpass', f0: 2000 }); s.tone(b, { dur: 0.03, vol: 0.3, type: 'square', f0: 1200, f1: 700 }); },
  pickup(b, s) { s.tone(b, { dur: 0.09, vol: 0.3, type: 'square', f0: 520 }); s.tone(b, { t: 0.07, dur: 0.13, vol: 0.3, type: 'square', f0: 780 }); },
  weapon(b, s) { SFX.pump(b, s); [392, 494, 587].forEach((f, i) => s.tone(b, { t: 0.1 + i * 0.07, dur: 0.16, vol: 0.22, type: 'square', f0: f })); },
  key(b, s) { [660, 880, 1100, 1320].forEach((f, i) => s.tone(b, { t: i * 0.07, dur: 0.18, vol: 0.22, type: 'square', f0: f })); },
  secret(b, s) { [523, 659, 784, 1047, 1319].forEach((f, i) => s.tone(b, { t: i * 0.09, dur: 0.4, vol: 0.2, type: 'triangle', f0: f })); },
  heal(b, s) { s.noise(b, { dur: 0.3, vol: 0.3, type: 'bandpass', f0: 900, f1: 500, q: 4 }); s.tone(b, { t: 0.05, dur: 0.2, vol: 0.2, f0: 440, f1: 660 }); },
  flush(b, s) { s.noise(b, { dur: 1.9, vol: 0.6, type: 'bandpass', f0: 1400, f1: 260, q: 1.4, att: 0.1 }); s.tone(b, { t: 1.2, dur: 0.6, vol: 0.2, f0: 130, f1: 60 }); },
  water(b, s) { s.noise(b, { dur: 0.7, vol: 0.4, type: 'highpass', f0: 1600, f1: 2500, att: 0.03 }); },
  coin(b, s) { s.tone(b, { dur: 0.08, vol: 0.25, type: 'square', f0: 988 }); s.tone(b, { t: 0.08, dur: 0.35, vol: 0.25, type: 'square', f0: 1319 }); },
  arcade(b, s) { for (let i = 0; i < 9; i++) s.tone(b, { t: i * 0.08, dur: 0.08, vol: 0.2, type: 'square', f0: pick([262, 330, 392, 523, 659, 784]) }); },
  ding(b, s) { s.tone(b, { dur: 0.9, vol: 0.4, f0: 1760 }); s.tone(b, { dur: 0.7, vol: 0.2, f0: 3520 }); },
  ball(b, s) { s.tone(b, { dur: 0.05, vol: 0.45, type: 'triangle', f0: 1500, f1: 1100 }); s.noise(b, { dur: 0.015, vol: 0.3, type: 'highpass', f0: 3000 }); },
  gas(b, s) { s.noise(b, { dur: 0.8, vol: 0.35, type: 'highpass', f0: 4200, att: 0.02 }); },
  static(b, s) { s.noise(b, { dur: 0.3, vol: 0.3, type: 'highpass', f0: 1500 }); },
  ring(b, s) { for (let i = 0; i < 10; i++) s.tone(b, { t: i * 0.05, dur: 0.05, vol: 0.18, type: 'square', f0: i & 1 ? 1200 : 960 }); },
  fire(b, s) { s.noise(b, { dur: 0.5, vol: 0.25, type: 'bandpass', f0: 700, f1: 400, q: 0.6, att: 0.1 }); },
  hitmark(b, s) { s.noise(b, { dur: 0.025, vol: 0.32, type: 'bandpass', f0: 3400, q: 2 }); },
  uikill(b, s) { s.tone(b, { dur: 0.07, vol: 0.2, type: 'square', f0: 300, f1: 200 }); },
  flame(b, s) { s.noise(b, { dur: 0.16, vol: 0.4, type: 'bandpass', f0: 900, f1: 380, q: 0.6, att: 0.02 }); s.noise(b, { dur: 0.1, vol: 0.12, type: 'highpass', f0: 3500 }); },
  seal(b, s) { SFX.squish(b, s); s.tone(b, { dur: 0.7, vol: 0.9, type: 'sawtooth', f0: 90, f1: 34 }); s.noise(b, { t: 0.1, dur: 0.6, vol: 0.9, type: 'bandpass', f0: 500, f1: 120, q: 1.6 }); },
  splash(b, s) { s.noise(b, { dur: 0.7, vol: 0.9, type: 'bandpass', f0: 1200, f1: 400, q: 0.7, att: 0.02 }); s.tone(b, { dur: 0.25, vol: 0.5, f0: 160, f1: 60 }); },
  steam(b, s) { s.noise(b, { dur: 1.5, vol: 0.4, type: 'highpass', f0: 2600, f1: 4200, att: 0.05 }); },
  bell(b, s) { for (const t of [0, 0.13]) { s.tone(b, { t, dur: 0.6, vol: 0.4, f0: 2100 }); s.tone(b, { t, dur: 0.4, vol: 0.2, f0: 4200 }); } },
  ram(b, s) { s.tone(b, { dur: 1.1, vol: 0.6, type: 'sawtooth', f0: 80, f1: 190, att: 0.05 }); s.noise(b, { dur: 1.1, vol: 0.5, type: 'bandpass', f0: 500, f1: 1400, q: 1, att: 0.05 }); },
  cloak(b, s) { s.tone(b, { dur: 0.35, vol: 0.4, f0: 1500, f1: 260 }); s.noise(b, { dur: 0.3, vol: 0.4, type: 'bandpass', f0: 3200, f1: 900, q: 3 }); },
  sniff(b, s) { for (const t of [0, 0.22, 0.44]) s.noise(b, { t, dur: 0.16, vol: 0.5, type: 'bandpass', f0: 700, f1: 1500, q: 2.5, att: 0.05 }); },
  buzz(b, s) { for (let i = 0; i < 8; i++) s.tone(b, { t: i * 0.09, dur: 0.08, vol: 0.3, type: 'sawtooth', f0: 58 }); },
  // ---- momentum
  ready(b, s) { [440, 660, 880].forEach((f, i) => s.tone(b, { t: i * 0.08, dur: 0.3, vol: 0.22, type: 'square', f0: f })); },
  rush(b, s) { s.tone(b, { dur: 0.5, vol: 0.7, type: 'sawtooth', f0: 70, f1: 420, att: 0.05 }); s.noise(b, { dur: 0.45, vol: 0.5, type: 'bandpass', f0: 400, f1: 5000, q: 1, att: 0.1 }); s.tone(b, { t: 0.4, dur: 0.9, vol: 1.5, f0: 120, f1: 28 }); s.noise(b, { t: 0.4, dur: 0.7, vol: 1, f0: 4000, f1: 120 }); [110, 165, 220].forEach((f) => s.tone(b, { t: 0.4, dur: 1.1, vol: 0.28, type: 'sawtooth', f0: f })); },
  rushend(b, s) { s.tone(b, { dur: 0.6, vol: 0.4, type: 'sawtooth', f0: 300, f1: 60 }); },
  chain(b, s, n) { const f = 220 * 2 ** (Math.min(n, 12) / 12); [1, 1.5, 2].forEach((m, i) => s.tone(b, { t: i * 0.05, dur: 0.35, vol: 0.26, type: 'square', f0: f * m })); s.tone(b, { dur: 0.3, vol: 0.8, f0: 110, f1: 40 }); },
  finish(b, s) { s.noise(b, { dur: 0.3, vol: 1.3, f0: 3000, f1: 150 }); s.tone(b, { dur: 0.3, vol: 1.5, f0: 160, f1: 32 }); s.noise(b, { t: 0.06, dur: 0.4, vol: 0.9, type: 'bandpass', f0: 1000, f1: 200, q: 2 }); },
  slam(b, s) { s.tone(b, { dur: 0.22, vol: 1.3, f0: 110, f1: 30 }); s.noise(b, { dur: 0.16, vol: 1, f0: 1400, f1: 150 }); },
  shield(b, s) { for (const m of [1, 2.3, 3.9]) s.tone(b, { dur: 0.22 / m + 0.04, vol: 0.32 / m, type: 'triangle', f0: 330 * m }); s.noise(b, { dur: 0.05, vol: 0.4, type: 'highpass', f0: 2500 }); },
  fuse(b, s) { s.tone(b, { dur: 0.05, vol: 0.5, type: 'square', f0: 1250 }); s.noise(b, { dur: 0.12, vol: 0.25, type: 'highpass', f0: 4500 }); },
  laser(b, s) { s.tone(b, { dur: 1.3, vol: 0.22, type: 'sawtooth', f0: 260, f1: 1100, att: 0.2 }); },
  lock(b, s) { for (let i = 0; i < 3; i++) s.tone(b, { t: i * 0.09, dur: 0.06, vol: 0.4, type: 'square', f0: 1700 }); },
  heart(b, s) { s.tone(b, { dur: 0.13, vol: 0.9, f0: 70, f1: 38 }); s.tone(b, { t: 0.16, dur: 0.12, vol: 0.6, f0: 62, f1: 36 }); },
  thunder(b, s) { s.noise(b, { dur: 2.6, vol: 0.8, f0: 420, f1: 45, att: 0.08 }); s.noise(b, { t: 0.3, dur: 1.8, vol: 0.5, f0: 240, f1: 40, att: 0.2 }); },
  stinger(b, s) { [98, 98, 131, 147].forEach((f, i) => s.tone(b, { t: i * 0.16, dur: i === 3 ? 0.9 : 0.15, vol: 0.4, type: 'sawtooth', f0: f })); },
};

// ---------------------------------------------------------------- music: lookahead sequencer
// Each track is a pool of riffs, chord moves, tunes and drum patterns. A new
// eight-bar section is dealt from the pools every time, never repeating the
// last pick, with fills at the joins and a breakdown every few sections.
const _ = null;
const DRUMS = [ // 16ths: K kick, S snare, k/s only when a fight is on
  { k: 'K...k...K...k.k.', s: '....S.......S...' },
  { k: 'K..K..k.K.k...k.', s: '....S.......S..s' },
  { k: 'K.....K..K..k...', s: '....S..s....S...' },
  { k: 'K...k.K...K.k...', s: '....S.......S.s.' },
];
const Music = {
  on: true, step: 0, next: 0, heat: 0, track: 0, sec: null, count: 0, bag: {},
  tracks: [
    { bpm: 104, root: 41.2, wave: 'sawtooth', scale: [0, 3, 5, 6, 7, 10],
      bass: [
        [0, 0, 12, 0, 3, 0, 5, 3, 0, 0, 12, 0, 6, 5, 3, 0], [0, _, 0, 12, _, 0, 10, _, 0, _, 0, 7, _, 5, 6, 7],
        [0, 0, _, 0, 10, _, 12, _, 0, 0, _, 0, 3, 5, 3, _], [0, _, _, 0, 3, _, 5, _, 6, _, 5, _, 3, _, -2, _],
        [0, 12, _, 0, _, 12, 10, 7, 0, 12, _, 0, 5, _, 6, _], [0, _, 7, _, 0, _, 6, _, 0, _, 5, _, 3, 0, -2, -5],
      ],
      moves: [[0, 0, 0, 0, -2, -2, 3, 3], [0, 0, 5, 5, 0, 0, 3, -2], [0, 0, 3, 3, 5, 5, 6, 7], [0, 0, 0, 0, 5, 5, 0, 0], [0, -2, -4, -5, 0, -2, -4, 7]],
      lead: [
        [0, _, _, 7, _, 6, _, 3, _, _, 5, _, 3, _, _, _], [_, _, 12, _, 10, _, 7, _, _, _, 6, 7, _, _, _, _], [7, _, 7, _, 10, _, 7, 6, 5, _, 3, _, 0, _, _, _],
        [_, _, _, _, 3, 5, 6, _, 7, _, _, _, 10, _, 7, _], [12, _, _, _, _, _, 10, _, 7, _, _, _, _, _, 5, 6], [0, 3, 5, _, _, 3, 5, 6, _, _, 7, _, _, _, 3, _], [_, 7, _, 7, _, _, 10, _, _, 12, _, 10, 7, _, _, _],
      ] },
    { bpm: 126, root: 43.65, wave: 'square', scale: [0, 3, 5, 7, 8, 10],
      bass: [
        [0, 12, 0, 12, 0, 12, 0, 12, 3, 15, 3, 15, 5, 17, 5, 10], [0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 10, 0, 8, 0, 7, 3],
        [0, _, 12, 0, _, 12, 0, _, 12, 0, 3, 5, 7, 5, 3, 2], [0, 12, 0, 12, 1, 13, 1, 13, 0, 12, 0, 12, -2, 10, -2, 10], [0, 0, 0, 12, 0, 0, 0, 10, 0, 0, 0, 8, 7, 5, 3, 2],
      ],
      moves: [[0, 0, 0, 0, -2, -2, 3, 3], [0, 0, 1, 1, 0, 0, -2, -4], [0, 3, 5, 3, 0, 3, 7, 8], [0, 0, 5, 5, 8, 8, 7, 7]],
      lead: [
        [12, _, 10, _, 7, _, 10, 12, _, 15, _, 12, 10, _, 7, _], [0, _, 3, _, 7, _, _, 8, _, 7, _, 3, _, _, 2, _], [15, _, _, 14, _, _, 12, _, 10, _, _, 8, _, _, 7, _],
        [7, 7, _, 7, _, 8, _, 10, _, 8, _, 7, _, 3, _, _], [_, _, 12, 12, _, 15, _, _, 12, _, 10, _, 8, _, 7, _], [0, 3, 7, 12, 10, 7, 3, 0, 2, 5, 8, 14, 12, 8, 5, 2],
      ] },
    { bpm: 92, root: 36.7, wave: 'triangle', scale: [0, 2, 3, 5, 7, 10],
      bass: [
        [0, _, _, 0, _, 7, _, 5, 0, _, _, 0, 3, _, 2, _], [0, _, _, _, 7, _, _, 10, 12, _, _, 7, _, _, 5, _], [0, _, 0, _, _, 3, _, _, 5, _, 5, _, _, 7, _, 2], [0, _, _, 12, _, _, 10, _, 7, _, _, 5, _, 3, _, 2],
      ],
      moves: [[0, 0, 0, 0, -2, -2, 3, 3], [0, 0, 5, 5, 3, 3, -2, -2], [0, 0, -4, -4, 5, 5, 7, 7]],
      lead: [
        [_, _, 12, _, _, 14, 15, _, _, _, 12, _, 7, _, _, _], [7, _, _, _, 10, _, _, _, 14, _, 12, _, _, _, _, _], [_, _, _, 3, _, 5, _, 7, _, _, _, 10, _, 7, _, _], [15, _, 14, _, 12, _, _, 10, _, _, 7, _, _, _, _, _],
      ] },
    { bpm: 142, root: 41.2, wave: 'triangle', scale: [0, 1, 4, 5, 7, 8, 10], // surf
      bass: [
        [0, _, 0, 7, _, 0, 12, _, 0, _, 0, 7, _, 7, 5, 4], [0, 0, _, 0, 7, 7, _, 7, 8, 8, _, 8, 7, _, 5, 4], [0, _, 7, _, 12, _, 7, _, 1, _, 8, _, 13, _, 8, _], [0, 0, 0, _, 4, _, 5, _, 7, 7, 7, _, 5, _, 4, 1], [0, _, _, 0, _, _, 0, _, 5, _, _, 4, _, _, 1, _],
      ],
      moves: [[0, 0, 0, 0, 5, 5, 0, 0], [0, 0, 1, 1, 0, 0, -2, -2], [0, 0, 5, 5, 8, 7, 5, 1], [0, 1, 0, 1, 5, 8, 7, 7]],
      lead: [
        [12, 12, 12, 12, 13, 13, 12, 12, 10, 10, 8, 8, 7, 7, 7, _], [7, _, 8, 7, 5, _, 4, _, 5, _, 7, _, _, _, _, _], [16, _, _, 17, 16, _, 13, _, 12, _, _, _, 10, _, 8, _], [0, 4, 7, 12, _, 12, 13, 12, 10, _, 8, 10, 7, _, _, _], [_, _, 12, _, 13, _, 16, _, 17, 16, 13, 12, _, _, 8, _], [7, 7, _, 7, 7, _, 8, _, 10, _, 8, 7, 5, 4, 1, 0],
      ] },
    { bpm: 118, root: 34.65, wave: 'sawtooth', scale: [0, 1, 3, 5, 6, 8, 10], // the grinder
      bass: [
        [0, 0, 0, _, 0, 0, _, 1, 0, 0, 0, _, 6, _, 5, _], [0, _, 0, 0, _, 0, 0, _, 0, 0, _, 0, 3, 1, 0, -2], [0, 0, 12, 0, 0, 12, 0, 0, 1, 1, 13, 1, 6, 5, 3, 1], [0, _, _, _, 0, 0, _, 6, _, _, 5, _, 3, _, 1, _], [0, 0, 6, 0, 0, 5, 0, 0, 3, 0, 0, 1, 0, 0, -2, -1],
      ],
      moves: [[0, 0, 0, 0, 1, 1, 0, 0], [0, 0, 3, 3, 1, 1, -2, -1], [0, 0, 0, 6, 5, 5, 3, 1], [0, 0, -2, -2, 1, 1, 3, 3]],
      lead: [
        [_, _, _, _, 12, _, 13, _, 12, _, _, _, _, _, _, _], [18, _, 17, _, 15, _, 13, _, 12, _, _, _, 10, _, _, _], [0, _, 6, _, _, 5, _, 6, _, _, 3, _, 1, _, 0, _], [12, 12, _, 12, _, 13, _, 15, _, 13, _, 12, _, _, _, _], [_, 6, _, 6, _, _, 5, _, _, 3, _, 5, 6, _, _, _],
      ] },
  ],
  setTrack(i) { this.track = i % this.tracks.length; this.step = 0; this.count = 0; this.sec = null; this.bag = {}; },
  // changes on the next bar line, so the tune never trips over itself
  cue(i) { if (i !== this.track) this.queued = i; },
  // shuffle-bag: every option gets used before any comes back, and never twice running
  deal(key, n) {
    const b = this.bag[key] || (this.bag[key] = { left: [], last: -1 });
    if (!b.left.length) { b.left = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b.left[i], b.left[j]] = [b.left[j], b.left[i]]; } if (n > 1 && b.left[n - 1] === b.last) b.left.unshift(b.left.pop()); }
    return (b.last = b.left.pop());
  },
  compose(T) {
    const d = (k, n) => this.deal(k, n), a = d('bass', T.bass.length), b = d('bass', T.bass.length), l1 = d('lead', T.lead.length), l2 = d('lead', T.lead.length), l3 = d('lead', T.lead.length);
    const plan = [[_, _, l1, l2, _, l1, l3, l2], [l1, _, l2, _, l1, _, l3, _], [_, _, _, _, l1, l2, l1, l3], [l1, l1, l2, _, l3, l3, l2, _], [_, l1, _, l1, _, l2, _, l3]][d('plan', 5)];
    this.count++;
    return {
      bass: [[a, a, a, b, a, a, a, b], [a, b, a, b, a, b, a, b], [a, a, b, b, a, a, b, b]][d('form', 3)], plan, move: T.moves[d('move', T.moves.length)], drums: DRUMS[d('drums', DRUMS.length)],
      up: this.count % 6 === 5 ? 2 : 0, // lift the whole section a tone now and then
      thin: this.count % 4 === 0, // breakdown
      extra: d('extra', 3), // 0 nothing, 1 off-beat stabs, 2 arpeggio
      voice: d('voice', 3),
    };
  },
  update() {
    const c = Snd.ctx;
    if (!c || !this.on || G.mode !== 'play') { this.next = 0; return; }
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.14) this.next += this.emit(this.next - c.currentTime);
  },
  // play one sixteenth, t seconds from now; returns its length
  emit(t) {
    if (this.queued !== undefined && this.step % 16 === 0) { this.setTrack(this.queued); this.queued = undefined; }
    const T = this.tracks[this.track], dt = 60 / (T.bpm * (Rush.on > 0 ? 1.14 : 1)) / 4, s = this.step % 16, bar = ((this.step / 16) | 0) % 8, h = this.heat, dst = Snd.mus, hot = h > 0.5;
    if (!this.sec || (s === 0 && bar === 0)) this.sec = this.compose(T);
    const Q = this.sec, shift = Q.move[bar] + Q.up, hz = (n, o = 1) => T.root * o * 2 ** ((n + shift) / 12), thin = Q.thin && !hot && Rush.on <= 0 && bar < 4, fill = bar === 7 && s >= 12, r = Math.random;
    // bass, with the odd octave hop so no two passes are quite the same
    let n = T.bass[Q.bass[bar]][s];
    if (n !== null) {
      if (s % 4 === 3 && r() < 0.12) n += n > 6 ? -12 : 12;
      Snd.tone(dst, { t, dur: dt * 1.4, vol: thin ? 0.22 : 0.34, type: thin ? 'triangle' : T.wave, f0: hz(n) }); Snd.tone(dst, { t, dur: dt * 1.2, vol: 0.3, f0: hz(n) });
    }
    // drums
    const K = Q.drums.k[s], S = Q.drums.s[s];
    if (fill) { Snd.noise(dst, { t, dur: 0.1, vol: 0.12 + (s - 11) * 0.04, type: 'bandpass', f0: 1500 + (s - 12) * 250, f1: 800, q: 0.8 }); if (s === 12 || s === 15) Snd.tone(dst, { t, dur: 0.16, vol: 0.5, f0: 190 - (s - 12) * 22, f1: 70 }); }
    else if (!thin) {
      if (K === 'K' || (hot && K === 'k') || (Rush.on > 0 && s % 4 === 0)) Snd.tone(dst, { t, dur: 0.14, vol: 0.7, f0: 140, f1: 38 });
      if (S === 'S' || (hot && S === 's')) Snd.noise(dst, { t, dur: 0.15, vol: (S === 'S' ? 0.25 : 0.12) + h * 0.15, type: 'bandpass', f0: 1900, f1: 900, q: 0.8 });
    } else if (s === 0) Snd.tone(dst, { t, dur: 0.14, vol: 0.6, f0: 140, f1: 38 });
    if (s === 0 && bar === 0 && this.count > 1) Snd.noise(dst, { t, dur: 0.9, vol: 0.1, type: 'highpass', f0: 5200 }); // crash into the new section
    const open = s % 8 === 6 && Q.extra !== 0;
    if (s % 2 === 0 || hot || r() < 0.1) Snd.noise(dst, { t, dur: open ? 0.11 : 0.03, vol: (0.09 + h * 0.05) * (s % 4 === 2 ? 1.15 : 0.85), type: 'highpass', f0: 7500 });
    // tune
    const L = Q.plan[bar], l = L === null || thin ? null : T.lead[L][s];
    if (l !== null) { const o = Q.voice === 2 ? 4 : 8, ty = Q.voice === 1 ? 'triangle' : 'square', v = Q.voice === 1 ? 0.15 : 0.085; Snd.tone(dst, { t, dur: dt * 2.2, vol: v, type: ty, f0: hz(l, o) }); Snd.tone(dst, { t: t + dt * 3, dur: dt * 1.8, vol: v * 0.35, type: ty, f0: hz(l, o) }); }
    // colour
    if (Q.extra === 1 && !thin && (s === 6 || s === 14)) for (const q of [0, 3, 7]) Snd.tone(dst, { t, dur: dt * 1.3, vol: 0.045, type: 'sawtooth', f0: hz(q, 4) });
    if ((Q.extra === 2 || thin || Rush.on > 0) && s % 2 === (thin ? 0 : 1)) Snd.tone(dst, { t, dur: dt * 1.6, vol: thin ? 0.06 : 0.035, type: 'triangle', f0: hz(T.scale[(s * 3 + bar * 2) % T.scale.length], 8) });
    this.step++; return dt;
  },
};
