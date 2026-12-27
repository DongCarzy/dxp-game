// Canvas 渲染层：Tick 之间对食材坐标做线性插值；逻辑层完全不依赖这里。
import { T, C, drawGround, drawPart, drawItem, drawIngredientIcon, drawMonster, drawAssemblerLayers, drawSmoke } from './art.js';
import { itemPositions } from '../core/engine.js';
import { PART_DEFS } from '../core/parts.js';
import { drawIsoBoard, isoBoardSize, isoCellFromEvent } from './iso.js';

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.prev = new Map();
    this.cur = new Map();
    this.effects = [];
    this.particles = [];
    this.tickStart = performance.now();
    this.tickMs = 500;
    this.scale = 1;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.mode = 'flat'; // flat | iso
  }

  resize(state, availW, availH) {
    const { w, h } = this.mode === 'iso' ? isoBoardSize(state) : { w: state.cols * T, h: state.rows * T };
    const scale = Math.max(0.5, Math.min(availW / w, availH / h));
    this.scale = scale;
    const cssW = Math.floor(w * scale), cssH = Math.floor(h * scale);
    if (this.canvas.width !== Math.floor(cssW * this.dpr) || this.canvas.height !== Math.floor(cssH * this.dpr)) {
      this.canvas.width = Math.floor(cssW * this.dpr);
      this.canvas.height = Math.floor(cssH * this.dpr);
    }
    this.canvas.style.width = cssW + 'px';
    this.canvas.style.height = cssH + 'px';
  }

  cellFromEvent(state, ev) {
    if (this.mode === 'iso') return isoCellFromEvent(state, this, ev, this.canvas);
    const rect = this.canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / this.scale / T;
    const y = (ev.clientY - rect.top) / this.scale / T;
    return { x: Math.floor(x), y: Math.floor(y) };
  }

  /** 每次 Tick 后调用：记录位置快照并生成特效 */
  onTick(state, events, tickMs) {
    this.prev = this.cur;
    this.cur = new Map();
    for (const p of itemPositions(state)) this.cur.set(p.item.id, p);
    this.tickStart = performance.now();
    this.tickMs = tickMs;
    for (const e of events) this.handleEvent(state, e);
    // 消失的物品（无事件）做缩小淡出
    for (const [id, p] of this.prev) {
      if (!this.cur.has(id) && !this.effects.some((f) => f.itemId === id)) this.addEffect({ type: 'vanish', itemId: id, x: p.x, y: p.y, t0: performance.now(), item: p.item });
    }
  }

  handleEvent(state, e) {
    const now = performance.now();
    const at = (x, y) => ({ gx: x + 0.5, gy: y + 0.5 });
    switch (e.type) {
      case 'deliver': {
        const p = this.prev.get(e.itemId);
        if (p) this.addEffect({ type: e.ok ? 'fly' : 'reject', itemId: e.itemId, x: p.x, y: p.y, t0: now, item: p.item, index: e.index });
        if (e.ok) this.burst(at(e.x, e.y), C.arrow, 14, 'star');
        else this.burst(at(e.x, e.y), C.gray, 10, 'puff');
        break;
      }
      case 'pop': this.burst(at(e.x, e.y), C.burnt, 8, 'puff'); break;
      case 'trash': { const p = this.prev.get(e.itemId); if (p) this.addEffect({ type: 'vanish', itemId: e.itemId, x: p.x, y: p.y, t0: now, item: p.item, gray: true }); this.burst(at(e.x, e.y), C.gray, 8, 'puff'); break; }
      case 'assemble': {
        const col = e.weird ? C.gray : C.arrow;
        this.burst(at(e.x, e.y), col, e.weird ? 6 : 12, 'star');
        this.addEffect({ type: 'ring', x: e.x, y: e.y, t0: now });
        break;
      }
      case 'cooked': this.burst(at(e.x, e.y), e.burnt ? C.gray : C.ovenGlow, 8, 'flame'); break;
      case 'sliced': this.burst(at(e.x, e.y), C.lettuce, 6, 'spark'); break;
      case 'sauced': this.burst(at(e.x, e.y), C.sauceDrop, 6, 'spark'); break;
      case 'spawn': this.addEffect({ type: 'pop-in', itemId: e.item.id, t0: now }); break;
      case 'victory': this.addEffect({ type: 'confetti', t0: now }); break;
    }
  }

  addEffect(f) { this.effects.push(f); }
  burst(at, color, n, kind) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 90;
      this.particles.push({ gx: at.gx, gy: at.gy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 600 + Math.random() * 300, born: performance.now(), color, kind, size: 3 + Math.random() * 3 });
    }
  }
  /** 把格子坐标交给投影函数得到屏幕坐标后的粒子绘制（flat 与 iso 共用） */
  drawParticlesAt(ctx, now, projectCell) {
    this.effects = this.effects.filter((f) => now - f.t0 < 700);
    for (const f of this.effects) {
      const k = Math.min(1, (now - f.t0) / 600);
      const pp = projectCell(f.x, f.y);
      if (f.type === 'vanish') { ctx.save(); ctx.globalAlpha = 1 - k; drawItem(ctx, f.item, pp.x, pp.y, 15 * (1 - k * 0.6), false, now); ctx.restore(); }
      else if (f.type === 'fly') {
        const x = pp.x + (0 - pp.x) * k * 0.5, y = pp.y + (-260 - pp.y) * k;
        ctx.save(); ctx.globalAlpha = 1 - k * 0.6; drawItem(ctx, f.item, x, y, 15 * (1 + 0.3 * Math.sin(k * Math.PI)), false, now); ctx.restore();
      }
      else if (f.type === 'ring') { ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = C.arrow; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pp.x, pp.y, 10 + k * 30, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    }
    this.particles = this.particles.filter((p) => now - p.born < p.life);
    for (const p of this.particles) {
      const k = (now - p.born) / p.life;
      const base = projectCell(p.gx, p.gy);
      const x = base.x + p.vx * k, y = base.y + p.vy * k + 120 * k * k;
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
      if (p.kind === 'star') { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; const a2 = a + Math.PI / 5; ctx.lineTo(x + Math.cos(a) * p.size, y + Math.sin(a) * p.size); ctx.lineTo(x + Math.cos(a2) * p.size * 0.5, y + Math.sin(a2) * p.size * 0.5); } ctx.closePath(); ctx.fill(); }
      else if (p.kind === 'flame') { ctx.beginPath(); ctx.moveTo(x, y - p.size * 2); ctx.quadraticCurveTo(x + p.size, y, x, y + p.size); ctx.quadraticCurveTo(x - p.size, y, x, y - p.size * 2); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(x, y, p.size * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  }

  drawBlockedBubble(ctx, cx, cy) {
    ctx.save();
    ctx.fillStyle = C.blocked; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 3, cy + 12); ctx.lineTo(cx, cy + 17); ctx.lineTo(cx + 3, cy + 12); ctx.fill();
    ctx.fillStyle = C.white; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', cx, cy + 1);
    ctx.restore();
  }

  /** 主绘制。view: { hover, ghost, hints, selectedTool, time } */
  draw(state, view, now) {
    const ctx = this.ctx;
    const t = Math.min(1, (now - this.tickStart) / this.tickMs);
    const lt = ease(t);
    if (this.mode === 'iso') { drawIsoBoard(this, state, view, now, lt); return; }
    ctx.setTransform(this.dpr * this.scale, 0, 0, this.dpr * this.scale, 0, 0);
    ctx.clearRect(0, 0, state.cols * T, state.rows * T);
    drawGround(ctx, state.cols, state.rows);

    // 教学幽灵提示
    if (view.hints && state.phase === 'EDIT') {
      for (const h of view.hints) {
        if (state.parts.has(`${h.x},${h.y}`)) continue;
        ctx.save(); ctx.globalAlpha = 0.38;
        drawPart(ctx, { type: h.type, x: h.x, y: h.y, dir: h.dir, produced: 0, budget: 1, layers: [], item: 'bun' }, { tick: 0, t: 0, time: now });
        ctx.restore();
      }
    }

    // 零件：先传送带类，再其他
    const parts = [...state.parts.values()].sort((a, b) => (a.type === 'conveyor' ? 0 : 1) - (b.type === 'conveyor' ? 0 : 1));
    for (const p of parts) drawPart(ctx, p, { tick: state.tick, t: lt, running: state.phase === 'RUNNING', time: now, hover: view.hover && view.hover.x === p.x && view.hover.y === p.y });

    // 物品（插值）
    const running = state.phase === 'RUNNING';
    for (const [id, p] of this.cur) {
      const from = this.prev.get(id) || p;
      const moving = from.x !== p.x || from.y !== p.y;
      const ix = running && moving ? from.x + (p.x - from.x) * lt : p.x;
      const iy = running && moving ? from.y + (p.y - from.y) * lt : p.y;
      let px = ix * T + T / 2, py = iy * T + T / 2, r = 15;
      if (p.place === 'assembler') continue; // 组装机内部层单独绘制
      if (p.place === 'oven' || p.place === 'slicer' || p.place === 'sauce') { r = 11; py -= 2; }
      if (p.place === 'merger') { r = 11; const side = p.slot === 0 ? -1 : 1; px += side * 8; py += 0; }
      const fresh = !this.prev.has(id);
      ctx.save();
      if (fresh && running) { const k = Math.min(1, lt * 1.5); ctx.translate(px, py); ctx.scale(k, k); ctx.translate(-px, -py); }
      drawItem(ctx, p.item, px, py, r, true, now);
      ctx.restore();
    }

    // 组装机内部层
    for (const p of parts) {
      if (p.type !== 'assembler') continue;
      if (p.ready) { const k = 1 + Math.max(0, 0.25 - lt) ; drawItem(ctx, p.ready, p.x * T + T / 2, p.y * T + T / 2 - 6, 15 * Math.min(k, 1.2), true, now); }
      else drawAssemblerLayers(ctx, p, (c, item, x, y, s, _, __, top) => drawItem(c, item, x, y, 15 * s, top, now), lt);
    }

    // 堆叠物品上的烟雾
    for (const [, p] of this.cur) if (p.item.kind === 'burnt' || (p.item.kind === 'stack' && p.item.layers.includes('burnt'))) drawSmoke(ctx, p.x * T + T / 2, p.y * T + T / 2, now, p.item.id);

    // 粒子
    this.drawParticles(ctx, now);

    // 堵塞气泡
    if (state.phase === 'RUNNING' || state.phase === 'STALLED') {
      for (const [k, n] of state.blockedCells) {
        if (n < 3) continue;
        const [x, y] = k.split(',').map(Number);
        const bounce = Math.sin(now / 150) * 3;
        this.drawBlockedBubble(ctx, x * T + T / 2 + 14, y * T + 8 - bounce);
      }
    }

    // 幽灵预览
    if (view.ghost && state.phase === 'EDIT') {
      const g = view.ghost;
      ctx.save(); ctx.globalAlpha = 0.55;
      if (g.type === 'eraser') {
        ctx.strokeStyle = C.blocked; ctx.lineWidth = 4; ctx.setLineDash([6, 4]);
        ctx.strokeRect(g.x * T + 4, g.y * T + 4, T - 8, T - 8);
      } else if (PART_DEFS[g.type]) {
        drawPart(ctx, { type: g.type, x: g.x, y: g.y, dir: g.dir, produced: 0, budget: 1, layers: [], item: 'bun' }, { tick: 0, t: 0, time: now });
        if (!g.valid) { ctx.globalAlpha = 0.5; ctx.fillStyle = C.blocked; rr_fill(ctx, g.x * T + 6, g.y * T + 6, T - 12, T - 12); }
      }
      ctx.restore();
    } else if (view.hover && state.phase === 'EDIT' && !view.selectedTool) {
      ctx.strokeStyle = 'rgba(251,191,36,0.8)'; ctx.lineWidth = 3;
      rr_stroke(ctx, view.hover.x * T + 3, view.hover.y * T + 3, T - 6, T - 6);
    }
  }

  drawParticles(ctx, now) {
    this.drawParticlesAt(ctx, now, (gx, gy) => ({ x: gx * T, y: gy * T }));
  }

  /** 订单栏小图标：堆叠图标 */
  drawOrderIcon(canvas, recipe) {
    const ctx = canvas.getContext('2d');
    const s = canvas.width / 64;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, 64, 64);
    const layers = recipe.slice().sort((a, b) => ['bun', 'cooked_patty', 'cheese', 'lettuce_slice', 'tomato_slice', 'sauce'].indexOf(a) - ['bun', 'cooked_patty', 'cheese', 'lettuce_slice', 'tomato_slice', 'sauce'].indexOf(b));
    drawItem(ctx, { kind: 'stack', layers }, 32, 36, 12, false, 0);
  }

  drawMonsterIcon(canvas, customer, mood, time) {
    const ctx = canvas.getContext('2d');
    const s = canvas.width / 64;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.clearRect(0, 0, 64, 64);
    drawMonster(ctx, customer, 64, mood, time);
  }
}

function rr_fill(ctx, x, y, w, h) { ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); }
function rr_stroke(ctx, x, y, w, h) { ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke(); }
