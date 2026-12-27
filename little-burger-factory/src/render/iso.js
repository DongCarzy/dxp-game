// 等距 2.5D 投影层（GDD 7.2）。逻辑与关卡数据完全不变，只换坐标投影。
// 格子 (x,y) → 屏幕 sx = (x−y)×32, sy = (x+y)×16；零件有逻辑高度 h，先画地面菱形，再画挤出的侧面，最后画顶面。
import { T, C, drawPart, drawItem, drawSmoke, customerColor } from './art.js';

export const ISO_W = 64, ISO_H = 32; // 每格菱形尺寸
export const PART_HEIGHT = { conveyor: 8, spawner: 22, delivery: 12, oven: 26, slicer: 22, assembler: 22, splitter: 8, merger: 8, crossing: 6, sauce: 22, trash: 14, blocker: 26 };
const SIDE = {
  conveyor: '#1f2937', spawner: '#7c2d12', oven: '#7f1d1d', slicer: '#14532d', assembler: '#1e3a8a', sauce: '#831843',
  trash: '#374151', splitter: '#1f2937', merger: '#1f2937', crossing: '#1f2937', blocker: '#44403c', delivery: null,
};

export function project(x, y, ox, oy) {
  return { x: (x - y) * (ISO_W / 2) + ox, y: (x + y) * (ISO_H / 2) + oy };
}

/** 画布逻辑尺寸 */
export function isoBoardSize(state) {
  const w = (state.cols + state.rows) * (ISO_W / 2);
  const h = (state.cols + state.rows) * (ISO_H / 2) + 60;
  return { w: w + 40, h: h + 40 };
}
export function isoOrigin(state) {
  const { w } = isoBoardSize(state);
  return { ox: w / 2, oy: 30 };
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
}

/** 画一个格子的地面菱形 */
function diamond(ctx, sx, sy, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(sx, sy - ISO_H / 2); ctx.lineTo(sx + ISO_W / 2, sy); ctx.lineTo(sx, sy + ISO_H / 2); ctx.lineTo(sx - ISO_W / 2, sy); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}

/** 顶面缓存：同一 Tick 内相同状态的零件只栅格化一次 */
const faceCache = new Map();
let faceCacheTick = -1;
function topFace(key, draw) {
  let cv = faceCache.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = T; cv.height = T;
    draw(cv.getContext('2d'));
    faceCache.set(key, cv);
  }
  return cv;
}

function partFaceKey(part, time) {
  switch (part.type) {
    case 'spawner': return `spawner|${part.item}|${part.dir}|${part.produced >= part.budget}|${Math.min(6, part.budget - part.produced)}`;
    case 'oven': case 'slicer': case 'sauce': return `${part.type}|${part.dir}|${part.buf ? (part.done ? 2 : 1) : 0}|${part.type === 'slicer' ? Math.floor(time / 80) % 4 : 0}`;
    case 'assembler': return `assembler|${part.dir}|${part.ready ? 'r' : part.layers.map((l) => l.kind).join(',')}|${Math.min(3, part.hold)}`;
    case 'splitter': return `splitter|${part.dir}|${part.toggle}`;
    case 'merger': return `merger|${part.dir}|${part.L ? 1 : 0}${part.R ? 1 : 0}`;
    case 'delivery': return `delivery|${part.dir}|${part.customer}`;
    default: return `${part.type}|${part.dir || ''}`;
  }
}

const PLATFORM = { conveyor: '#4b5563', splitter: '#4b5563', merger: '#4b5563', crossing: '#374151' };

