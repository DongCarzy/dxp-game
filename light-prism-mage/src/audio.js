// Web Audio 合成音效(GDD 7.6),零外部素材
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.humVoices = new Map(); // color → {osc, gain}
    this.lastPlace = 0;
  }

  /** 需在用户首次交互后调用以解锁音频 */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master) this.master.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.02);
    if (!on) this.setHum(0, 0);
  }

  get t() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  /** 通用音符:振荡器 + 包络 + 可选低通 */
  tone(freq, { type = 'sine', dur = 0.3, vol = 0.3, attack = 0.005, when = 0, lowpass = 0, detune = 0 } = {}) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.t + when;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.detune.value = detune;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (lowpass) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lowpass;
      node.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** 短噪声(木质"嗒"的瞬态) */
  noise(dur = 0.04, vol = 0.2, when = 0, lowpass = 1200) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.t + when;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t0);
  }

  // ---- 事件 ----
  /** 拖起 */
  pick() {
    this.unlock();
    this.noise(0.03, 0.12, 0, 900);
    this.tone(330, { type: 'triangle', dur: 0.08, vol: 0.12, lowpass: 900 });
  }
  /** 放置:轻木质"嗒"声(短促方波 + 低通) */
  place() {
    this.unlock();
    const now = performance.now();
    if (now - this.lastPlace < 60) return;
    this.lastPlace = now;
    this.tone(220, { type: 'square', dur: 0.09, vol: 0.18, lowpass: 700 });
    this.noise(0.05, 0.22, 0, 1000);
  }
  /** 旋转:玻璃"叮"声 */
  rotate() {
    this.unlock();
    this.tone(1320, { type: 'sine', dur: 0.25, vol: 0.18 });
    this.tone(1980, { type: 'sine', dur: 0.18, vol: 0.08 });
  }
  /** 无效放置 */
  invalid() {
    this.unlock();
    this.tone(160, { type: 'sawtooth', dur: 0.18, vol: 0.14, lowpass: 500 });
    this.tone(120, { type: 'sawtooth', dur: 0.22, vol: 0.1, lowpass: 400, when: 0.05 });
  }
  /** UI 点击 */
  click() {
    this.unlock();
    this.tone(660, { type: 'sine', dur: 0.1, vol: 0.12 });
  }
  /** 提示 */
  hint() {
    this.unlock();
    this.tone(523, { type: 'sine', dur: 0.3, vol: 0.15 });
    this.tone(784, { type: 'sine', dur: 0.4, vol: 0.12, when: 0.12 });
  }
  /** 混出新颜色:上扬三音 */
  newColor() {
    this.unlock();
    [440, 554, 659].forEach((f, i) => this.tone(f, { type: 'sine', dur: 0.35, vol: 0.18, when: i * 0.1 }));
  }
  /** 花朵绽放:竖琴琶音 C-E-G-C */
  bloom() {
    this.unlock();
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, { type: 'triangle', dur: 0.9, vol: 0.2, when: i * 0.12, attack: 0.01 }));
    this.tone(1319, { type: 'sine', dur: 1.2, vol: 0.08, when: 0.5 });
  }
  /** 关卡完成:和弦 */
  complete() {
    this.unlock();
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, { type: 'triangle', dur: 1.4, vol: 0.14, when: i * 0.06 }));
  }
  /** 星星弹出 */
  star(i) {
    this.unlock();
    this.tone(880 * Math.pow(1.25, i), { type: 'sine', dur: 0.5, vol: 0.2 });
    this.tone(880 * Math.pow(1.25, i) * 2, { type: 'sine', dur: 0.3, vol: 0.06 });
  }

  /**
   * 光束持续嗡鸣:音高随颜色(R=220,G=277,B=330),混色时叠加;蓄力时音量线性升高
   * colorMask: 本帧所有光束颜色按位或;charge: 0~1
   */
  setHum(colorMask, charge = 0) {
    if (!this.ctx) return;
    const t0 = this.t;
    const freqs = { 1: 220, 2: 277, 4: 330 };
    for (const [bit, f] of Object.entries(freqs)) {
      const on = this.enabled && (colorMask & Number(bit)) !== 0;
      let v = this.humVoices.get(bit);
      if (on) {
        if (!v) {
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.value = f;
          const g = this.ctx.createGain();
          g.gain.value = 0;
          osc.connect(g);
          g.connect(this.master);
          osc.start(t0);
          v = { osc, gain: g };
          this.humVoices.set(bit, v);
        }
        const target = 0.035 + 0.05 * charge;
        v.gain.gain.setTargetAtTime(target, t0, 0.08);
      } else if (v) {
        v.gain.gain.setTargetAtTime(0, t0, 0.05);
      }
    }
  }
}
