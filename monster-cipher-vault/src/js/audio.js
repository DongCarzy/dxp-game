/* Web Audio 合成音效（GDD 9.5）。首次用户交互后再创建 AudioContext。 */
(function (root) {
  'use strict';
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  /** 单音：波形、起止频率、时长、音量 */
  function tone(type, freq, dur, vol, when, freqEnd) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (when || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /** 短噪声（撒花、咔嗒） */
  function noise(dur, vol, when, filterFreq) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + (when || 0);
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq || 3000;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t);
  }

  const api = {
    unlock() {
      ensure();
    },
    setMuted(v) {
      muted = !!v;
    },
    isMuted() {
      return muted;
    },
    /** 放入图案：机械咔嗒 */
    place() {
      noise(0.05, 0.5, 0, 2500);
      tone('square', 520, 0.05, 0.12, 0, 380);
    },
    /** 清空插槽 */
    remove() {
      tone('square', 300, 0.06, 0.1, 0, 200);
    },
    /** 拉杆：棘轮咔啦咔啦（3 个短音） */
    lever() {
      for (let i = 0; i < 3; i++) {
        noise(0.04, 0.4, i * 0.08, 1800);
        tone('square', 180 + i * 40, 0.06, 0.12, i * 0.08);
      }
    },
    /** 绿灯：高音叮 */
    green() {
      tone('sine', 1046, 0.25, 0.25);
      tone('sine', 1568, 0.2, 0.1, 0.02);
    },
    /** 黄灯：中音咚 */
    yellow() {
      tone('triangle', 523, 0.22, 0.25);
    },
    /** 灰灯：低音噗 */
    gray() {
      tone('sine', 196, 0.18, 0.2, 0, 150);
    },
    /** 标记切换 */
    mark() {
      tone('triangle', 660, 0.08, 0.12);
    },
    /** 道具 */
    prop() {
      tone('triangle', 880, 0.12, 0.15);
      tone('triangle', 1320, 0.18, 0.15, 0.12);
    },
    /** 宝箱打开：上扬和弦 + 撒花噪声 */
    win() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((f, i) => tone('triangle', f, 0.5, 0.22, i * 0.12));
      tone('sine', 1046, 0.9, 0.18, 0.5, 1568);
      noise(0.6, 0.35, 0.3, 4000);
      noise(0.5, 0.25, 0.55, 6000);
    },
    /** 猜错晃动：低沉呜 */
    wrong() {
      tone('sawtooth', 160, 0.3, 0.12, 0, 110);
    },
    /** 失败揭晓 */
    lose() {
      tone('triangle', 392, 0.3, 0.2);
      tone('triangle', 330, 0.3, 0.2, 0.25);
      tone('triangle', 262, 0.6, 0.2, 0.5);
    },
    /** 按钮轻点 */
    tap() {
      tone('square', 700, 0.04, 0.06);
    },
  };
  root.MCV = root.MCV || {};
  root.MCV.audio = api;
})(window);
