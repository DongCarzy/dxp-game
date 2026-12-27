// 美术：严格使用 GDD 6.2 调色板；所有图形为 Canvas 矢量绘制。
export const C = {
  bg: '#fffbeb', ground: '#fef3c7', groundAlt: '#fde9b8', gridLine: 'rgba(217,119,6,0.25)',
  belt: '#374151', beltDark: '#1f2937', roller: '#9ca3af', arrow: '#fbbf24',
  oven: '#dc2626', ovenGlow: '#f97316', slicer: '#16a34a', blade: '#e5e7eb',
  assembler: '#2563eb', tray: '#fde68a', sauce: '#be185d', sauceDrop: '#dc2626',
  bun: '#f59e0b', bunLight: '#fbbf24', sesame: '#fff7ed',
  rawPatty: '#f472b6', cookedPatty: '#92400e', burnt: '#1f2937',
  lettuce: '#22c55e', tomato: '#ef4444', cheese: '#facc15',
  wood: '#b45309', woodDark: '#92400e', button: '#fbbf24', text: '#431407',
  blocked: '#ef4444', white: '#ffffff', shadow: 'rgba(0,0,0,0.2)',
  gray: '#6b7280', grayLight: '#d1d5db',
};

import { layersOf } from '../core/constants.js';

export const T = 64; // 逻辑格子尺寸
export const ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.closePath(); };

export function withRotation(ctx, cx, cy, dir, fn) {
  ctx.save();
  ctx.translate(cx, cy);
  if (dir && ANGLE[dir] !== undefined) ctx.rotate(ANGLE[dir]);
  fn(ctx);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 地面
// ---------------------------------------------------------------------------
export function drawGround(ctx, cols, rows) {
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = (x + y) % 2 ? C.groundAlt : C.ground;
      ctx.fillRect(x * T, y * T, T, T);
    }
  }
  ctx.strokeStyle = C.gridLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= cols; x++) { ctx.moveTo(x * T, 0); ctx.lineTo(x * T, rows * T); }
  for (let y = 0; y <= rows; y++) { ctx.moveTo(0, y * T); ctx.lineTo(cols * T, y * T); }
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// 零件（均为顶视，朝向默认向右，通过 withRotation 旋转）
// ---------------------------------------------------------------------------
export function drawPart(ctx, part, opts) {
  const { tick = 0, t = 0, running = false, time = 0, hover = false, noShadow = false } = opts;
  const cx = part.x * T + T / 2, cy = part.y * T + T / 2;
  ctx.save();
  // 右下投影（光源左上）
  if (!noShadow) { ctx.fillStyle = C.shadow; rr(ctx, part.x * T + 7, part.y * T + 9, T - 10, T - 10, 12); ctx.fill(); }
  switch (part.type) {
    case 'conveyor': drawConveyor(ctx, cx, cy, part.dir, tick, t, running); break;
    case 'spawner': drawSpawner(ctx, part, cx, cy); break;
    case 'delivery': drawDelivery(ctx, part, cx, cy, time); break;
    case 'oven': drawOven(ctx, part, cx, cy); break;
    case 'slicer': drawSlicer(ctx, part, cx, cy, time); break;
    case 'assembler': drawAssembler(ctx, part, cx, cy, time); break;
    case 'splitter': drawSplitter(ctx, cx, cy, part); break;
    case 'merger': drawMerger(ctx, cx, cy, part); break;
    case 'crossing': drawCrossing(ctx, cx, cy); break;
    case 'sauce': drawSauce(ctx, part, cx, cy); break;
    case 'trash': drawTrash(ctx, cx, cy); break;
    case 'blocker': drawBlocker(ctx, cx, cy); break;
  }
  if (hover) {
    ctx.strokeStyle = C.button; ctx.lineWidth = 3;
    rr(ctx, part.x * T + 3, part.y * T + 3, T - 6, T - 6, 10); ctx.stroke();
  }
  ctx.restore();
}

