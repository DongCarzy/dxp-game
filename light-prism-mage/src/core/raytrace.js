// 2D 递归射线追踪引擎(严格按 GDD 第 4 节)
import { EPS, raySegment, rayCircle, rayRect, degToRad } from './geometry.js';

export const MAX_DEPTH = 15; // GDD 4.4 防死循环

/**
 * 构建某元件的碰撞体(GDD 3.3 表格)。
 * 元件需提供: kind, 以及 grid->world 所需字段:
 *   target:   cx, cy, cell
 *   mirror:   cx, cy, angle, cell
 *   splitter: cx, cy, cell(固定对角线,左上→右下)
 *   filter:   cx, cy, angle, cell
 *   wall:     x, y, cell, originX, originY(整格)
 * 每个碰撞体提供 test(ox,oy,dx,dy) → { t, tExit? } 或 null。
 */
export function buildColliders(scene) {
  const cell = scene.cell;
  const colliders = [];

  for (const t of scene.targets) {
    const cx = t.cx;
    const cy = t.cy;
    const r = cell * 0.4;
    colliders.push({
      kind: 'target',
      ref: t,
      // 圆碰撞体;射线终止于圆心
      test: (ox, oy, dx, dy) => {
        const t = rayCircle(ox, oy, dx, dy, cx, cy, r);
        return t === null ? null : { t };
      },
    });
  }

  for (const p of scene.parts) {
    if (p.type === 'mirror') {
      const half = (cell * 0.9) / 2;
      const a = degToRad(p.angle);
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const ax = p.cx - ux * half;
      const ay = p.cy - uy * half;
      const bx = p.cx + ux * half;
      const by = p.cy + uy * half;
      colliders.push({
        kind: 'mirror',
        ref: p,
        ax, ay, bx, by,
        nx: -uy, ny: ux, // 法线 = 线段垂线
        test: (ox, oy, dx, dy) => {
          const t = raySegment(ox, oy, dx, dy, ax, ay, bx, by);
          return t === null ? null : { t };
        },
      });
    } else if (p.type === 'splitter') {
      // 固定为格子对角线(左上→右下),长度 = cell * √2 * 0.7
      const half = (cell * Math.SQRT2 * 0.7) / 2;
      const ux = Math.SQRT1_2;
      const uy = Math.SQRT1_2;
      const ax = p.cx - ux * half;
      const ay = p.cy - uy * half;
      const bx = p.cx + ux * half;
      const by = p.cy + uy * half;
      colliders.push({
        kind: 'splitter',
        ref: p,
        ax, ay, bx, by,
        nx: -uy, ny: ux,
        test: (ox, oy, dx, dy) => {
          const t = raySegment(ox, oy, dx, dy, ax, ay, bx, by);
          return t === null ? null : { t };
        },
      });
    } else if (p.type === 'filter') {
      const hw = (cell * 0.3) / 2; // 沿元件朝向的半宽
      const hh = (cell * 0.9) / 2; // 垂直于朝向的半高
      const a = degToRad(p.angle);
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const vx = -uy;
      const vy = ux;
      const corners = [
        [p.cx + ux * hw + vx * hh, p.cy + uy * hw + vy * hh],
        [p.cx + ux * hw - vx * hh, p.cy + uy * hw - vy * hh],
        [p.cx - ux * hw - vx * hh, p.cy - uy * hw - vy * hh],
        [p.cx - ux * hw + vx * hh, p.cy - uy * hw + vy * hh],
      ];
      const edges = [
        [corners[0], corners[1]],
        [corners[1], corners[2]],
        [corners[2], corners[3]],
        [corners[3], corners[0]],
      ];
      colliders.push({
        kind: 'filter',
        ref: p,
        corners,
        // 与各边求交,取最近者为入射面,次近者为出射面
        test: (ox, oy, dx, dy) => {
          let t1 = Infinity;
          let t2 = Infinity;
          for (const [[ax, ay], [bx, by]] of edges) {
            const t = raySegment(ox, oy, dx, dy, ax, ay, bx, by);
            if (t !== null) {
              if (t < t1) {
                t2 = t1;
                t1 = t;
              } else if (t < t2) {
                t2 = t;
              }
            }
          }
          if (t1 === Infinity) return null;
          return { t: t1, tExit: t2 === Infinity ? t1 : t2 };
        },
      });
    }
  }

  for (const w of scene.walls) {
    const minX = scene.originX + w.x * cell;
    const minY = scene.originY + w.y * cell;
    const maxX = minX + cell;
    const maxY = minY + cell;
    colliders.push({
      kind: 'wall',
      ref: w,
      minX, minY, maxX, maxY,
      // 实心正方形 = 整格,射线终止于入射边
      test: (ox, oy, dx, dy) => {
        const r = rayRect(ox, oy, dx, dy, minX, minY, maxX, maxY);
        if (!r) return null;
        if (r.tEnter > EPS) return { t: r.tEnter };
        if (r.tExit > EPS) return { t: r.tExit };
        return null;
      },
    });
  }

  return colliders;
}

/** 每帧更新元件世界坐标(网格 → 世界) */
export function updateWorldCoords(scene) {
  const { cell, originX, originY } = scene;
  for (const e of scene.emitters) {
    e.cx = originX + (e.x + 0.5) * cell;
    e.cy = originY + (e.y + 0.5) * cell;
  }
  for (const t of scene.targets) {
    t.cx = originX + (t.x + 0.5) * cell;
    t.cy = originY + (t.y + 0.5) * cell;
  }
  for (const p of scene.parts) {
    p.cx = originX + (p.x + 0.5) * cell;
    p.cy = originY + (p.y + 0.5) * cell;
  }
}

