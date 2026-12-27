// 游戏控制器：DOM UI、输入、Tick 循环、进度存储。逻辑全部在 core/ 中，本文件只做编排。
import { createLevelState, placePart, rotatePart, removePart, startRun, stopRun, step, serializeLayout, restoreLayout, canPlace, computeStars, starSummary, countPlayerParts } from '../core/engine.js';
import { LEVELS, getLevel } from '../core/levels.js';
import { PART_DEFS, findRecipe } from '../core/parts.js';
import { rotateCW, DIRS } from '../core/constants.js';
import { Renderer } from '../render/renderer.js';
import { Sfx } from '../audio/sfx.js';
import { TICK_MS } from '../core/constants.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
};
const $ = (id) => document.getElementById(id);

export class App {
  constructor() {
    this.sfx = new Sfx();
    this.settings = store.get('lbf.settings', { sound: true, speed: 1, view: 'flat' });
    this.sfx.enabled = this.settings.sound;
    this.renderer = new Renderer($('board'));
    this.renderer.mode = this.settings.view === 'iso' ? 'iso' : 'flat';
    this.state = null;
    this.history = [];
    this.redoStack = [];
    this.tool = 'select';
    this.placeDir = 'right';
    this.speed = this.settings.speed || 1;
    this.tickMs = TICK_MS / this.speed;
    this.nextTickAt = 0;
    this.hover = null;
    this.drag = null;
    this.longPress = null;
    this.orderMoods = [];
    this.modalOpen = false;
    this.bounceStop = false;
    this.bindUI();
    // 支持 #level=N 直接进入（开发调试 / 分享链接）
    const m = location.hash.match(/level=(\d+)/);
    if (m && getLevel(Number(m[1]))) this.loadLevel(Number(m[1]));
    else this.showLevelSelect();
    requestAnimationFrame(this.loop.bind(this));
  }

  // ----------------------------------------------------------------- 选关 / 存档
  showLevelSelect() {
    this.state = null;
    $('level-select').classList.add('show');
    $('app').style.visibility = 'hidden';
    const grid = $('level-grid');
    grid.innerHTML = '';
    let total = 0;
    LEVELS.forEach((lv, i) => {
      const rec = store.get(`lbf.levels.${lv.levelId}`, null);
      total += rec?.stars || 0;
      const unlocked = i === 0 || (store.get(`lbf.levels.${LEVELS[i - 1].levelId}`, null)?.stars ?? 0) >= 1;
      const el = document.createElement('button');
      el.className = 'level-card' + (unlocked ? '' : ' locked');
      el.innerHTML = `<div class="num">${lv.levelId}</div><div class="name">${lv.title}</div><div class="st">${'★'.repeat(rec?.stars || 0)}${'☆'.repeat(3 - (rec?.stars || 0))}</div>`;
      if (unlocked) el.addEventListener('click', () => { this.sfx.ensure(); this.loadLevel(lv.levelId); });
      grid.appendChild(el);
    });
    $('total-stars').textContent = `★ ${total}`;
    store.set('lbf.profile', { stars: total, unlocked: Math.max(...LEVELS.filter((l, i) => i === 0 || (store.get(`lbf.levels.${LEVELS[i - 1].levelId}`, null)?.stars ?? 0) >= 1).map((l) => l.levelId)) });
  }

  loadLevel(id) {
    const level = getLevel(id);
    this.state = createLevelState(level);
    this.history = [];
    this.redoStack = [];
    this.tool = level.availableTools[0] === 'conveyor' ? 'conveyor' : 'select';
    this.placeDir = 'right';
    this.orderMoods = level.orders.map(() => ({ mood: 'idle', until: 0 }));
    this.modalOpen = false;
    $('modal').classList.remove('show');
    $('level-select').classList.remove('show');
    $('app').style.visibility = 'visible';
    const saved = store.get(`lbf.layouts.${id}`, null);
    if (Array.isArray(saved)) restoreLayout(this.state, saved);
    $('level-title').textContent = `第 ${id} 关 · ${level.title}`;
    $('level-hint').textContent = level.hint || '';
    this.renderTools();
    this.renderOrders();
    this.updateHud();
    this.updateControls();
    this.renderer.prev.clear();
    this.renderer.cur.clear();
    this.renderer.effects = [];
    this.renderer.onTick(this.state, [], this.tickMs);
    this.resize();
    if (level.levelId === 1 && countPlayerParts(this.state) === 0) {
      const b = document.querySelector('.tool[data-tool="conveyor"]');
      if (b) b.classList.add('pulse');
    }
  }