function base(ctx, color, r = 10) {
  rr(ctx, -T / 2 + 4, -T / 2 + 4, T - 8, T - 8, r);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
}

function arrow(ctx, x, y, size = 7, color = C.arrow) {
  ctx.beginPath();
  ctx.moveTo(x + size, y);
  ctx.lineTo(x - size * 0.6, y - size);
  ctx.lineTo(x - size * 0.6, y + size);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}

function drawConveyor(ctx, cx, cy, dir, tick, t, running) {
  withRotation(ctx, cx, cy, dir, (c) => {
    c.fillStyle = C.beltDark; rr(c, -T / 2 + 2, -T / 2 + 12, T - 4, T - 24, 6); c.fill();
    c.fillStyle = C.belt; rr(c, -T / 2 + 2, -T / 2 + 15, T - 4, T - 30, 4); c.fill();
    // 滚轮：每 Tick 旋转 90°
    const rot = (running ? (tick + t) : tick) * (Math.PI / 2);
    for (const px of [-24, -8, 8, 24]) {
      for (const py of [-T / 2 + 11, T / 2 - 11]) {
        circle(c, px, py, 5); c.fillStyle = C.roller; c.fill();
        c.strokeStyle = C.beltDark; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(px + Math.cos(rot) * 4, py + Math.sin(rot) * 4); c.lineTo(px - Math.cos(rot) * 4, py - Math.sin(rot) * 4); c.stroke();
      }
    }
    // 带面纹理随 Tick 流动
    const off = ((tick + t) * 8) % 16;
    c.strokeStyle = 'rgba(156,163,175,0.35)'; c.lineWidth = 2;
    for (let i = -3; i < 4; i++) {
      const x = i * 16 + off;
      if (x < -T / 2 + 6 || x > T / 2 - 6) continue;
      c.beginPath(); c.moveTo(x, -T / 2 + 17); c.lineTo(x, T / 2 - 17); c.stroke();
    }
    arrow(c, 0, 0, 9);
  });
}

function drawSpawner(ctx, part, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  base(ctx, C.wood, 12);
  rr(ctx, -T / 2 + 10, -T / 2 + 10, T - 20, T - 20, 8); ctx.fillStyle = C.woodDark; ctx.fill();
  const soldOut = part.produced >= part.budget;
  if (soldOut) { ctx.globalAlpha = 0.45; }
  drawIngredientIcon(ctx, part.item, 0, 0, 13);
  ctx.globalAlpha = 1;
  withRotation(ctx, 0, 0, part.dir, (c) => { arrow(c, T / 2 - 9, 0, 6, soldOut ? C.gray : C.white); });
  if (soldOut) {
    // 售罄：灰色斜杠
    ctx.strokeStyle = C.gray; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(12, -12); ctx.stroke();
    ctx.lineCap = 'butt';
  }
  // 剩余数量小点
  const remain = Math.max(0, part.budget - part.produced);
  ctx.fillStyle = C.white;
  for (let i = 0; i < Math.min(remain, 6); i++) { circle(ctx, -15 + i * 6, T / 2 - 11, 2); ctx.fill(); }
  ctx.restore();
}

const CUSTOMER_COLORS = { dino: '#34d399', cat: '#fb923c', blob: '#a78bfa', robot: '#60a5fa', monster: '#f472b6' };
export const customerColor = (c) => CUSTOMER_COLORS[c] || C.gray;

function drawDelivery(ctx, part, cx, cy, time) {
  ctx.save(); ctx.translate(cx, cy);
  const color = customerColor(part.customer);
  base(ctx, color, 12);
  // 出餐口：白色托盘
  circle(ctx, 0, 2, 18); ctx.fillStyle = C.white; ctx.fill();
  circle(ctx, 0, 2, 13); ctx.strokeStyle = C.grayLight; ctx.lineWidth = 2; ctx.stroke();
  // 顶栏指示：与订单颜色一致的小旗
  ctx.fillStyle = color; rr(ctx, -6, -T / 2 + 6, 12, 8, 3); ctx.fill();
  withRotation(ctx, 0, 0, part.dir, (c) => arrow(c, T / 2 - 8, 0, 6, C.white));
  ctx.restore();
}

