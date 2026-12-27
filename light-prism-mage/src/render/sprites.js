// 元件绘制(GDD 7.3):光源、花朵、平面镜、分光棱镜、滤色玻璃、石墙
import { PAL, font } from './palette.js';
import { COLOR_RGB, COLOR_HEX, scaledColor } from '../core/color.js';
import { degToRad } from '../core/geometry.js';

const TAU = Math.PI * 2;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${COLOR_RGB[color]},${alpha})`);
  g.addColorStop(1, `rgba(${COLOR_RGB[color]},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** 光源:圆润的萤火虫灯笼,灯芯呼吸缩放(1s 周期,0.9~1.1) */
export let LANTERN_SKIN = 'wood';
export function setLanternSkin(id) {
  LANTERN_SKIN = id;
}

export function drawEmitter(ctx, e, time, cell, scale = 1) {
  const { cx, cy } = e;
  const r = cell * 0.34 * scale;
  const breathe = 1 + 0.1 * Math.sin(TAU * time + (e.phase || 0));
  const rgb = COLOR_RGB[e.color];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, cx, cy, cell * 0.95 * scale * breathe, e.color, 0.35);
  ctx.restore();

  // 投影
  ctx.fillStyle = 'rgba(2,6,23,0.6)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r + 4, r * 0.9, r * 0.3, 0, 0, TAU);
  ctx.fill();

  // 出光口(朝向)
  const a = degToRad(e.angle);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  ctx.fillStyle = PAL.woodHi;
  ctx.beginPath();
  ctx.moveTo(r * 0.7, -r * 0.35);
  ctx.lineTo(r * 1.35, 0);
  ctx.lineTo(r * 0.7, r * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  if (LANTERN_SKIN === 'crystal') {
    // 水晶灯:六边形玻璃罩
    const body = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    body.addColorStop(0, '#cffafe');
    body.addColorStop(1, '#67e8f9');
    ctx.fillStyle = body;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      ctx.lineTo(cx + Math.cos(a) * r * 1.08, cy + Math.sin(a) * r * 1.08);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 1.05, r * 0.3, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(2,6,23,0.75)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, TAU);
    ctx.fill();
  } else if (LANTERN_SKIN === 'star') {
    // 星星灯:深色星形外壳
    const body = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    body.addColorStop(0, '#475569');
    body.addColorStop(1, '#1e293b');
    ctx.fillStyle = body;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const rr = i % 2 === 0 ? r * 1.18 : r * 0.75;
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PAL.accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#0b1220';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, TAU);
    ctx.fill();
  } else {
    // 灯笼木质外壳
    const body = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    body.addColorStop(0, PAL.woodHi);
    body.addColorStop(1, PAL.wood);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    // 顶部提环
    ctx.strokeStyle = PAL.woodDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 1.05, r * 0.3, Math.PI, 0);
    ctx.stroke();
    // 玻璃
    ctx.fillStyle = '#0b1220';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, TAU);
    ctx.fill();
  }
  // 灯芯
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = COLOR_HEX[e.color];
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42 * breathe, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.18 * breathe, 0, TAU);
  ctx.fill();
  ctx.restore();
  // 高光
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.35, cy - r * 0.42, r * 0.25, r * 0.14, -0.6, 0, TAU);
  ctx.fill();
}

