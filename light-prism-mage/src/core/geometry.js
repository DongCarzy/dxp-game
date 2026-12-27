// 2D 几何:射线与线段/圆/矩形的求交
export const EPS = 0.01; // GDD 第 4 节:防自相交 epsilon

/**
 * 射线 O + t·D 与线段 A→B 的最近正向交点。
 * 返回 t(沿射线距离)或 null。要求 t > EPS,0 <= u <= 1。
 */
export function raySegment(ox, oy, dx, dy, ax, ay, bx, by) {
  const ex = bx - ax;
  const ey = by - ay;
  const den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-9) return null; // 平行
  const px = ax - ox;
  const py = ay - oy;
  const t = (px * ey - py * ex) / den;
  if (t <= EPS) return null;
  const u = (px * dy - py * dx) / den;
  if (u < 0 || u > 1) return null;
  return t;
}

/**
 * 射线与圆的交点。返回最近的 t > EPS(若起点在圆内则返回出射点),无交返回 null。
 */
export function rayCircle(ox, oy, dx, dy, cx, cy, r) {
  const px = ox - cx;
  const py = oy - cy;
  const b = px * dx + py * dy;
  const c = px * px + py * py - r * r;
  const disc = b * b - c;
  if (disc < 0) return null;
  const s = Math.sqrt(disc);
  const t1 = -b - s;
  if (t1 > EPS) return t1;
  const t2 = -b + s;
  if (t2 > EPS) return t2;
  return null;
}

/**
 * 射线与轴对齐矩形的入射距离(slab 法)。返回 { tEnter, tExit } 或 null。
 */
export function rayRect(ox, oy, dx, dy, minX, minY, maxX, maxY) {
  let tmin = -Infinity;
  let tmax = Infinity;
  if (Math.abs(dx) < 1e-9) {
    if (ox < minX || ox > maxX) return null;
  } else {
    const t1 = (minX - ox) / dx;
    const t2 = (maxX - ox) / dx;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
  }
  if (Math.abs(dy) < 1e-9) {
    if (oy < minY || oy > maxY) return null;
  } else {
    const t1 = (minY - oy) / dy;
    const t2 = (maxY - oy) / dy;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
  }
  if (tmax < Math.max(tmin, 0)) return null;
  return { tEnter: tmin, tExit: tmax };
}

/** 单位向量旋转(角度为弧度) */
export function rotate(x, y, ang) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [x * c - y * s, x * s + y * c];
}

/** 点到线段的距离平方(用于拾取) */
export function distToSegmentSq(px, py, ax, ay, bx, by) {
  const ex = bx - ax;
  const ey = by - ay;
  const len2 = ex * ex + ey * ey;
  let u = len2 > 0 ? ((px - ax) * ex + (py - ay) * ey) / len2 : 0;
  u = Math.max(0, Math.min(1, u));
  const qx = ax + u * ex;
  const qy = ay + u * ey;
  return (px - qx) * (px - qx) + (py - qy) * (py - qy);
}

export function degToRad(d) {
  return (d * Math.PI) / 180;
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