function drawOven(ctx, part, cx, cy) {
  withRotation(ctx, cx, cy, part.dir, (c) => {
    base(c, C.oven, 10);
    const progress = part.buf ? (part.done ? 1 : 1 - part.timer / 2) : 0;
    // 炉口发光（出口侧）
    const glow = c.createRadialGradient(T / 2 - 12, 0, 2, T / 2 - 12, 0, 22);
    glow.addColorStop(0, `rgba(249,115,22,${0.3 + progress * 0.7})`);
    glow.addColorStop(1, 'rgba(249,115,22,0)');
    c.fillStyle = glow; c.fillRect(T / 2 - 36, -30, 36, 60);
    rr(c, T / 2 - 18, -14, 12, 28, 4); c.fillStyle = '#7f1d1d'; c.fill();
    // 火焰标志
    c.fillStyle = C.ovenGlow;
    c.beginPath(); c.moveTo(-6, 12); c.quadraticCurveTo(-16, -2, -4, -14); c.quadraticCurveTo(-2, -4, 4, -8); c.quadraticCurveTo(6, 2, 10, 2); c.quadraticCurveTo(14, 8, 6, 12); c.closePath(); c.fill();
    c.fillStyle = C.sesame; c.beginPath(); c.moveTo(-2, 12); c.quadraticCurveTo(-6, 4, 0, 0); c.quadraticCurveTo(6, 4, 2, 12); c.closePath(); c.fill();
  });
}

function drawSlicer(ctx, part, cx, cy, time) {
  withRotation(ctx, cx, cy, part.dir, (c) => {
    base(c, C.slicer, 10);
    rr(c, T / 2 - 20, -T / 2 + 14, 16, T - 28, 4); c.fillStyle = '#166534'; c.fill();
    // 刀片：加工时旋转
    const spin = part.buf ? time / 80 : 0;
    c.save(); c.translate(-6, 0); c.rotate(spin);
    circle(c, 0, 0, 14); c.fillStyle = C.blade; c.fill();
    c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.moveTo(0, -14); c.lineTo(0, 14); c.stroke();
    circle(c, 0, 0, 3); c.fillStyle = C.gray; c.fill();
    c.restore();
    circle(c, 14, 0, 4); c.fillStyle = C.gray; c.fill();
  });
}