function drawIsoPart(ctx, part, sx, sy, opts) {
  const h = PART_HEIGHT[part.type] ?? 8;
  const plat = PLATFORM[part.type];
  const top = topFace(partFaceKey(part, opts.time), (c) => {
    if (plat) { c.fillStyle = plat; c.fillRect(0, 0, T, T); }
    drawPart(c, part, { tick: 0, t: 0, time: opts.time, noShadow: true });
  });
  // 侧面：+x 边（右下）与 +y 边（左下）
  if (h > 0 && part.type !== 'crossing') {
    const base = SIDE[part.type] || shade(customerColor(part.customer), 0.7);
    ctx.fillStyle = shade(base, 0.62);
    ctx.beginPath(); ctx.moveTo(sx - ISO_W / 2, sy); ctx.lineTo(sx, sy + ISO_H / 2); ctx.lineTo(sx, sy + ISO_H / 2 + h); ctx.lineTo(sx - ISO_W / 2, sy + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.moveTo(sx + ISO_W / 2, sy); ctx.lineTo(sx, sy + ISO_H / 2); ctx.lineTo(sx, sy + ISO_H / 2 + h); ctx.lineTo(sx + ISO_W / 2, sy + h); ctx.closePath(); ctx.fill();
  }
  // 投影（光源左上 → 影子落在右下）
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  diamond(ctx, sx + 10, sy + 6 + h * 0.1, 'rgba(0,0,0,0.15)');
  ctx.save();
  ctx.translate(sx, sy - h - ISO_H / 2);
  ctx.transform(0.5, 0.25, -0.5, 0.25, 0, 0);
  ctx.drawImage(top, 0, 0);
  ctx.restore();
  return h;
}

/**
 * 绘制整块等距棋盘。r 为 Renderer 实例（复用其 prev/cur 位置快照与特效）。
 */
export function drawIsoBoard(r, state, view, now, lt) {
  const ctx = r.ctx;
  const { ox, oy } = isoOrigin(state);
  if (faceCacheTick !== state.tick) { faceCache.clear(); faceCacheTick = state.tick; }
  ctx.setTransform(r.dpr * r.scale, 0, 0, r.dpr * r.scale, 0, 0);
  const size = isoBoardSize(state);
  ctx.clearRect(0, 0, size.w, size.h);

  // 地面
  for (let y = 0; y < state.rows; y++) for (let x = 0; x < state.cols; x++) {
    const p = project(x + 0.5, y + 0.5, ox, oy);
    diamond(ctx, p.x, p.y, (x + y) % 2 ? C.groundAlt : C.ground, C.gridLine);
  }

  // 教学提示
  if (view.hints && state.phase === 'EDIT') {
    for (const hint of view.hints) {
      if (state.parts.has(`${hint.x},${hint.y}`)) continue;
      const p = project(hint.x + 0.5, hint.y + 0.5, ox, oy);
      ctx.save(); ctx.globalAlpha = 0.35;
      drawIsoPart(ctx, { type: hint.type, x: hint.x, y: hint.y, dir: hint.dir, produced: 0, budget: 1, layers: [], item: 'bun', toggle: 0, hold: 0 }, p.x, p.y, { time: now });
      ctx.restore();
    }
  }

  // 单元格中心插值位置
  const posOf = (p) => {
    const from = r.prev.get(p.item.id) || p;
    const moving = from.x !== p.x || from.y !== p.y && state.phase === 'RUNNING';
    const gx = moving ? from.x + (p.x - from.x) * lt : p.x;
    const gy = moving ? from.y + (p.y - from.y) * lt : p.y;
    return project(gx + 0.5, gy + 0.5, ox, oy);
  };

  // 按 (x+y) 排序逐格绘制：地面 → 零件 → 该格物品
  const cells = [];
  for (let y = 0; y < state.rows; y++) for (let x = 0; x < state.cols; x++) cells.push({ x, y });
  cells.sort((a, b) => a.x + a.y - (b.x + b.y) || a.y - b.y);
  const byCell = new Map();
  for (const [, p] of r.cur) { const k = `${p.x},${p.y}`; if (!byCell.has(k)) byCell.set(k, []); byCell.get(k).push(p); }

  for (const cell of cells) {
    const k = `${cell.x},${cell.y}`;
    const part = state.parts.get(k);
    const c = project(cell.x + 0.5, cell.y + 0.5, ox, oy);
    const h = part ? drawIsoPart(ctx, part, c.x, c.y, { time: now }) : 0;
    if (part && view.hover && view.hover.x === cell.x && view.hover.y === cell.y) {
      ctx.strokeStyle = C.button; ctx.lineWidth = 3; diamond(ctx, c.x, c.y - h, null, C.button);
    }
    const items = byCell.get(k);
    if (items) {
      for (const p of items) {
        if (p.place === 'assembler') continue;
        const ip = posOf(p);
        let dx = 0, dy = -h - 10, rr = 12;
        if (p.place === 'oven' || p.place === 'slicer' || p.place === 'sauce') dy = -h - 14;
        else if (p.place === 'merger') { dx = p.slot === 0 ? -14 : 14; dy = -h - 10; }
        ctx.save();
        if (!r.prev.has(p.item.id) && state.phase === 'RUNNING') { const kk = Math.min(1, lt * 1.5); ctx.translate(ip.x + dx, ip.y + dy); ctx.scale(kk, kk); ctx.translate(-(ip.x + dx), -(ip.y + dy)); }
        drawItem(ctx, p.item, ip.x + dx, ip.y + dy, rr, true, now);
        ctx.restore();
      }
    }
    // 组装机内部：食材按层向上堆叠
    if (part && part.type === 'assembler') {
      if (part.ready) drawItem(ctx, part.ready, c.x, c.y - h - 16, 13, true, now);
      else part.layers.forEach((it, i) => drawItem(ctx, it, c.x, c.y - h - 10 - i * 9, 11, i === part.layers.length - 1, now));
    }
  }

  // 烟雾 / 粒子 / 气泡（投影到屏幕坐标）
  for (const [, p] of r.cur) {
    if (p.item.kind === 'burnt' || (p.item.kind === 'stack' && p.item.layers.includes('burnt'))) {
      const ip = posOf(p); drawSmoke(ctx, ip.x, ip.y - (PART_HEIGHT.conveyor + 10), now, p.item.id);
    }
  }
  r.drawParticlesAt(ctx, now, (x, y) => project(x + 0.5, y + 0.5, ox, oy));

  if (state.phase === 'RUNNING' || state.phase === 'STALLED') {
    for (const [bk, n] of state.blockedCells) {
      if (n < 3) continue;
      const [x, y] = bk.split(',').map(Number);
      const p = project(x + 0.5, y + 0.5, ox, oy);
      const hh = PART_HEIGHT[state.parts.get(bk)?.type] ?? 8;
      r.drawBlockedBubble(ctx, p.x + 12, p.y - hh - 14 - Math.sin(now / 150) * 3);
    }
  }

  if (view.ghost && state.phase === 'EDIT') {
    const g = view.ghost;
    const p = project(g.x + 0.5, g.y + 0.5, ox, oy);
    if (g.type === 'eraser') { ctx.strokeStyle = C.blocked; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); diamond(ctx, p.x, p.y, null, C.blocked); ctx.setLineDash([]); }
    else {
      ctx.save(); ctx.globalAlpha = g.valid ? 0.55 : 0.35;
      drawIsoPart(ctx, { type: g.type, x: g.x, y: g.y, dir: g.dir, produced: 0, budget: 1, layers: [], item: 'bun', toggle: 0, hold: 0, customer: 'dino' }, p.x, p.y, { time: now });
      if (!g.valid) diamond(ctx, p.x, p.y, 'rgba(239,68,68,0.45)');
      ctx.restore();
    }
  }
}

/** 屏幕坐标 → 格子 */
export function isoCellFromEvent(state, r, ev, canvas) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) / r.scale, py = (ev.clientY - rect.top) / r.scale;
  const { ox, oy } = isoOrigin(state);
  const a = (px - ox) / (ISO_W / 2), b = (py - oy) / (ISO_H / 2);
  const x = (a + b) / 2, y = (b - a) / 2;
  return { x: Math.floor(x), y: Math.floor(y) };
}
