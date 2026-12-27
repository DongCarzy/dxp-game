// 粒子系统:光尘、绽放环、滤色火花、全屏上升光尘、星星
export class Particles {
  constructor() {
    this.list = [];
  }

  spawn(p) {
    this.list.push({
      x: p.x,
      y: p.y,
      vx: p.vx || 0,
      vy: p.vy || 0,
      life: p.life,
      max: p.life,
      size: p.size || 3,
      color: p.color || '255,255,255',
      kind: p.kind || 'glow',
      gravity: p.gravity || 0,
      drag: p.drag ?? 1,
      alpha: p.alpha ?? 1,
    });
  }

  /** 花朵绽放:24 个粒子环状飘散(600ms) */
  bloomBurst(x, y, colorRgb) {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + Math.random() * 0.2;
      const sp = 70 + Math.random() * 60;
      this.spawn({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6, size: 3 + Math.random() * 3, color: colorRgb, kind: 'glow', drag: 0.9 });
    }
    this.spawn({ x, y, vx: 0, vy: 0, life: 0.5, size: 26, color: '255,255,255', kind: 'star' });
  }

  /** 蓄力光尘 */
  chargeDust(x, y, colorRgb) {
    const a = Math.random() * Math.PI * 2;
    const r = 18 + Math.random() * 14;
    this.spawn({
      x: x + Math.cos(a) * r,
      y: y + Math.sin(a) * r,
      vx: -Math.cos(a) * 22,
      vy: -Math.sin(a) * 22 - 10,
      life: 0.7,
      size: 1.5 + Math.random() * 1.5,
      color: colorRgb,
      kind: 'glow',
    });
  }

  /** 射线射入花朵的光晕粒子 */
  hitMote(x, y, colorRgb) {
    this.spawn({ x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 20, vy: -15 - Math.random() * 20, life: 0.5, size: 2, color: colorRgb, kind: 'glow' });
  }

  /** 滤色玻璃吸收颜色的火花 */
  filterSpark(x, y, colorRgb) {
    for (let i = 0; i < 3; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 70;
      this.spawn({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35, size: 2, color: colorRgb, kind: 'spark', drag: 0.85 });
    }
  }

  /** 新颜色出现:色彩精灵闪光 */
  colorPop(x, y, colorRgb) {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      this.spawn({ x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 0.7, size: 3, color: colorRgb, kind: 'glow', drag: 0.88 });
    }
  }

  /** 关卡完成:全屏光尘上升 */
  rise(W, H) {
    for (let i = 0; i < 70; i++) {
      this.spawn({ x: Math.random() * W, y: H + Math.random() * 60, vx: (Math.random() - 0.5) * 20, vy: -60 - Math.random() * 90, life: 1.6 + Math.random() * 1.2, size: 2 + Math.random() * 3, color: Math.random() > 0.5 ? '251,191,36' : '226,232,240', kind: 'glow' });
    }
  }

  update(dt) {
    const l = this.list;
    for (let i = l.length - 1; i >= 0; i--) {
      const p = l[i];
      p.life -= dt;
      if (p.life <= 0) {
        l.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      const d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy *= d;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  draw(ctx) {
    if (!this.list.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.list) {
      const k = p.life / p.max;
      const a = k * p.alpha;
      if (p.kind === 'star') {
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        const r = p.size * (1.4 - k * 0.4);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const rr = i % 2 === 0 ? r : r * 0.35;
          ctx.lineTo(p.x + Math.cos(ang) * rr, p.y + Math.sin(ang) * rr);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.strokeStyle = `rgba(${p.color},${a})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
        ctx.stroke();
      } else {
        const r = p.size * (0.6 + 0.6 * k);
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.2);
        grd.addColorStop(0, `rgba(${p.color},${a})`);
        grd.addColorStop(1, `rgba(${p.color},0)`);
        ctx.fillStyle = grd;
        ctx.fillRect(p.x - r * 2.2, p.y - r * 2.2, r * 4.4, r * 4.4);
      }
    }
    ctx.restore();
  }
}