export function drawAssembler(ctx, part, cx, cy, time) {
  ctx.save(); ctx.translate(cx, cy);
  const dir = part.dir;
  base(ctx, C.assembler, 10);
  // 托盘
  rr(ctx, -22, -22, 44, 44, 8); ctx.fillStyle = C.tray; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; ctx.stroke();
  // 朝向：出口小箭头
  ctx.save(); ctx.rotate(ANGLE[dir] ?? 0); arrow(ctx, T / 2 - 9, 0, 6, C.white); ctx.restore();
  // 进度环（等待成配方）
  if (part.layers.length && !part.ready) {
    ctx.beginPath(); ctx.arc(0, 0, 25, -Math.PI / 2, -Math.PI / 2 + Math.min(1, part.hold / 3) * Math.PI * 2);
    ctx.strokeStyle = C.arrow; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

/** 组装机内部的层（由渲染器在零件之后调用） */
export function drawAssemblerLayers(ctx, part, drawItem, t) {
  const cx = part.x * T + T / 2, cy = part.y * T + T / 2;
  if (part.ready) {
    const bounce = Math.abs(Math.sin(t * Math.PI)) * 4;
    drawItem(ctx, part.ready, cx, cy - 6 - bounce, 0.9, part.x, part.y);
    return;
  }
  part.layers.forEach((item, i) => {
    drawItem(ctx, item, cx, cy - 10 + i * 7, 0.9 - i * 0.08, part.x, part.y, i === part.layers.length - 1);
  });
}

function drawSplitter(ctx, cx, cy, part) {
  withRotation(ctx, cx, cy, part.dir, (c) => {
    c.fillStyle = C.beltDark; rr(c, -T / 2 + 2, -T / 2 + 2, T - 4, T - 4, 8); c.fill();
    c.fillStyle = C.belt; rr(c, -T / 2 + 6, -T / 2 + 6, T - 12, T - 12, 6); c.fill();
    // 三条臂：入(左)、左上出、右下出、右... 以朝向为基准：入口在左，出口在右上与右下
    c.fillStyle = C.roller;
    rr(c, -T / 2 + 6, -6, 24, 12, 4); c.fill();
    rr(c, -2, -T / 2 + 6, 12, 20, 4); c.fill();
    rr(c, -2, T / 2 - 26, 12, 20, 4); c.fill();
    rr(c, 8, -6, T / 2 - 14, 12, 4); c.fill();
    c.strokeStyle = C.arrow; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-T / 2 + 6, 0); c.lineTo(0, 0); c.lineTo(0, -T / 2 + 12); c.moveTo(0, 0); c.lineTo(0, T / 2 - 12); c.stroke();
    c.beginPath(); c.moveTo(-4, -T / 2 + 18); c.lineTo(0, -T / 2 + 12); c.lineTo(4, -T / 2 + 18); c.moveTo(-4, T / 2 - 18); c.lineTo(0, T / 2 - 12); c.lineTo(4, T / 2 - 18); c.stroke();
    c.lineCap = 'butt';
    // 下一个出口高亮
    const side = part.toggle === 0 ? -1 : 1;
    circle(c, 0, side * (T / 2 - 9), 4); c.fillStyle = C.button; c.fill();
  });
}

function drawMerger(ctx, cx, cy, part) {
  withRotation(ctx, cx, cy, part.dir, (c) => {
    c.fillStyle = C.beltDark; rr(c, -T / 2 + 2, -T / 2 + 2, T - 4, T - 4, 8); c.fill();
    c.fillStyle = C.belt; rr(c, -T / 2 + 6, -T / 2 + 6, T - 12, T - 12, 6); c.fill();
    c.fillStyle = C.roller;
    rr(c, -T / 2 + 6, -T / 2 + 8, 12, 20, 4); c.fill();   // 左上入
    rr(c, -T / 2 + 6, T / 2 - 28, 12, 20, 4); c.fill();   // 左下入
    rr(c, -T / 2 + 6, -6, T / 2 + 2, 12, 4); c.fill();    // 汇入中段
    rr(c, 0, -6, T / 2 - 6, 12, 4); c.fill();             // 正面出
    c.strokeStyle = C.arrow; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-T / 2 + 6, -T / 2 + 18); c.lineTo(-T / 2 + 18, -T / 2 + 18); c.lineTo(-T / 2 + 18, 0); c.moveTo(-T / 2 + 6, T / 2 - 18); c.lineTo(-T / 2 + 18, T / 2 - 18); c.lineTo(-T / 2 + 18, 0); c.moveTo(-T / 2 + 18, 0); c.lineTo(T / 2 - 14, 0); c.stroke();
    arrow(c, T / 2 - 10, 0, 7);
    c.lineCap = 'butt';
  });
}

