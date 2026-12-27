// 入口:画布自适应(letterbox + dpr≤2)、主循环、输入映射、屏幕状态
import { W, H, drawBackground, drawGrid, drawVignette, setTheme } from './render/background.js';
import { drawBeams } from './render/beams.js';
import { drawEmitter, drawTarget, drawMirror, drawSplitter, drawFilter, drawWall, drawPartIcon, setLanternSkin } from './render/sprites.js';
import { PAL, font } from './render/palette.js';
import { UI, drawTopBar, drawInventory, drawRing, drawMenu, drawComplete, drawColorGuide, drawHintPanel, drawSharePanel, drawToast, rr, text } from './ui.js';
import { PlaySession } from './play.js';
import { makeSandboxLevel } from './levels/sandbox.js';
import { encodeLevel, decodeLevel, extractCode } from './share.js';
import { AudioManager } from './audio.js';
import { LEVELS, CHAPTER_IDS, chapterOf } from './levels/index.js';
import { loadSettings, saveSettings, loadProfile, saveProfile, loadLevelStats } from './storage.js';
import { getSkin, skinUnlocked } from './skins.js';

class App {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = new UI();
    this.audio = new AudioManager();
    this.levels = LEVELS;
    this.settings = loadSettings();
    this.profile = loadProfile();
    this.levelStats = {};
    for (const l of this.levels) this.levelStats[l.levelId] = loadLevelStats(l.levelId);
    this.profile.totalStars = this.levels.reduce((a, l) => a + (this.levelStats[l.levelId].stars || 0), 0);
    // 选关菜单默认停在「下一关」所在章节;全部通关则停在最后一章
    const next = this.levels.find((l) => !(this.levelStats[l.levelId].stars > 0));
    this.menuChapter = chapterOf(next || this.levels[this.levels.length - 1]);
    this.screen = 'menu';
    this.session = null;
    this.shareOpen = false;
    this.pointer = { x: W / 2, y: H / 2 };
    this.pointerDown = false;
    this.colorGuideOpen = false;
    this.hintPanelOpen = false;
    this.toast = null;
    this.time = 0;
    this.audio.setEnabled(this.settings.sound);
    this.applySkin();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindInput();
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ww = window.innerWidth;
    const wh = window.innerHeight;
    const scale = Math.min(ww / W, wh / H);
    const cw = Math.floor(W * scale);
    const ch = Math.floor(H * scale);
    this.canvas.style.width = `${cw}px`;
    this.canvas.style.height = `${ch}px`;
    this.canvas.width = Math.floor(W * dpr);
    this.canvas.height = Math.floor(H * dpr);
    this.dpr = dpr;
  }

  // ---------- 屏幕切换 ----------
  startLevel(id) {
    const level = this.levels.find((l) => l.levelId === id);
    if (!level) return;
    this.audio.unlock();
    this.audio.click();
    this.session = new PlaySession(level, this);
    this.screen = 'play';
    this.colorGuideOpen = false;
    this.hintPanelOpen = false;
    this.shareOpen = false;
  }
  // ---------- 装饰皮肤 ----------
  applySkin() {
    setTheme(getSkin('bg', this.profile.bg));
    setLanternSkin(getSkin('lantern', this.profile.lantern).id);
  }
  setSkin(kind, id) {
    if (!skinUnlocked(getSkin(kind, id), this.profile.totalStars || 0)) return;
    this.profile[kind] = id;
    saveProfile(this.profile);
    this.applySkin();
    this.audio.click();
  }

  // ---------- 沙盒 ----------
  sandboxUnlocked() {
    return !!(this.levelStats[4] && this.levelStats[4].completed);
  }
  startSandbox(code = null) {
    this.audio.unlock();
    this.audio.click();
    const level = makeSandboxLevel();
    this.session = new PlaySession(level, this);
    let snap = null;
    if (code) {
      const d = decodeLevel(code);
      if (d) snap = d.parts;
    }
    if (!snap) {
      try {
        snap = JSON.parse(localStorage.getItem('lpm.sandbox') || 'null');
      } catch {
        snap = null;
      }
    }
    if (Array.isArray(snap) && snap.length) this.scene().restore(snap);
    this.screen = 'play';
    this.colorGuideOpen = false;
    this.hintPanelOpen = false;
    this.shareOpen = false;
  }
  scene() {
    return this.session.scene;
  }
  onSandboxChange() {
    try {
      localStorage.setItem('lpm.sandbox', JSON.stringify(this.scene().snapshot()));
    } catch {
      /* ignore */
    }
  }
  shareCode() {
    return encodeLevel(this.scene().snapshot(), this.scene().cols, this.scene().rows);
  }
  shareLink() {
    return `${location.origin}${location.pathname}#s=${this.shareCode()}`;
  }
  openShare() {
    this.shareOpen = true;
    this.audio.click();
  }
  closeShare() {
    this.shareOpen = false;
  }
  async copyText(text, msg) {
    this.audio.click();
    try {
      await navigator.clipboard.writeText(text);
      this.showToast(msg);
    } catch {
      window.prompt('复制下面的内容:', text); // 非安全上下文回退
    }
  }
  copyLink() {
    this.copyText(this.shareLink(), '链接已复制');
  }
  async importCode() {
    this.audio.unlock();
    let text = '';
    try {
      text = await navigator.clipboard.readText();
    } catch {
      text = '';
    }
    let code = extractCode(text);
    if (!code) code = extractCode(window.prompt('粘贴朋友发给你的分享码或链接:', '') || '');
    if (!code) {
      this.showToast('没有找到分享码');
      return;
    }
    const d = decodeLevel(code);
    if (!d) {
      this.showToast('分享码看不懂,检查一下');
      return;
    }
    if (!this.session || !this.session.sandbox) this.startSandbox();
    this.scene().restore(d.parts);
    this.onSandboxChange();
    this.session.selected = null;
    this.shareOpen = false;
    this.showToast(`已导入 ${d.parts.length} 个元件`);
  }
  clearSandbox() {
    const prev = this.scene().snapshot();
    this.scene().restore([]);
    this.session.commit(prev);
    this.session.selected = null;
    this.audio.click();
    this.showToast('已清空,撤销按钮可以恢复');
  }

  gotoMenu() {
    this.audio.setHum(0, 0);
    this.audio.click();
    for (const l of this.levels) this.levelStats[l.levelId] = loadLevelStats(l.levelId);
    this.session = null;
    this.screen = 'menu';
    this.colorGuideOpen = false;
    this.hintPanelOpen = false;
  }
  toggleStep() {
    this.settings.step = this.settings.step === 45 ? 15 : 45;
    saveSettings(this.settings);
    this.audio.click();
    this.showToast(`旋转步进:${this.settings.step}°`);
  }
  toggleSound() {
    this.settings.sound = !this.settings.sound;
    saveSettings(this.settings);
    this.audio.unlock();
    this.audio.setEnabled(this.settings.sound);
    if (this.settings.sound) this.audio.click();
  }
  toggleColorGuide() {
    this.colorGuideOpen = !this.colorGuideOpen;
    this.audio.click();
  }
  get guideOpen() {
    return this.colorGuideOpen;
  }
  openHintPanel() {
    this.hintPanelOpen = true;
    this.audio.hint();
  }
  closeHintPanel() {
    this.hintPanelOpen = false;
  }
  showToast(t, duration = 2) {
    this.toast = { text: t, until: this.time + duration, duration };
  }

  // ---------- 输入 ----------
  toLogical(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }

  bindInput() {
    const c = this.canvas;
    this.activePointer = null; // 触屏多指隔离:同一时间只响应一根手指
    this.touchInput = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.activePointer !== null && e.pointerId !== this.activePointer) return; // 忽略第二根手指
      this.activePointer = e.pointerId;
      try {
        c.setPointerCapture(e.pointerId);
      } catch {
        /* 某些浏览器在合成事件上不支持 */
      }
      this.pointerDown = true;
      const p = this.toLogical(e);
      this.pointer = p;
      this.onPointerDown(p.x, p.y, e.pointerType === 'touch');
    });
    c.addEventListener('pointermove', (e) => {
      if (this.activePointer !== null && e.pointerId !== this.activePointer) return;
      const p = this.toLogical(e);
      this.pointer = p;
      this.ui.hover = this.ui.buttons.find((b) => !b.disabled && p.x >= b.hx && p.x <= b.hx + b.hw && p.y >= b.hy && p.y <= b.hy + b.hh)?.id || null;
      this.onPointerMove(p.x, p.y);
    });
    const up = (e) => {
      if (this.activePointer !== null && e.pointerId !== this.activePointer) return;
      this.activePointer = null;
      this.pointerDown = false;
      const p = this.toLogical(e);
      this.onPointerUp(p.x, p.y);
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    // iOS Safari:阻止页面橡皮筋滚动与双击缩放
    c.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    c.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => this.onKey(e));
    // 首次交互解锁音频(触屏需在 touchend/click 中恢复 AudioContext)
    const unlock = () => this.audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('touchend', unlock);
    window.addEventListener('click', unlock);
  }

  onPointerDown(x, y, touch = false) {
    const ui = this.ui;
    if (this.screen === 'menu') {
      if (!ui.hitTest(x, y, this) && this.colorGuideOpen) this.colorGuideOpen = false;
      return;
    }
    const s = this.session;
    if (!s) return;
    if (s.complete) {
      ui.hitTest(x, y, this);
      return;
    }
    if (this.shareOpen) {
      if (!ui.hitTest(x, y, this)) this.closeShare();
      return;
    }
    if (this.colorGuideOpen) {
      if (!ui.hitTest(x, y, this)) this.toggleColorGuide();
      return;
    }
    if (this.hintPanelOpen) {
      if (!ui.hitTest(x, y, this)) this.closeHintPanel();
      return;
    }
    if (ui.hitTest(x, y, this)) return;
    s.pointerDown(x, y, { touch });
  }
  onPointerMove(x, y) {
    if (this.screen === 'play' && this.session && !this.session.complete) this.session.pointerMove(x, y);
  }
  onPointerUp(x, y) {
    if (this.screen === 'play' && this.session && !this.session.complete) this.session.pointerUp(x, y);
  }

  onKey(e) {
    if (this.screen !== 'play' || !this.session) return;
    const s = this.session;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') {
      e.preventDefault();
      if (e.shiftKey) s.redoAction();
      else s.undoAction();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && k === 'y') {
      e.preventDefault();
      s.redoAction();
      return;
    }
    if (s.complete) return;
    if (k === 'r') {
      if (s.selected) s.rotateSelected(this.settings.step);
      return;
    }
    if (k === 'delete' || k === 'backspace') {
      s.removeSelected();
      return;
    }
    if (k === 'escape') {
      if (this.colorGuideOpen) this.colorGuideOpen = false;
      else if (this.hintPanelOpen) this.hintPanelOpen = false;
      else s.selected = null;
    }
  }

  // ---------- 主循环 ----------
  update(dt) {
    this.time += dt;
    if (this.screen === 'play' && this.session) this.session.update(dt);
    else this.audio.setHum(0, 0);
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    this.ui.buttons = [];
    drawBackground(ctx, this.pointer, this.time);
    if (this.screen === 'menu') {
      drawMenu(ctx, this.ui, this);
      if (this.colorGuideOpen) drawColorGuide(ctx, this.ui, this);
    } else if (this.session) {
      this.drawPlay(ctx);
    }
    drawToast(ctx, this);
    // 触屏设备竖屏时提示横过来
    if (this.touchInput && window.innerWidth < window.innerHeight) {
      ctx.fillStyle = 'rgba(2,6,23,0.85)';
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H / 2 - 80);
      const wob = Math.sin(this.time * 2) * 0.15;
      ctx.rotate(-0.5 + wob);
      ctx.strokeStyle = PAL.accent;
      ctx.lineWidth = 8;
      rr(ctx, -45, -70, 90, 140, 16);
      ctx.stroke();
      ctx.fillStyle = PAL.accent;
      ctx.beginPath();
      ctx.arc(0, 50, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(ctx, '请把设备横过来', W / 2, H / 2 + 90, 32, PAL.text, 'center', 800);
      text(ctx, '横屏才能看到完整的光路哦', W / 2, H / 2 + 134, 18, PAL.textDim, 'center', 600);
    }
  }

  drawPlay(ctx) {
    const s = this.session;
    const scene = s.scene;
    const t = this.time;

    drawGrid(ctx, scene, s.hover);

    // 提示二:虚线轮廓
    if (s.ghost) {
      const c = scene.cellCenter(s.ghost.x, s.ghost.y);
      ctx.save();
      ctx.strokeStyle = PAL.accent;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 20;
      rr(ctx, c.x - scene.cell / 2 + 6, c.y - scene.cell / 2 + 6, scene.cell - 12, scene.cell - 12, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4);
      drawPartIcon(ctx, s.ghost.type, s.ghost.color, c.x, c.y - 4, 64);
      ctx.restore();
    }
    // 无效放置红色闪烁
    if (s.invalid && s.invalid.until > s.time) {
      const { x, y } = s.invalid;
      ctx.save();
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(s.time * 40);
      ctx.strokeStyle = PAL.invalid;
      ctx.lineWidth = 5;
      ctx.strokeRect(scene.originX + x * scene.cell + 2, scene.originY + y * scene.cell + 2, scene.cell - 4, scene.cell - 4);
      ctx.restore();
    } else if (s.invalid && s.invalid.until <= s.time) s.invalid = null;

    // 石墙
    // 石墙 / 花朵 / 光源(沙盒中它们也是元件,拖拽中的由下方拖拽层绘制)
    for (const w of scene.walls) if (!w.floating) drawWall(ctx, w, scene.cell, scene.originX, scene.originY);
    for (const tg of scene.targets) if (!tg.floating) drawTarget(ctx, tg, t, scene.cell);
    for (const e of scene.emitters) if (!e.floating) drawEmitter(ctx, e, t, scene.cell);

    // 元件(拖拽中的最后画)
    const litSplitters = new Set(
      scene.traceResult.joints
        .filter((j) => j.kind === 'splitter')
        .map((j) => scene.parts.find((q) => q.type === 'splitter' && Math.abs(q.cx - j.x) < scene.cell * 0.4 && Math.abs(q.cy - j.y) < scene.cell * 0.4)?.id)
    );
    const drawPart = (p, scale = 1) => {
      if (p.type === 'mirror') drawMirror(ctx, p, scene.cell, scale, p.ghost);
      else if (p.type === 'splitter') drawSplitter(ctx, p, scene.cell, scale, litSplitters.has(p.id), p.ghost);
      else if (p.type === 'filter') drawFilter(ctx, p, scene.cell, scale, p.ghost);
      else if (p.type === 'emitter') drawEmitter(ctx, p, t, scene.cell, scale);
      else if (p.type === 'target') drawTarget(ctx, p, t, scene.cell, scale);
      else if (p.type === 'wall') drawWall(ctx, p, scene.cell, scene.originX, scene.originY);
    };
    const drag = s.drag?.moved ? s.drag.part : null;
    for (const p of scene.parts) {
      if (p === drag || p.type === 'emitter' || p.type === 'target' || p.type === 'wall') continue;
      ctx.save();
      if (p.shake > 0) ctx.translate(Math.sin(p.shake * 60) * 5, 0);
      const land = p.landAnim > 0 ? 1 + 0.1 * Math.sin(((0.2 - p.landAnim) / 0.2) * Math.PI * 2) * (p.landAnim / 0.2) : 1;
      drawPart(p, land);
      if (p === s.selected) {
        ctx.strokeStyle = PAL.accent;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.8;
        ctx.strokeRect(p.cx - scene.cell / 2 + 3, p.cy - scene.cell / 2 + 3, scene.cell - 6, scene.cell - 6);
      }
      ctx.restore();
    }

    // 光束(渲染顺序:元件之后)
    if (!s.complete || s.completeTime < 2.5) drawBeams(ctx, scene.traceResult, W, H, t);

    // 拖拽中的元件:放大 1.1 + 投影加深
    if (drag) {
      ctx.save();
      ctx.fillStyle = 'rgba(2,6,23,0.55)';
      ctx.beginPath();
      ctx.ellipse(drag.cx, drag.cy + scene.cell * 0.3, scene.cell * 0.32, scene.cell * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      drawPart(drag, 1.1);
      ctx.restore();
    }

    s.particles.draw(ctx);
    drawVignette(ctx);

    // UI
    drawTopBar(ctx, this.ui, this, s);
    drawInventory(ctx, this.ui, this, s);
    if (s.selected && !s.complete && !s.drag?.moved) drawRing(ctx, this.ui, this, s);
    if (this.shareOpen && s.sandbox) drawSharePanel(ctx, this.ui, this);
    if (this.hintPanelOpen && !s.sandbox) drawHintPanel(ctx, this.ui, this, s);
    if (this.colorGuideOpen) drawColorGuide(ctx, this.ui, this);
    if (s.complete) drawComplete(ctx, this.ui, this, s);

    // 性能调试(按 P 切换)
    if (this.showPerf) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(8, 700, 260, 18);
      text(ctx, `rays ${scene.traceResult.rayCount} trace ${scene.traceMs.toFixed(2)}ms fps ${this.fps.toFixed(0)}`, 16, 709, 13, '#4ade80', 'left', 500);
    }
  }
}