  saveProgress() {
    const s = this.state;
    const id = s.level.levelId;
    const stars = computeStars(s);
    const sum = starSummary(s);
    const prev = store.get(`lbf.levels.${id}`, null) || { stars: 0 };
    const next = {
      stars: Math.max(prev.stars, stars),
      bestParts: prev.bestParts == null ? sum.parts : Math.min(prev.bestParts, sum.parts),
      bestWasted: prev.bestWasted == null ? sum.wasted : Math.min(prev.bestWasted, sum.wasted),
    };
    store.set(`lbf.levels.${id}`, next);
    store.set(`lbf.layouts.${id}`, serializeLayout(s));
  }

  // ----------------------------------------------------------------- UI 构建
  renderTools() {
    const box = $('tools');
    box.innerHTML = '';
    const mk = (key, label, icon, extraClass = '') => {
      const b = document.createElement('button');
      b.className = 'tool' + (this.tool === key ? ' active' : '') + (extraClass ? ' ' + extraClass : '');
      b.dataset.tool = key;
      b.innerHTML = `<span class="ic">${icon}</span><span>${label}</span>`;
      b.addEventListener('click', () => this.selectTool(key));
      box.appendChild(b);
      return b;
    };
    mk('select', '选择', '👆');
    for (const t of this.state.level.availableTools) mk(t, PART_DEFS[t].name, PART_DEFS[t].icon);
    mk('eraser', '橡皮擦', '🧽');
  }