function drawCrossing(ctx, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = C.beltDark; rr(ctx, -T / 2 + 4, -T / 2 + 4, T - 8, T - 8, 8); ctx.fill();
  ctx.fillStyle = C.belt; rr(ctx, -T / 2 + 6, -T / 2 + 16, T - 12, T - 32, 4); ctx.fill();
  ctx.fillStyle = '#4b5563'; rr(ctx, -T / 2 + 16, -T / 2 + 6, T - 32, T - 12, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(156,163,175,0.5)'; ctx.lineWidth = 2;
  for (const p of [-20, 0, 20]) {
    ctx.beginPath(); ctx.moveTo(p, -T / 2 + 16); ctx.lineTo(p, T / 2 - 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-T / 2 + 16, p); ctx.lineTo(T / 2 - 16, p); ctx.stroke();
  }
  ctx.restore();
}

function drawSauce(ctx, part, cx, cy) {
  withRotation(ctx, cx, cy, part.dir, (c) => {
    base(c, C.sauce, 10);
    rr(c, T / 2 - 18, -8, 12, 16, 4); c.fillStyle = '#831843'; c.fill();
    // 酱滴
    c.fillStyle = C.sauceDrop;
    c.beginPath(); c.moveTo(-8, 10); c.bezierCurveTo(-8, 10, -18, -2, -8, -12); c.bezierCurveTo(2, -2, 8, 0, 8, 6); c.bezierCurveTo(8, 14, -8, 14, -8, 10); c.closePath(); c.fill();
    c.fillStyle = C.white; circle(c, -10, 2, 2.5); c.fill();
  });
}

function drawTrash(ctx, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  base(ctx, C.gray, 12);
  circle(ctx, 0, 0, 18); ctx.fillStyle = '#374151'; ctx.fill();
  circle(ctx, 0, 0, 14); ctx.fillStyle = '#1f2937'; ctx.fill();
  ctx.strokeStyle = C.grayLight; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(10, -8); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(-10, 8); ctx.lineTo(10, 8); ctx.stroke();
  ctx.restore();
}

function drawBlocker(ctx, cx, cy) {
  ctx.save(); ctx.translate(cx, cy);
  rr(ctx, -T / 2 + 6, -T / 2 + 6, T - 12, T - 12, 6); ctx.fillStyle = '#78716c'; ctx.fill();
  ctx.strokeStyle = '#57534e'; ctx.lineWidth = 3;
  rr(ctx, -T / 2 + 6, -T / 2 + 6, T - 12, T - 12, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-T / 2 + 6, -T / 2 + 6); ctx.lineTo(T / 2 - 6, T / 2 - 6); ctx.moveTo(T / 2 - 6, -T / 2 + 6); ctx.lineTo(-T / 2 + 6, T / 2 - 6); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 食材
// ---------------------------------------------------------------------------

function face(ctx, x, y, s = 1, mood = 'happy') {
  ctx.fillStyle = '#431407';
  circle(ctx, x - 5 * s, y - 1, 1.8 * s); ctx.fill();
  circle(ctx, x + 5 * s, y - 1, 1.8 * s); ctx.fill();
  ctx.strokeStyle = '#431407'; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'sad') { ctx.arc(x, y + 7 * s, 3 * s, Math.PI * 1.15, Math.PI * 1.85); }
  else if (mood === 'weird') { ctx.moveTo(x - 3 * s, y + 4 * s); ctx.lineTo(x + 3 * s, y + 5 * s); }
  else { ctx.arc(x, y + 1, 3.5 * s, 0.15 * Math.PI, 0.85 * Math.PI); }
  ctx.stroke();
  ctx.lineCap = 'butt';
}

function outline(ctx, color = 'rgba(0,0,0,0.35)', w = 1.5) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }

