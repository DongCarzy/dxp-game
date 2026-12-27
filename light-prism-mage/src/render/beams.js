// 光束:三层叠加发光(lighter)+ 半分辨率辉光层(shadowBlur)+ 交汇光斑
import { COLOR_RGB, COLOR_HEX } from '../core/color.js';

let glowCanvas = null;

const LAYERS = [
  { w: 16, a: 0.12 },
  { w: 7, a: 0.35 },
  { w: 2, core: true },
];
const INNER_LAYERS = [
  { w: 7, a: 0.12 },
  { w: 3, a: 0.35 },
  { w: 1.5, core: true },
];

export function drawBeams(ctx, traceResult, W, H, time) {
  if (!glowCanvas) {
    glowCanvas = document.createElement('canvas');
    glowCanvas.width = W / 2;
    glowCanvas.height = H / 2;
  }
  const g = glowCanvas.getContext('2d');
  g.setTransform(0.5, 0, 0, 0.5, 0, 0);
  g.clearRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // 辉光层
  for (const s of traceResult.segments) {
    g.strokeStyle = `rgba(${COLOR_RGB[s.color]},0.6)`;
    g.lineWidth = 6;
    g.shadowBlur = 18;
    g.shadowColor = COLOR_HEX[s.color];
    g.beginPath();
    g.moveTo(s.ax, s.ay);
    g.lineTo(s.bx, s.by);
    g.stroke();
  }
  // 交汇/反射点光斑
  for (const j of traceResult.joints) {
    const r = 26;
    const grd = g.createRadialGradient(j.x, j.y, 0, j.x, j.y, r);
    grd.addColorStop(0, `rgba(${COLOR_RGB[j.color]},0.55)`);
    grd.addColorStop(1, `rgba(${COLOR_RGB[j.color]},0)`);
    g.fillStyle = grd;
    g.beginPath();
    g.arc(j.x, j.y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.shadowBlur = 0;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(glowCanvas, 0, 0, W, H);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // 核心三层:外层宽而淡 → 中层 → 白色细核心
  for (const s of traceResult.segments) {
    const layers = s.inside ? INNER_LAYERS : LAYERS;
    const rgb = COLOR_RGB[s.color];
    for (const L of layers) {
      ctx.strokeStyle = L.core ? 'rgba(255,255,255,0.95)' : `rgba(${rgb},${L.a})`;
      ctx.lineWidth = L.w;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay);
      ctx.lineTo(s.bx, s.by);
      ctx.stroke();
    }
  }
  // 沿光束流动的微光点,增加"活"的感觉
  const speed = 140;
  for (const s of traceResult.segments) {
    const len = Math.hypot(s.bx - s.ax, s.by - s.ay);
    if (len < 20) continue;
    const n = Math.max(1, Math.floor(len / 90));
    for (let i = 0; i < n; i++) {
      const t = ((time * speed + i * 90 + s.ax * 0.37) % len) / len;
      const x = s.ax + (s.bx - s.ax) * t;
      const y = s.ay + (s.by - s.ay) * t;
      ctx.fillStyle = `rgba(${COLOR_RGB[s.color]},0.9)`;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