  selectTool(key) {
    this.tool = key;
    this.sfx.ensure();
    this.sfx.rotate();
    document.querySelectorAll('.tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === key));
    document.querySelector('.tool[data-tool="conveyor"]')?.classList.remove('pulse');
  }

  renderOrders() {
    const box = $('orders');
    box.innerHTML = '';
    this.state.orders.forEach((o, i) => {
      const card = document.createElement('div');
      card.className = 'order';
      card.innerHTML = `<canvas class="monster" width="88" height="88"></canvas><div class="recipe"><canvas width="88" height="88"></canvas></div><div class="count"><span class="n">0</span><small>/${o.count}</small></div>`;
      const recipeName = findRecipe(o.recipe)?.name || '目标';
      card.title = `${recipeName}`;
      this.renderer.drawOrderIcon(card.querySelector('.recipe canvas'), o.recipe);
      box.appendChild(card);
    });
    this.updateOrders();
  }

  updateOrders() {
    if (!this.state) return;
    const cards = $('orders').children;
    this.state.orders.forEach((o, i) => {
      const card = cards[i];
      if (!card) return;
      card.classList.toggle('done', o.delivered >= o.count);
      const n = card.querySelector('.n');
      if (n.textContent !== String(o.delivered)) { n.textContent = o.delivered; n.animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 300 }); }
    });
  }

  updateHud() {
    if (!this.state) return;
    const sum = starSummary(this.state);
    const partsOk = sum.parts <= sum.partsLimit;
    $('hud').innerHTML = `<span>零件 <b class="${partsOk ? 'ok' : 'bad'}">${sum.parts}</b>/${sum.partsLimit}</span><span>浪费 <b class="${sum.wasted <= sum.wastedLimit ? 'ok' : 'bad'}">${sum.wasted}</b>/${sum.wastedLimit}</span>`;
  }

  updateControls() {
    const running = this.state.phase === 'RUNNING';
    $('btn-start').style.display = running ? 'none' : '';
    $('btn-stop').style.display = running ? '' : 'none';
    $('btn-start').disabled = this.state.phase === 'STALLED' || this.state.phase === 'VICTORY';
    for (const b of ['btn-undo', 'btn-redo', 'btn-rotate']) $(b).disabled = running;
    $('btn-undo').disabled = running || !this.history.length;
    $('btn-redo').disabled = running || !this.redoStack.length;
    document.querySelectorAll('.tool').forEach((b) => (b.disabled = running));
  }

  toast(msg, ms = 1600) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }

  showModal(html) {
    this.modalOpen = true;
    $('modal-body').innerHTML = html;
    $('modal').classList.add('show');
  }
  hideModal() { this.modalOpen = false; $('modal').classList.remove('show'); }

  // ----------------------------------------------------------------- 编辑
  snapshot() { return JSON.stringify(serializeLayout(this.state)); }
  pushHistory(before) {
    if (before === this.snapshot()) return false;
    this.history.push(before);
    if (this.history.length > 30) this.history.shift();
    this.redoStack = [];
    this.updateHud();
    this.updateControls();
    return true;
  }
  undo() {
    if (!this.history.length || this.state.phase === 'RUNNING') return;
    this.redoStack.push(this.snapshot());
    restoreLayout(this.state, JSON.parse(this.history.pop()));
    this.sfx.rotate();
    this.updateHud(); this.updateControls();
  }
  redo() {
    if (!this.redoStack.length || this.state.phase === 'RUNNING') return;
    this.history.push(this.snapshot());
    restoreLayout(this.state, JSON.parse(this.redoStack.pop()));
    this.sfx.rotate();
    this.updateHud(); this.updateControls();
  }

  editGuard() {
    if (this.state.phase === 'RUNNING') {
      this.toast('先停下来再修改');
      const b = $('btn-stop');
      b.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 400 });
      return true;
    }
    if (this.state.phase === 'VICTORY' || this.state.phase === 'STALLED') { this.toast('先点"返回修改"再编辑'); return true; }
    return false;
  }

  dirBetween(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
    return dy >= 0 ? 'down' : 'up';
  }

  onPointerDown(ev) {
    if (!this.state || this.modalOpen) return;
    ev.preventDefault();
    this.sfx.ensure();
    const cell = this.renderer.cellFromEvent(this.state, ev);
    this.hover = cell;
    if (this.state.phase === 'RUNNING') { this.toast('运行中不能编辑，点 ■ 停止'); return; }
    if (this.editGuard()) return;
    const before = this.snapshot();
    const part = this.state.parts.get(`${cell.x},${cell.y}`);
    if (ev.button === 2) { this.eraseAt(cell, part); this.pushHistory(before); return; }
    const tool = this.tool;
    if (tool === 'select') {
      if (part && PART_DEFS[part.type].placeable) { rotatePart(this.state, cell.x, cell.y); this.sfx.rotate(); this.pushHistory(before); }
      else if (part) this.toast('这是固定零件，不能旋转');
      this.drag = { mode: 'none' };
      return;
    }
    if (tool === 'eraser') { this.eraseAt(cell, part); this.drag = { mode: 'erase', before }; this.pushHistory(before); return; }
    // 放置零件
    if (tool === 'conveyor') {
      this.placeAt(cell, this.placeDir);
      this.drag = { mode: 'paint', before, last: cell, placed: new Set([`${cell.x},${cell.y}`]) };
      // 整次拖拽只在 pointerup 时记一次撤销
    } else {
      this.placeAt(cell, this.placeDir);
      this.drag = { mode: 'none', before };
      this.pushHistory(before);
    }
    // 触屏长按删除
    if (ev.pointerType === 'touch') {
      this.longPress = { cell, timer: setTimeout(() => { if (this.longPress) { const p = this.state.parts.get(`${cell.x},${cell.y}`); if (p && PART_DEFS[p.type].placeable) { this.eraseAt(cell, p); this.pushHistory(before); if (this.drag) this.drag.before = this.snapshot(); } } this.longPress = null; }, 500) };
    }
  }

  placeAt(cell, dir) {
    if (!canPlace(this.state, cell.x, cell.y, this.tool)) return false;
    placePart(this.state, cell.x, cell.y, this.tool, dir);
    this.sfx.place();
    return true;
  }

  eraseAt(cell, part) {
    if (part && PART_DEFS[part.type].placeable) { removePart(this.state, cell.x, cell.y); this.sfx.erase(); return true; }
    if (part) this.toast('固定零件不能删除');
    return false;
  }

  onPointerMove(ev) {
    if (!this.state || this.modalOpen) return;
    const cell = this.renderer.cellFromEvent(this.state, ev);
    if (this.longPress && (cell.x !== this.longPress.cell.x || cell.y !== this.longPress.cell.y)) { clearTimeout(this.longPress.timer); this.longPress = null; }
    if (this.hover && this.hover.x === cell.x && this.hover.y === cell.y) return;
    this.hover = cell;
    if (!this.drag || this.state.phase !== 'EDIT') return;
    const d = this.drag;
    if (d.mode === 'erase') { const p = this.state.parts.get(`${cell.x},${cell.y}`); if (p) this.eraseAt(cell, p); }
    else if (d.mode === 'paint') {
      const k = `${cell.x},${cell.y}`;
      if (d.placed.has(k)) { d.last = cell; return; }
      const dir = this.dirBetween(d.last, cell);
      // 拖拽路径自动转向：上一格朝向当前格
      const prevKey = `${d.last.x},${d.last.y}`;
      const prevPart = this.state.parts.get(prevKey);
      if (prevPart && prevPart.type === 'conveyor' && d.placed.has(prevKey)) prevPart.dir = dir;
      if (canPlace(this.state, cell.x, cell.y, 'conveyor')) { placePart(this.state, cell.x, cell.y, 'conveyor', dir); this.sfx.place(); }
      const cur = this.state.parts.get(k);
      if (cur && cur.type === 'conveyor') { cur.dir = dir; d.placed.add(k); }
      d.last = cell;
    }
  }

  onPointerUp() {
    if (this.longPress) { clearTimeout(this.longPress.timer); this.longPress = null; }
    if (this.drag && this.drag.mode === 'paint') this.pushHistory(this.drag.before);
    this.drag = null;
    this.updateHud();
    this.updateControls();
  }

  // ----------------------------------------------------------------- 运行
  start() {
    if (!this.state || this.state.phase === 'RUNNING') return;
    this.sfx.ensure();
    startRun(this.state);
    this.tickMs = TICK_MS / this.speed;
    this.nextTickAt = performance.now() + this.tickMs;
    this.renderer.prev.clear(); this.renderer.cur.clear(); this.renderer.effects = []; this.renderer.particles = [];
    this.renderer.onTick(this.state, [], this.tickMs);
    this.orderMoods.forEach((m) => (m.mood = 'idle'));
    this.sfx.start();
    this.updateControls(); this.updateOrders();
    this.toast('流水线开动啦！');
  }

  stop() {
    if (!this.state || this.state.phase === 'EDIT') return;
    stopRun(this.state);
    this.renderer.onTick(this.state, [], this.tickMs);
    this.sfx.stop();
    this.hideModal();
    this.updateControls(); this.updateOrders();
    this.toast('已停止，布局已保留，继续修改吧');
  }

  loop(now) {
    requestAnimationFrame(this.loop.bind(this));
    if (!this.state) return;
    if (this.state.phase === 'RUNNING') {
      let guard = 0;
      while (now >= this.nextTickAt && this.state.phase === 'RUNNING' && guard++ < 10) {
        const evs = step(this.state);
        this.renderer.onTick(this.state, evs, this.tickMs);
        this.handleEvents(evs);
        this.nextTickAt += this.tickMs;
      }
      if (this.state.phase !== 'RUNNING') this.updateControls();
    }
    this.resizeIfNeeded();
    const view = {
      hover: this.hover,
      selectedTool: this.tool,
      ghost: this.state.phase === 'EDIT' && this.hover ? this.ghostAt(this.hover) : null,
      hints: this.state.level.ghostHints,
    };
    this.renderer.draw(this.state, view, now);
    this.drawMonsters(now);
  }

  ghostAt(cell) {
    if (this.tool === 'select') return null;
    if (this.tool === 'eraser') return { type: 'eraser', x: cell.x, y: cell.y };
    return { type: this.tool, dir: this.placeDir, x: cell.x, y: cell.y, valid: canPlace(this.state, cell.x, cell.y, this.tool) };
  }

  drawMonsters(now) {
    const cards = $('orders').children;
    this.state.orders.forEach((o, i) => {
      const cv = cards[i]?.querySelector('canvas.monster');
      if (!cv) return;
      const m = this.orderMoods[i];
      let mood = m.mood;
      if (mood !== 'idle' && now > m.until) { m.mood = 'idle'; mood = 'idle'; }
      if (o.delivered >= o.count) mood = 'happy';
      this.renderer.drawMonsterIcon(cv, o.customer, mood, now);
    });
  }

  handleEvents(evs) {
    for (const e of evs) {
      switch (e.type) {
        case 'cooked': if (!e.burnt) this.sfx.ding(); break;
        case 'sliced': this.sfx.slice(); break;
        case 'sauced': this.sfx.sauce(); break;
        case 'pop': this.sfx.pop(); break;
        case 'assemble': if (e.weird) this.sfx.pop(); else this.sfx.assemble(); break;
        case 'deliver':
          if (e.ok) { this.sfx.deliver(); this.orderMoods[e.index] && (this.orderMoods[e.index].mood = 'happy', this.orderMoods[e.index].until = performance.now() + 1200); }
          else { this.sfx.reject(); this.orderMoods[e.index] && (this.orderMoods[e.index].mood = 'tongue', this.orderMoods[e.index].until = performance.now() + 1200); }
          this.updateOrders();
          break;
        case 'victory': this.onVictory(); break;
        case 'stall': this.onStall(e.reason); break;
      }
    }
    this.updateHud();
  }

  onVictory() {
    const s = this.state;
    this.sfx.victory();
    const stars = computeStars(s);
    const sum = starSummary(s);
    const prev = store.get(`lbf.levels.${s.level.levelId}`, null);
    const best = stars > (prev?.stars || 0);
    this.saveProgress();
    const nextLevel = getLevel(s.level.levelId + 1);
    const starHtml = [1, 2, 3].map((i) => `<span class="s" style="animation-delay:${i * 0.2}s">${i <= stars ? '★' : '☆'}</span>`).join('');
    this.showModal(`
      <h2>过关啦！</h2>
      <div class="stars">${starHtml}</div>
      ${best ? '<p>新纪录！</p>' : `<p>最好成绩：${'★'.repeat(prev?.stars || 0)}</p>`}
      <div class="stats"><span>零件 ${sum.parts}/${sum.partsLimit}</span><span>浪费 ${sum.wasted}/${sum.wastedLimit}</span></div>
      <div class="btns">
        <button class="ctrl" data-act="edit">↺ 再改改</button>
        ${nextLevel ? '<button class="ctrl primary" data-act="next">下一关 ▶</button>' : '<button class="ctrl primary" data-act="levels">选关</button>'}
      </div>`);
  }

  onStall(reason) {
    this.sfx.stall();
    const msg = reason === 'budget' ? '原料用完啦，调整一下流水线吧' : '流水线堵住啦，看看感叹号在哪里';
    this.showModal(`
      <h2>停下来休息一下</h2>
      <p>${msg}<br/>布局已经保留，改一改再试试！</p>
      <div class="btns">
        <button class="ctrl primary" data-act="edit">🔧 调整流水线</button>
        <button class="ctrl" data-act="retry">▶ 再试一次</button>
      </div>`);
  }

  // ----------------------------------------------------------------- 绑定
  bindUI() {
    const canvas = $('board');
    canvas.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    canvas.addEventListener('pointermove', (e) => this.onPointerMove(e));
    canvas.addEventListener('pointerup', () => this.onPointerUp());
    canvas.addEventListener('pointerleave', () => { this.hover = null; this.onPointerUp(); });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    $('btn-start').addEventListener('click', () => this.start());
    $('btn-stop').addEventListener('click', () => this.stop());
    $('btn-undo').addEventListener('click', () => this.undo());
    $('btn-redo').addEventListener('click', () => this.redo());
    $('btn-rotate').addEventListener('click', () => { this.placeDir = rotateCW(this.placeDir); this.sfx.rotate(); });
    const viewBtn = $('btn-view');
    const syncView = () => { viewBtn.classList.toggle('on', this.renderer.mode === 'iso'); viewBtn.textContent = this.renderer.mode === 'iso' ? '2D' : '2.5D'; };
    viewBtn.addEventListener('click', () => { this.renderer.mode = this.renderer.mode === 'iso' ? 'flat' : 'iso'; this.settings.view = this.renderer.mode; store.set('lbf.settings', this.settings); this._lastSize = null; this.resize(); this.sfx.rotate(); syncView(); });
    syncView();
    $('btn-back').addEventListener('click', () => { this.sfx.stop(); this.showLevelSelect(); });
    $('speed').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      this.speed = Number(b.dataset.speed);
      this.settings.speed = this.speed; store.set('lbf.settings', this.settings);
      this.tickMs = TICK_MS / this.speed;
      this.nextTickAt = Math.min(this.nextTickAt, performance.now() + this.tickMs);
      $('speed').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      this.sfx.rotate();
    }));
    $('speed').querySelectorAll('button').forEach((x) => x.classList.toggle('on', Number(x.dataset.speed) === this.speed));
    $('modal').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (!act) return;
      this.sfx.ensure();
      if (act === 'edit') this.stop();
      else if (act === 'retry') { this.hideModal(); this.start(); }
      else if (act === 'next') this.loadLevel(this.state.level.levelId + 1);
      else if (act === 'levels') { this.sfx.stop(); this.showLevelSelect(); }
    });
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (e) => {
      if (!this.state) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? this.redo() : this.undo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); this.redo(); return; }
      if (this.modalOpen) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('modal').querySelector('[data-act="edit"], [data-act="next"]')?.click(); } return; }
      const k = e.key;
      if (k === ' ') { e.preventDefault(); this.state.phase === 'RUNNING' ? this.stop() : this.start(); }
      else if (k === 'r' || k === 'R') { this.placeDir = rotateCW(this.placeDir); this.sfx.rotate(); }
      else if (k === 'Escape') this.selectTool('select');
      else if (k === 'Delete' || k === 'Backspace') {
        if (this.hover && this.state.phase === 'EDIT') { const before = this.snapshot(); const p = this.state.parts.get(`${this.hover.x},${this.hover.y}`); if (p && PART_DEFS[p.type].placeable) { this.eraseAt(this.hover, p); this.pushHistory(before); } }
      } else if (k >= '1' && k <= '9') {
        const tools = ['select', ...this.state.level.availableTools, 'eraser'];
        if (tools[Number(k) - 1]) this.selectTool(tools[Number(k) - 1]);
      }
    });
  }

  resizeIfNeeded() {
    const stage = $('stage');
    const w = stage.clientWidth - 16, h = stage.clientHeight - 16;
    if (this._lastSize && this._lastSize.w === w && this._lastSize.h === h) return;
    this._lastSize = { w, h };
    this.resize();
  }
  resize() {
    if (!this.state) return;
    const stage = $('stage');
    this.renderer.resize(this.state, Math.max(100, stage.clientWidth - 16), Math.max(100, stage.clientHeight - 16));
  }
}

export { DIRS };