function bunBottom(ctx, r) {
  rr(ctx, -r, -r * 0.25, r * 2, r * 0.5, r * 0.25); ctx.fillStyle = C.bunLight; ctx.fill(); outline(ctx);
}
function bunTop(ctx, r, withFace = false) {
  ctx.beginPath(); ctx.moveTo(-r, r * 0.15); ctx.bezierCurveTo(-r, -r * 1.1, r, -r * 1.1, r, r * 0.15); ctx.closePath();
  ctx.fillStyle = C.bun; ctx.fill(); outline(ctx);
  ctx.fillStyle = C.sesame;
  for (const [sx, sy] of [[-0.5, -0.35], [0, -0.55], [0.5, -0.35], [-0.25, -0.1], [0.3, -0.1]]) { ctx.beginPath(); ctx.ellipse(sx * r, sy * r, 2, 1.2, -0.4, 0, Math.PI * 2); ctx.fill(); }
  if (withFace) face(ctx, 0, -r * 0.1, r / 16);
}
function highlight(ctx, x, y, r) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.5, r * 0.3, -0.6, 0, Math.PI * 2); ctx.fill(); }

export function drawIngredientIcon(ctx, kind, x, y, r) {
  ctx.save(); ctx.translate(x, y);
  drawLayer(ctx, kind, r, false, 0);
  ctx.restore();
}

/** 绘制单层食材（以 (0,0) 为中心，半径 r） */
function drawLayer(ctx, kind, r, withFace, time) {
  switch (kind) {
    case 'bun': bunBottom(ctx, r); bunTop(ctx, r, withFace); break;
    case 'raw_patty':
      circle(ctx, 0, 0, r * 0.9); ctx.fillStyle = C.rawPatty; ctx.fill(); outline(ctx, 'rgba(0,0,0,0.3)', 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; circle(ctx, -r * 0.3, -r * 0.3, r * 0.18); ctx.fill();
      if (withFace) face(ctx, 0, 0, r / 16);
      break;
    case 'cooked_patty':
      circle(ctx, 0, 0, r * 0.92); ctx.fillStyle = C.cookedPatty; ctx.fill(); outline(ctx, 'rgba(0,0,0,0.45)');
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2;
      for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(-r * 0.7, k * r); ctx.lineTo(r * 0.7, k * r); ctx.stroke(); }
      if (withFace) face(ctx, 0, 0, r / 16);
      break;
    case 'burnt':
      circle(ctx, 0, 0, r * 0.9); ctx.fillStyle = C.burnt; ctx.fill(); outline(ctx, 'rgba(0,0,0,0.6)');
      if (withFace) face(ctx, 0, 0, r / 16, 'sad');
      break;
    case 'cheese':
      ctx.rotate(-0.12);
      rr(ctx, -r * 0.85, -r * 0.7, r * 1.7, r * 1.4, 3); ctx.fillStyle = C.cheese; ctx.fill(); outline(ctx, 'rgba(146,64,14,0.6)');
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; rr(ctx, -r * 0.6, -r * 0.5, r * 0.5, r * 0.25, 2); ctx.fill();
      if (withFace) face(ctx, 0, 0, r / 16);
      break;
    case 'lettuce':
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const rad = i % 2 ? r * 0.7 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
      ctx.closePath(); ctx.fillStyle = C.lettuce; ctx.fill(); outline(ctx, 'rgba(21,128,61,0.8)');
      ctx.fillStyle = '#86efac'; circle(ctx, -r * 0.2, -r * 0.2, r * 0.3); ctx.fill();
      if (withFace) face(ctx, 0, 0, r / 16);
      break;
    case 'lettuce_slice':
      ctx.beginPath(); ctx.moveTo(-r, r * 0.2);
      for (let i = 0; i <= 6; i++) ctx.lineTo(-r + (i / 6) * r * 2, (i % 2 ? -r * 0.35 : r * 0.35) * (i === 0 || i === 6 ? 0.4 : 1));
      ctx.lineTo(r, r * 0.5); ctx.lineTo(-r, r * 0.5); ctx.closePath();
      ctx.fillStyle = C.lettuce; ctx.fill(); outline(ctx, 'rgba(21,128,61,0.8)');
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-r * 0.8, r * 0.35); ctx.lineTo(r * 0.8, r * 0.35); ctx.stroke();
      if (withFace) face(ctx, 0, r * 0.1, r / 18);
      break;
    case 'tomato':
      circle(ctx, 0, 0, r * 0.9); ctx.fillStyle = C.tomato; ctx.fill(); outline(ctx, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.moveTo(-4, -r * 0.8); ctx.lineTo(0, -r * 1.1); ctx.lineTo(4, -r * 0.8); ctx.closePath(); ctx.fill();
      highlight(ctx, -r * 0.3, -r * 0.3, r);
      if (withFace) face(ctx, 0, r * 0.1, r / 16);
      break;
    case 'tomato_slice':
      circle(ctx, 0, 0, r * 0.9); ctx.fillStyle = C.tomato; ctx.fill(); outline(ctx, 'rgba(0,0,0,0.3)');
      circle(ctx, 0, 0, r * 0.7); ctx.fillStyle = '#fca5a5'; ctx.fill();
      ctx.fillStyle = C.sesame; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, 2.5, 1.4, a, 0, Math.PI * 2); ctx.fill(); }
      if (withFace) face(ctx, 0, 0, r / 16);
      break;
    case 'sauce':
      ctx.fillStyle = C.sauceDrop;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.bezierCurveTo(r * 0.5, 0, r * 0.5, r * 0.45, 0, r * 0.45); ctx.bezierCurveTo(-r * 0.5, r * 0.45, -r * 0.5, 0, 0, -r * 0.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; circle(ctx, -r * 0.15, r * 0.1, r * 0.1); ctx.fill();
      break;
    default:
      circle(ctx, 0, 0, r * 0.8); ctx.fillStyle = C.gray; ctx.fill();
  }
}