/** 魔法花朵 */
export function drawTarget(ctx, t, time, cell, scale = 1) {
  const cx = t.cx + (t.nodDx || 0) * (t.nod || 0) * 6;
  const cy = t.cy + (t.nodDy || 0) * (t.nod || 0) * 6;
  const c = cell * scale;
  const stemTop = cy + c * 0.1;
  ctx.save();
  // 茎与叶
  ctx.strokeStyle = PAL.stem;
  ctx.lineWidth = 4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy + c * 0.5);
  ctx.quadraticCurveTo(cx + 3, cy + c * 0.3, cx, stemTop);
  ctx.stroke();
  ctx.fillStyle = PAL.stem;
  ctx.beginPath();
  ctx.ellipse(cx - c * 0.14, cy + c * 0.36, c * 0.13, c * 0.05, -0.5, 0, TAU);
  ctx.ellipse(cx + c * 0.14, cy + c * 0.3, c * 0.13, c * 0.05, 0.5, 0, TAU);
  ctx.fill();

  const lit = t.receivedColor > 0;
  const charging = lit && t.receivedColor === t.requiredColor;
  const brightness = 0.3 + 0.7 * Math.min(1, t.charge);
  const rgb = COLOR_RGB[t.requiredColor];
  const rgbArr = COLOR_RGB[t.requiredColor].split(',').map(Number);
  const scale3 = (s, a = 1) => `rgba(${Math.round(rgbArr[0] * s)},${Math.round(rgbArr[1] * s)},${Math.round(rgbArr[2] * s)},${a})`;

  // 光晕
  ctx.globalCompositeOperation = 'lighter';
  if (t.blooming) glow(ctx, cx, cy, c * 0.9, t.requiredColor, 0.55);
  else if (charging) glow(ctx, cx, cy, c * (0.6 + 0.3 * t.charge), t.requiredColor, 0.18 + 0.4 * t.charge);
  else if (lit) glow(ctx, cx, cy, c * 0.6, t.receivedColor, 0.25); // 收到了光,但颜色不对:显示收到颜色的淡光
  ctx.globalCompositeOperation = 'source-over';

  // 需求颜色指示环
  ctx.strokeStyle = scale3(1, 0.55);
  ctx.lineWidth = 2 * scale;
  ctx.setLineDash([4 * scale, 4 * scale]);
  ctx.beginPath();
  ctx.arc(cx, cy, c * 0.4, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);

  if (!t.blooming) {
    // 花苞:需求颜色 30% 亮度,蓄力时升到 100%
    ctx.fillStyle = scale3(brightness, 1);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + time * 0.2;
      ctx.ellipse(cx + Math.cos(a) * c * 0.14, cy + Math.sin(a) * c * 0.14, c * 0.11, c * 0.14, a, 0, TAU);
    }
    ctx.fill();
    ctx.fillStyle = scale3(Math.min(1, brightness + 0.25), 1);
    ctx.beginPath();
    ctx.arc(cx, cy, c * 0.16, 0, TAU);
    ctx.fill();
    // 蓄力进度环
    if (t.charge > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3.5 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, c * 0.31, -Math.PI / 2, -Math.PI / 2 + TAU * t.charge);
      ctx.stroke();
    }
  } else {
    // 绽放:8 片花瓣依次张开(每片间隔 40ms)
    for (let i = 0; i < 8; i++) {
      const open = Math.max(0, Math.min(1, (t.bloomTime - i * 0.04) / 0.35));
      const a = (i / 8) * TAU + Math.PI / 8;
      const dist = c * (0.12 + 0.3 * open);
      const pulse = 1 + 0.04 * Math.sin(time * 3 + i);
      ctx.save();
      ctx.translate(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist);
      ctx.rotate(a);
      ctx.fillStyle = scale3(1, 0.92);
      ctx.beginPath();
      ctx.ellipse(0, 0, c * 0.2 * open * pulse + c * 0.04, c * 0.11 * open + c * 0.03, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
    // 花心星星闪光
    const tw = 0.7 + 0.3 * Math.sin(time * 5);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    const sr = c * 0.17 * tw;
    for (let k = 0; k < 8; k++) {
      const ra = (k / 8) * TAU;
      const rr = k % 2 === 0 ? sr : sr * 0.4;
      ctx.lineTo(cx + Math.cos(ra) * rr, cy + Math.sin(ra) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** 平面镜:立于地面的银色石板,带斜向高光;旋转时高光沿镜面滑动一次(300ms) */
export function drawMirror(ctx, p, cell, scale = 1, ghost = false) {
  const half = (cell * 0.9 * scale) / 2;
  const a = degToRad(p.angle);
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const ax = p.cx - ux * half;
  const ay = p.cy - uy * half;
  const bx = p.cx + ux * half;
  const by = p.cy + uy * half;
  const line = (x1, y1, x2, y2, width, style) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.5;
  // 深色侧面(假 3D 厚度)
  line(ax, ay + 6, bx, by + 6, 12 * scale, PAL.side);
  // 石板底座
  const g = ctx.createLinearGradient(ax, ay, bx, by);
  g.addColorStop(0, PAL.mirrorA);
  g.addColorStop(1, PAL.mirrorB);
  line(ax, ay, bx, by, 10 * scale, PAL.mirrorEdge);
  line(ax, ay, bx, by, 7 * scale, g);
  // 斜向高光(旋转时滑动)
  let t = 0.3;
  if (p.rotAnim > 0) t = 1 - p.rotAnim / 0.3;
  const hl = 0.22;
  const lx = ax + (bx - ax) * (t - hl / 2);
  const ly = ay + (by - ay) * (t - hl / 2);
  const mx = ax + (bx - ax) * (t + hl / 2);
  const my = ay + (by - ay) * (t + hl / 2);
  ctx.globalCompositeOperation = 'lighter';
  line(lx, ly, mx, my, 3 * scale, 'rgba(255,255,255,0.75)');
  ctx.restore();
}

/** 分光棱镜:等腰直角三角形水晶,内部对角线发亮;有光穿过时更透明 */
export function drawSplitter(ctx, p, cell, scale = 1, lit = false, ghost = false) {
  const h = cell * 0.35 * scale;
  const x0 = p.cx - h;
  const y0 = p.cy - h;
  const x1 = p.cx + h;
  const y1 = p.cy + h;
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.5;
  // 侧面
  ctx.fillStyle = PAL.side;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + 6);
  ctx.lineTo(x1, y0 + 6);
  ctx.lineTo(x1, y1 + 6);
  ctx.closePath();
  ctx.fill();
  // 主体(上右三角,斜边 = 左上→右下 对角线)
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, PAL.prism);
  g.addColorStop(1, PAL.prismEdge);
  ctx.globalAlpha *= lit ? 0.92 : 0.6;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.lineTo(x1, y1);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = ghost ? 0.5 : 1;
  ctx.strokeStyle = PAL.prismEdge;
  ctx.lineWidth = 2.5 * scale;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // 内对角线
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = PAL.prismDiag;
  ctx.lineWidth = (lit ? 5 : 2.5) * scale;
  ctx.shadowBlur = lit ? 14 : 6;
  ctx.shadowColor = PAL.prismDiag;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // 内部小高光
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x0 + h * 0.5, y0 + h * 0.2);
  ctx.lineTo(x0 + h * 0.2, y0 + h * 0.5);
  ctx.stroke();
  ctx.restore();
}

/** 滤色玻璃:圆角彩色玻璃片,55% 透明,白色内描边 */
export function drawFilter(ctx, p, cell, scale = 1, ghost = false) {
  const w = cell * 0.3 * scale;
  const h = cell * 0.9 * scale;
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.5;
  ctx.translate(p.cx, p.cy);
  ctx.rotate(degToRad(p.angle));
  ctx.fillStyle = PAL.side;
  roundRect(ctx, -w / 2, -h / 2 + 6, w, h, w * 0.3);
  ctx.fill();
  const rgb = COLOR_RGB[p.color || 7];
  ctx.fillStyle = `rgba(${rgb},0.55)`;
  roundRect(ctx, -w / 2, -h / 2, w, h, w * 0.3);
  ctx.fill();
  ctx.strokeStyle = `rgba(${rgb},0.95)`;
  ctx.lineWidth = 2 * scale;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.5 * scale;
  roundRect(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, w * 0.2);
  ctx.stroke();
  ctx.restore();
}

/** 石墙:堆叠石块 + 顶部苔藓 + 明显内阴影 */
export function drawWall(ctx, w, cell, originX, originY) {
  const x = originX + w.x * cell;
  const y = originY + w.y * cell;
  const rnd = ((w.x * 73856093) ^ (w.y * 19349663)) >>> 0;
  const rand = (i) => ((rnd >> (i * 5)) & 31) / 31;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 1, cell - 2, cell - 2);
  ctx.clip();
  ctx.fillStyle = PAL.wall;
  ctx.fillRect(x, y, cell, cell);
  // 石块
  const rows = 3;
  const rh = cell / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : -cell * 0.2;
    let bx = x + offset;
    let k = 0;
    while (bx < x + cell) {
      const bw = cell * (0.35 + rand(r * 3 + k) * 0.2);
      const shade = 0.8 + rand(r * 5 + k + 1) * 0.35;
      ctx.fillStyle = `rgb(${Math.round(100 * shade)},${Math.round(116 * shade)},${Math.round(139 * shade)})`;
      roundRect(ctx, bx + 2, y + r * rh + 2, bw - 4, rh - 4, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.7)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, bx + 4, y + r * rh + 3, bw - 8, 3, 1.5);
      ctx.fill();
      bx += bw;
      k++;
    }
  }
  // 内阴影(传达"实心、光进不去")
  ctx.strokeStyle = 'rgba(2,6,23,0.6)';
  ctx.lineWidth = 6;
  ctx.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
  ctx.strokeStyle = 'rgba(2,6,23,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
  // 顶部苔藓
  ctx.fillStyle = PAL.moss;
  ctx.beginPath();
  ctx.moveTo(x, y + 9);
  for (let i = 0; i <= 8; i++) {
    const px = x + (i / 8) * cell;
    ctx.lineTo(px, y + 4 + rand(i + 9) * 7);
  }
  ctx.lineTo(x + cell, y);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 背包图标:元件缩小版,保证认知一致 */