function fatal(err) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = 1280;
  canvas.height = 720;
  canvas.style.width = '100vw';
  canvas.style.height = 'auto';
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ff3366';
  ctx.font = '20px monospace';
  const msg = [String(err && err.message ? `${err.name}: ${err.message}` : err), ...String(err && err.stack ? err.stack : '').split('\n')].slice(0, 18);
  msg.forEach((line, i) => ctx.fillText(line.slice(0, 120), 20, 40 + i * 26));
  console.error(err);
}

try {
  const canvas = document.getElementById('game');
  const app = new App(canvas);
  window.__lpm = app; // 便于调试
  // 调试:直接打开某关,如 index.html?level=3
  // 分享链接:#s=LPM1.xxx 直接打开沙盒
  const shared = extractCode(decodeURIComponent(location.hash || ''));
  if (shared) {
    app.startSandbox(shared);
    if (new URLSearchParams(location.search).get('ui') === 'share') app.shareOpen = true; // 调试
  }
  const lvl = parseInt(new URLSearchParams(location.search).get('level'), 10);
  if (lvl) {
    app.startLevel(lvl);
    if (new URLSearchParams(location.search).get('solve')) {
      // 调试:直接摆好官方解法
      const s = app.session;
      for (const q of s.level.solution) s.scene.addPart(q.type, q.x, q.y, q.angle, q.color);
    }
    const ff = parseFloat(new URLSearchParams(location.search).get('ff') || '0');
    for (let i = 0; i < ff * 60; i++) app.session.update(1 / 60); // 调试:快进模拟
    const sel = parseInt(new URLSearchParams(location.search).get('select') || '0', 10);
    if (sel) app.session.selected = app.session.scene.parts[sel - 1] || null; // 调试:选中第 N 个元件显示旋转圆环
    const uiParam = new URLSearchParams(location.search).get('ui'); // 调试:guide|hints
    if (uiParam === 'guide') app.colorGuideOpen = true;
    if (uiParam === 'hints') app.hintPanelOpen = true;
    if (uiParam === 'share' && app.session?.sandbox) app.shareOpen = true;
  }
  app.update(0);
  app.draw(); // 加载时同步绘制首帧
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'p') app.showPerf = !app.showPerf;
  });

  let last = performance.now();
  let fpsAcc = 0;
  let fpsN = 0;
  function frame(now) {
    try {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      fpsAcc += dt;
      fpsN++;
      if (fpsAcc > 0.5) {
        app.fps = fpsN / fpsAcc;
        fpsAcc = 0;
        fpsN = 0;
      }
      app.update(dt);
      app.draw();
    } catch (err) {
      fatal(err);
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} catch (err) {
  fatal(err);
}