/** 绘制一个物品（单食材或堆叠），中心 (x,y)，r 为基础半径 */
export function drawItem(ctx, item, x, y, r, withFace = true, time = 0) {
  ctx.save(); ctx.translate(x, y);
  if (item.kind !== 'stack') {
    drawLayer(ctx, item.kind, r, withFace, time);
    if (item.sauce) { ctx.translate(0, -r * 0.2); drawLayer(ctx, 'sauce', r, false, time); }
    ctx.restore();
    return;
  }
  // 堆叠：按视觉顺序自下而上，每层上移
  const visual = layersOf(item);
  const bunIdx = visual.indexOf('bun');
  const layerH = r * 0.55;
  let idx = 0;
  const jitter = (i) => item.weird ? Math.sin(item.id * 3.1 + i * 1.7) * 0.18 : 0;
  if (bunIdx >= 0) { ctx.save(); ctx.rotate(jitter(idx++)); bunBottom(ctx, r); ctx.restore(); ctx.translate(0, -layerH * 0.5); }
  for (const kind of visual) {
    if (kind === 'bun') continue;
    ctx.save(); ctx.rotate(jitter(idx++)); drawLayer(ctx, kind, r * 0.95, false, time); ctx.restore();
    ctx.translate(0, -layerH);
  }
  if (bunIdx >= 0) { ctx.save(); ctx.rotate(jitter(idx++)); bunTop(ctx, r, withFace); ctx.restore(); ctx.translate(0, -r * 0.7); }
  if (visual.includes('sauce')) { drawLayer(ctx, 'sauce', r * 0.8, false, time); }
  if (item.weird) { // 怪异三明治：头顶问号
    ctx.fillStyle = C.text; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', 10, -r * 0.9);
  }
  ctx.restore();
}

