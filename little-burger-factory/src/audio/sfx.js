// Web Audio 程序化合成音效（GDD 6.5），零外部素材。
export class Sfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.hum = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone({ freq = 440, dur = 0.15, type = 'sine', vol = 0.2, to = null, delay = 0, attack = 0.005 }) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise({ dur = 0.12, vol = 0.15, filter = 1200, to = null, delay = 0 }) {
    const ctx = this.ensure();
    if (!ctx || !this.enabled) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(filter, t0);
    if (to) f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(t0);
  }

  place() { this.tone({ freq: 180, to: 90, dur: 0.12, type: 'triangle', vol: 0.3 }); }
  rotate() { this.noise({ dur: 0.05, vol: 0.12, filter: 3000 }); this.tone({ freq: 900, dur: 0.05, type: 'square', vol: 0.06 }); }
  erase() { this.noise({ dur: 0.12, vol: 0.12, filter: 800, to: 300 }); }
  start() { this.tone({ freq: 523, dur: 0.12, type: 'triangle' }); this.tone({ freq: 784, dur: 0.2, type: 'triangle', delay: 0.12 }); this.startHum(); }
  stop() { this.stopHum(); this.tone({ freq: 392, dur: 0.12, type: 'triangle' }); this.tone({ freq: 262, dur: 0.2, type: 'triangle', delay: 0.12 }); }
  ding() { this.tone({ freq: 1318, dur: 0.35, type: 'sine', vol: 0.18 }); this.tone({ freq: 1976, dur: 0.25, type: 'sine', vol: 0.08, delay: 0.02 }); }
  slice() { this.noise({ dur: 0.08, vol: 0.15, filter: 6000, to: 1500 }); }
  sauce() { this.tone({ freq: 600, to: 300, dur: 0.15, type: 'sine', vol: 0.1 }); }
  pop() { this.tone({ freq: 300, to: 900, dur: 0.08, type: 'sine', vol: 0.2 }); }
  deliver() {
    this.tone({ freq: 659, dur: 0.1, type: 'square', vol: 0.08 }); this.tone({ freq: 880, dur: 0.12, type: 'square', vol: 0.08, delay: 0.1 });
    [1568, 2093].forEach((f, i) => this.tone({ freq: f, dur: 0.25, type: 'sine', vol: 0.12, delay: 0.2 + i * 0.08 }));
  }
  reject() { this.noise({ dur: 0.25, vol: 0.2, filter: 900, to: 200 }); this.tone({ freq: 220, to: 110, dur: 0.25, type: 'sawtooth', vol: 0.05 }); }
  assemble() { [523, 659, 784].forEach((f, i) => this.tone({ freq: f, dur: 0.1, type: 'triangle', vol: 0.12, delay: i * 0.06 })); }
  victory() { [523, 659, 784, 1047].forEach((f, i) => this.tone({ freq: f, dur: i === 3 ? 0.5 : 0.16, type: 'triangle', vol: 0.16, delay: i * 0.15 })); this.stopHum(); }
  stall() { this.stopHum(); this.tone({ freq: 392, dur: 0.25, type: 'sine', vol: 0.12 }); this.tone({ freq: 330, dur: 0.4, type: 'sine', vol: 0.12, delay: 0.25 }); }

  startHum() {
    const ctx = this.ensure();
    if (!ctx || !this.enabled || this.hum) return;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.value = 55;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160;
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.6);
    osc.connect(f).connect(g).connect(ctx.destination);
    osc.start();
    this.hum = { osc, g };
  }
  stopHum() {
    if (!this.hum) return;
    const { osc, g } = this.hum;
    const ctx = this.ctx;
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
    osc.stop(ctx.currentTime + 0.35);
    this.hum = null;
  }
}