export function drawPartIcon(ctx, type, color, cx, cy, cell, withLabel = true) {
  const fake = { cx, cy, angle: 0, color, rotAnim: 0 };
  ctx.save();
  if (type === 'mirror') drawMirror(ctx, fake, cell, 0.72);
  else if (type === 'splitter') drawSplitter(ctx, fake, cell, 0.72, false);
  else if (type === 'filter') drawFilter(ctx, { ...fake, angle: 90 }, cell, 0.72);
  else if (type === 'emitter') drawEmitter(ctx, { ...fake, color, angle: 0, phase: 0 }, 0, cell, 0.72);
  else if (type === 'target')
    drawTarget(
      ctx,
      { cx, cy, requiredColor: color || 7, charge: 0, blooming: false, bloomTime: 0, receivedColor: 0, hitColors: [], nod: 0, nodDx: 0, nodDy: 0 },
      0,
      cell,
      0.72
    );
  else if (type === 'wall') drawWall(ctx, { x: 0, y: 0 }, cell * 0.78, cx - (cell * 0.78) / 2, cy - (cell * 0.78) / 2);
  ctx.restore();
  // 镜子图标标注
  if (type === 'mirror' && withLabel) {
    ctx.fillStyle = PAL.mirrorEdge;
    ctx.font = font(11, 700);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('镜', cx, cy + cell * 0.42);
  }
}