/** 烟雾（burnt） */
export function drawSmoke(ctx, x, y, time, id) {
  ctx.fillStyle = 'rgba(107,114,128,0.55)';
  for (let i = 0; i < 2; i++) {
    const ph = (time / 900 + i * 0.5 + (id % 7) * 0.1) % 1;
    ctx.beginPath(); ctx.arc(x + (i ? 6 : -6) + Math.sin(ph * 6) * 3, y - 14 - ph * 18, 3 + ph * 3, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// 顾客怪兽（订单栏 64×64）
// ---------------------------------------------------------------------------
export function drawMonster(ctx, customer, size, mood, time) {
  const s = size / 64;
  ctx.save();
  ctx.scale(s, s);
  const bob = mood === 'happy' ? -Math.abs(Math.sin(time / 120)) * 10 : Math.sin(time / 500) * 2;
  ctx.translate(0, bob);
  const color = customerColor(customer);
  const body = () => {
    switch (customer) {
      case 'dino':
        ctx.beginPath(); ctx.moveTo(8, 56); ctx.lineTo(8, 30); ctx.quadraticCurveTo(8, 12, 32, 12); ctx.quadraticCurveTo(56, 12, 56, 30); ctx.lineTo(56, 56); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(8, 30); ctx.lineTo(0, 24); ctx.lineTo(8, 20); ctx.fill();  // 尾
        ctx.beginPath(); ctx.moveTo(24, 12); ctx.lineTo(27, 4); ctx.lineTo(31, 12); ctx.moveTo(35, 12); ctx.lineTo(38, 4); ctx.lineTo(42, 12); ctx.fill(); // 角
        break;
      case 'cat':
        ctx.beginPath(); ctx.arc(32, 36, 24, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(12, 22); ctx.lineTo(14, 6); ctx.lineTo(26, 16); ctx.fill();
        ctx.beginPath(); ctx.moveTo(52, 22); ctx.lineTo(50, 6); ctx.lineTo(38, 16); ctx.fill();
        break;
      case 'blob':
        ctx.beginPath(); ctx.moveTo(6, 56); ctx.quadraticCurveTo(0, 20, 32, 10); ctx.quadraticCurveTo(64, 20, 58, 56); ctx.closePath(); ctx.fill();
        break;
      case 'robot':
        rr(ctx, 10, 18, 44, 38, 6); ctx.fill();
        ctx.fillStyle = C.gray; ctx.fillRect(28, 6, 8, 12); circle(ctx, 32, 6, 4); ctx.fill();
        ctx.fillStyle = color;
        break;
      default:
        ctx.beginPath(); ctx.arc(32, 34, 24, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(16 + i * 12, 12); ctx.lineTo(20 + i * 12, 0); ctx.lineTo(24 + i * 12, 12); ctx.fill(); }
    }
  };
  ctx.fillStyle = color; body();
  // 眼睛
  ctx.fillStyle = C.white; circle(ctx, 24, 34, 6); ctx.fill(); circle(ctx, 40, 34, 6); ctx.fill();
  ctx.fillStyle = C.text;
  const ex = Math.sin(time / 700) * 1.5;
  if (mood === 'tongue') { ctx.beginPath(); ctx.arc(24, 36, 3, 0, Math.PI * 2); ctx.arc(40, 36, 3, 0, Math.PI * 2); ctx.fill(); }
  else { circle(ctx, 24 + ex, 34, 3); ctx.fill(); circle(ctx, 40 + ex, 34, 3); ctx.fill(); }
  // 嘴
  ctx.strokeStyle = C.text; ctx.lineWidth = 2; ctx.lineCap = 'round';
  if (mood === 'tongue') {
    ctx.beginPath(); ctx.arc(32, 44, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#f87171'; rr(ctx, 28, 44, 8, 12, 4); ctx.fill();
  } else if (mood === 'happy') {
    ctx.beginPath(); ctx.arc(32, 42, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#f472b6'; for (const [hx, hy] of [[50, 16], [60, 24], [12, 20]]) { ctx.beginPath(); ctx.arc(hx - 2, hy, 2, 0, Math.PI * 2); ctx.arc(hx + 2, hy, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.moveTo(hx - 4, hy + 1); ctx.lineTo(hx, hy + 6); ctx.lineTo(hx + 4, hy + 1); ctx.fill(); }
  } else {
    ctx.beginPath(); ctx.arc(32, 44, 5, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  ctx.restore();
}