/**
 * 对场景做一次完整的射线追踪。
 * 返回 { segments:[{ax,ay,bx,by,color,depth}], joints:[{x,y,color,kind}], rayCount }
 * 并把每朵花本帧收到的颜色写入 target.receivedColor / target.hitColors。
 */
export function trace(scene) {
  for (const t of scene.targets) {
    t.receivedColor = 0;
    t.hitColors = [];
  }
  const segments = [];
  const joints = [];
  // 碰撞体按脏标记重建(元件增删/移动/旋转时由 Scene 标记)
  if (scene.collidersDirty !== false || !scene.colliders) {
    scene.colliders = buildColliders(scene);
    scene.collidersDirty = false;
  }
  const colliders = scene.colliders;

  // 网格边界:射线离开网格即终止
  const minX = scene.originX;
  const minY = scene.originY;
  const maxX = minX + scene.cols * scene.cell;
  const maxY = minY + scene.rows * scene.cell;

  const stack = [];
  for (const e of scene.emitters) {
    const a = degToRad(e.angle);
    stack.push({
      x: e.cx,
      y: e.cy,
      dx: Math.cos(a),
      dy: Math.sin(a),
      color: e.color,
      depth: 0,
      ignore: null,
    });
  }

  let rayCount = 0;
  const GUARD = 4096; // 额外安全阀,正常关卡远不会触及

  while (stack.length) {
    const r = stack.pop();
    if (r.depth > MAX_DEPTH) continue; // GDD 4.4 超过深度立即终止
    rayCount++;
    if (rayCount > GUARD) break;

    const exit = rayRect(r.x, r.y, r.dx, r.dy, minX, minY, maxX, maxY);
    if (!exit) continue;
    let bestT = exit.tExit > EPS ? exit.tExit : Infinity;
    let best = null;

    for (const c of colliders) {
      if (c.ref === r.ignore) continue;
      const hit = c.test(r.x, r.y, r.dx, r.dy);
      if (hit && hit.t < bestT) {
        bestT = hit.t;
        best = hit;
        best.collider = c;
      }
    }

    if (bestT === Infinity) continue;
    const hx = r.x + r.dx * bestT;
    const hy = r.y + r.dy * bestT;

    if (!best) {
      // 到达边界
      segments.push({ ax: r.x, ay: r.y, bx: hx, by: hy, color: r.color, depth: r.depth });
      continue;
    }

    const c = best.collider;
    const kind = c.kind;
    let endX = hx;
    let endY = hy;

    if (kind === 'target') {
      const t = c.ref;
      // 射线终止于花朵圆心
      endX = t.cx;
      endY = t.cy;
      t.receivedColor |= r.color;
      if (!t.hitColors.includes(r.color)) t.hitColors.push(r.color);
      joints.push({ x: t.cx, y: t.cy, color: r.color, kind: 'target' });
    } else if (kind === 'mirror') {
      const dn = r.dx * c.nx + r.dy * c.ny;
      const rx = r.dx - 2 * dn * c.nx;
      const ry = r.dy - 2 * dn * c.ny;
      joints.push({ x: hx, y: hy, color: r.color, kind: 'mirror' });
      stack.push({ x: hx + rx * EPS, y: hy + ry * EPS, dx: rx, dy: ry, color: r.color, depth: r.depth + 1, ignore: null });
    } else if (kind === 'splitter') {
      const dn = r.dx * c.nx + r.dy * c.ny;
      const rx = r.dx - 2 * dn * c.nx;
      const ry = r.dy - 2 * dn * c.ny;
      joints.push({ x: hx, y: hy, color: r.color, kind: 'splitter' });
      // 穿透
      stack.push({ x: hx + r.dx * EPS, y: hy + r.dy * EPS, dx: r.dx, dy: r.dy, color: r.color, depth: r.depth + 1, ignore: null });
      // 反射
      stack.push({ x: hx + rx * EPS, y: hy + ry * EPS, dx: rx, dy: ry, color: r.color, depth: r.depth + 1, ignore: null });
    } else if (kind === 'filter') {
      const newColor = r.color & c.ref.color;
      joints.push({ x: hx, y: hy, color: r.color, kind: 'filter', absorbed: newColor === 0 ? r.color : (r.color & ~c.ref.color) });
      const ex = r.x + r.dx * best.tExit;
      const ey = r.y + r.dy * best.tExit;
      if (newColor > 0) {
        if (best.tExit > best.t) {
          segments.push({ ax: hx, ay: hy, bx: ex, by: ey, color: newColor, depth: r.depth, inside: true });
        }
        endX = hx;
        endY = hy;
        segments.push({ ax: r.x, ay: r.y, bx: endX, by: endY, color: r.color, depth: r.depth });
        stack.push({ x: ex + r.dx * EPS, y: ey + r.dy * EPS, dx: r.dx, dy: r.dy, color: newColor, depth: r.depth + 1, ignore: c.ref });
        continue;
      }
      // 被吸收:终止于入射面
    } else if (kind === 'wall') {
      joints.push({ x: hx, y: hy, color: r.color, kind: 'wall' });
    }

    segments.push({ ax: r.x, ay: r.y, bx: endX, by: endY, color: r.color, depth: r.depth });
  }

  return { segments, joints, rayCount };
}
