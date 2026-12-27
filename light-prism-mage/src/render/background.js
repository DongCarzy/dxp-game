// 背景:渐变、三层视差、地面网格、暗角
import { PAL, font } from './palette.js';

export const W = 1280;
export const H = 720;

let layers = null;
let vignette = null;
let layerTheme = null;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeLayer(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  return c;
}

function buildLayers(theme) {
  const LW = W + 24; // 两侧各留 12px 供视差偏移
  // 远景树影(移动 0.1 倍)
  const far = makeLayer(LW, H, (g, w, h) => {
    const rnd = mulberry32(11);
    g.fillStyle = theme.far;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w;
      const ht = 220 + rnd() * 260;
      const wd = 50 + rnd() * 70;
      g.beginPath();
      g.moveTo(x - wd / 2, h);
      g.quadraticCurveTo(x - wd * 0.6, h - ht * 0.55, x, h - ht);
      g.quadraticCurveTo(x + wd * 0.6, h - ht * 0.55, x + wd / 2, h);
      g.closePath();
      g.fill();
    }
  });
  // 中景藤蔓(移动 0.3 倍)
  const mid = makeLayer(LW, H, (g, w, h) => {
    const rnd = mulberry32(23);
    g.strokeStyle = theme.mid;
    g.lineWidth = 10;
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x0 = rnd() * w;
      g.beginPath();
      g.moveTo(x0, -10);
      let x = x0;
      let y = -10;
      while (y < h * (0.45 + rnd() * 0.3)) {
        const nx = x + (rnd() - 0.5) * 90;
        const ny = y + 60 + rnd() * 60;
        g.quadraticCurveTo(x + (rnd() - 0.5) * 60, (y + ny) / 2, nx, ny);
        x = nx;
        y = ny;
      }
      g.stroke();
      g.fillStyle = theme.leaf;
      for (let k = 0; k < 10; k++) {
        g.beginPath();
        g.ellipse(x0 + (rnd() - 0.5) * 140, rnd() * h * 0.55, 9, 5, rnd() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
  // 前景草丛(移动 0.6 倍)
  const near = makeLayer(LW, H, (g, w, h) => {
    const rnd = mulberry32(37);
    for (let i = 0; i < 180; i++) {
      const x = rnd() * w;
      const ht = 18 + rnd() * 42;
      const lean = (rnd() - 0.5) * 18;
      g.strokeStyle = rnd() > 0.5 ? theme.grass[0] : theme.grass[1];
      g.lineWidth = 3 + rnd() * 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, h);
      g.quadraticCurveTo(x + lean * 0.4, h - ht * 0.6, x + lean, h - ht);
      g.stroke();
    }
  });
  return { far, mid, near };
}

/** 背景主题(GDD 6.2 皮肤) */
export function setTheme(theme) {
  layerTheme = theme;
  layers = null; // 视差层按主题重建
}

function buildVignette() {
  return makeLayer(W, H, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, h * 0.95);
    grd.addColorStop(0, 'rgba(2,6,23,0)');
    grd.addColorStop(1, 'rgba(2,6,23,0.45)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
}

/** pointer: {x,y} 逻辑坐标,用于视差偏移 */
export function drawBackground(ctx, pointer, time) {
  const theme = layerTheme || { top: PAL.bgTop, bottom: PAL.bgBottom };
  if (!layers) layers = buildLayers(theme);
  const grd = ctx.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, theme.top);
  grd.addColorStop(1, theme.bottom);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, W, H);

  // 漂浮萤火(缓慢闪烁)
  const px = ((pointer?.x ?? W / 2) - W / 2) / (W / 2);
  const py = ((pointer?.y ?? H / 2) - H / 2) / (H / 2);
  const blit = (img, f) => {
    const ox = -12 - px * 12 * f;
    const oy = -py * 6 * f;
    ctx.drawImage(img, ox, oy);
  };
  blit(layers.far, 0.1);
  blit(layers.mid, 0.3);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const seed = i * 97.3;
    const fx = ((seed * 7.1) % W + W + px * 8) % W;
    const fy = 80 + ((seed * 3.7) % 420) + Math.sin(time * 0.6 + i) * 10;
    const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.3));
    const g2 = ctx.createRadialGradient(fx, fy, 0, fx, fy, 10);
    g2.addColorStop(0, `rgba(251,191,36,${a})`);
    g2.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(fx - 10, fy - 10, 20, 20);
  }
  ctx.restore();

  blit(layers.near, 0.6);
}

export function drawGrid(ctx, scene, hover) {
  const { originX, originY, cols, rows, cell } = scene;
  ctx.fillStyle = PAL.cell;
  ctx.fillRect(originX, originY, cols * cell, rows * cell);
  ctx.strokeStyle = PAL.gridLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= cols; i++) {
    const x = originX + i * cell + 0.5;
    ctx.moveTo(x, originY);
    ctx.lineTo(x, originY + rows * cell);
  }
  for (let j = 0; j <= rows; j++) {
    const y = originY + j * cell + 0.5;
    ctx.moveTo(originX, y);
    ctx.lineTo(originX + cols * cell, y);
  }
  ctx.stroke();
  // 外框
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(originX - 1, originY - 1, cols * cell + 2, rows * cell + 2);

  if (hover && hover.inside) {
    ctx.fillStyle = hover.valid ? PAL.valid : 'rgba(255,51,102,0.28)';
    ctx.fillRect(originX + hover.x * cell, originY + hover.y * cell, cell, cell);
    if (!hover.valid) {
      ctx.strokeStyle = PAL.invalid;
      ctx.lineWidth = 3;
      ctx.strokeRect(originX + hover.x * cell + 1.5, originY + hover.y * cell + 1.5, cell - 3, cell - 3);
    }
  }
}

export function drawVignette(ctx) {
  if (!vignette) vignette = buildVignette();
  ctx.drawImage(vignette, 0, 0);
}

export { font };
