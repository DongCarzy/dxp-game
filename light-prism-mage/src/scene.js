// 场景:关卡实体、网格坐标、放置规则、背包、每帧追踪与花朵蓄力
import { trace, updateWorldCoords } from './core/raytrace.js';

export const CELL = 64;
export const GRID_COLS = 10;
export const GRID_ROWS = 7;
// 网格在 1280×720 逻辑画布中的位置(居中,顶部留 HUD,底部留背包)
export const GRID_X = 320;
export const GRID_Y = 84;

export const MOVABLE_TYPES = ['mirror', 'splitter', 'filter'];
export const PART_NAME = { mirror: '镜子', splitter: '分光棱镜', filter: '滤色玻璃' };

export function invKey(type, color) {
  return color ? `${type}:${color}` : type;
}

let nextPartId = 1;

export class Scene {
  constructor(level) {
    this.level = level;
    this.cols = level.gridSize.cols;
    this.rows = level.gridSize.rows;
    this.cell = CELL;
    this.originX = Math.round(640 - (this.cols * this.cell) / 2);
    this.originY = GRID_Y;
    this.emitters = level.emitters.map((e) => ({ ...e, kind: 'emitter', phase: Math.random() * Math.PI * 2 }));
    this.targets = level.targets.map((t) => ({
      ...t,
      kind: 'target',
      charge: 0,
      blooming: false,
      bloomTime: 0,
      receivedColor: 0,
      hitColors: [],
      nod: 0,
      nodDx: 0,
      nodDy: 0,
    }));
    this.walls = (level.walls || []).map((w) => ({ ...w, kind: 'wall' }));
    this.parts = [];
    this.inventoryTotal = new Map();
    for (const it of level.inventory) {
      const k = invKey(it.type, it.color);
      this.inventoryTotal.set(k, (this.inventoryTotal.get(k) || 0) + it.count);
    }
    this.solution = level.solution || [];
    this.sandbox = !!level.sandbox;
    this.colliders = [];
    this.collidersDirty = true;
    this.traceResult = { segments: [], joints: [], rayCount: 0 };
    this.dragging = null; // 正在拖拽的元件(位置连续)
    this.allBloomingTime = 0;
    this.updateWorld();
  }

  updateWorld() {
    this.refreshLists();
    updateWorldCoords(this);
    this.collidersDirty = true;
  }

  // ---------- 坐标转换 ----------
  cellCenter(x, y) {
    return { x: this.originX + (x + 0.5) * this.cell, y: this.originY + (y + 0.5) * this.cell };
  }
  /** 世界坐标 → 网格坐标(可为小数,拖拽中用) */
  worldToGrid(wx, wy) {
    return { x: (wx - this.originX) / this.cell - 0.5, y: (wy - this.originY) / this.cell - 0.5 };
  }
  /** 沙盒:光源/花朵/墙作为可编辑元件,每帧从 parts 重建场景列表(状态保存在元件对象上) */
  initPart(p) {
    if (p.type === 'emitter') {
      p.kind = 'emitter';
      p.phase = Math.random() * Math.PI * 2;
    } else if (p.type === 'target') {
      p.kind = 'target';
      p.requiredColor = p.color || 7;
      p.charge = 0;
      p.blooming = false;
      p.bloomTime = 0;
      p.receivedColor = 0;
      p.hitColors = [];
      p.nod = 0;
      p.nodDx = 0;
      p.nodDy = 0;
    } else if (p.type === 'wall') {
      p.kind = 'wall';
    }
    return p;
  }
  refreshLists() {
    if (!this.sandbox) return;
    this.emitters = this.parts.filter((p) => p.type === 'emitter');
    this.targets = this.parts.filter((p) => p.type === 'target');
    this.walls = this.parts.filter((p) => p.type === 'wall');
  }

  /** 世界坐标 → 所在格子(整数) */
  cellAt(wx, wy) {
    const gx = Math.floor((wx - this.originX) / this.cell);
    const gy = Math.floor((wy - this.originY) / this.cell);
    if (gx < 0 || gy < 0 || gx >= this.cols || gy >= this.rows) return null;
    return { x: gx, y: gy };
  }
  inGrid(x, y) {
    return x >= 0 && y >= 0 && x < this.cols && y < this.rows;
  }

  // ---------- 占用查询 ----------
  fixedAt(x, y) {
    if (this.sandbox) return null; // 沙盒中所有东西都是元件,由 partAt 处理
    for (const e of this.emitters) if (e.x === x && e.y === y) return e;
    for (const t of this.targets) if (t.x === x && t.y === y) return t;
    for (const w of this.walls) if (w.x === x && w.y === y) return w;
    return null;
  }
  partAt(x, y, except = null) {
    for (const p of this.parts) {
      if (p === except || p.floating) continue;
      if (p.x === x && p.y === y) return p;
    }
    return null;
  }
  /** 拖拽的元件是否落在网格内(允许半格误差:元件中心在网格范围内) */
  isInsideGridFloat(x, y) {
    return x >= -0.5 && y >= -0.5 && x <= this.cols - 0.5 && y <= this.rows - 0.5;
  }
  canPlace(x, y, except = null) {
    if (!this.inGrid(x, y)) return false;
    if (this.fixedAt(x, y)) return false;
    if (this.partAt(x, y, except)) return false;
    return true;
  }

  // ---------- 背包 ----------
  placedCount(type, color) {
    const k = invKey(type, color);
    let n = 0;
    for (const p of this.parts) if (invKey(p.type, p.color) === k) n++;
    return n;
  }
  inventoryLeft(type, color) {
    return (this.inventoryTotal.get(invKey(type, color)) || 0) - this.placedCount(type, color);
  }
  /** 背包槽位列表(带剩余数量) */
  inventorySlots() {
    const slots = [];
    for (const [k, total] of this.inventoryTotal) {
      const [type, c] = k.split(':');
      const color = c ? parseInt(c, 10) : 0;
      slots.push({ key: k, type, color: color || null, total, left: this.inventoryLeft(type, color || undefined) });
    }
    return slots;
  }

  // ---------- 元件操作 ----------
  addPart(type, x, y, angle = 0, color = 0) {
    const p = { id: nextPartId++, type, x, y, angle, color: color || 0, rotAnim: 0, landAnim: 0, cx: 0, cy: 0, floating: false };
    this.initPart(p);
    this.parts.push(p);
    this.updateWorld();
    return p;
  }
  removePart(p) {
    const i = this.parts.indexOf(p);
    if (i >= 0) this.parts.splice(i, 1);
    this.updateWorld();
  }
  findPart(id) {
    return this.parts.find((p) => p.id === id) || null;
  }
  /** 序列化当前布局(用于撤销/重做) */
  snapshot() {
    return this.parts.map((p) => ({ type: p.type, x: p.x, y: p.y, angle: p.angle, color: p.type === 'target' ? p.requiredColor : p.color }));
  }
  restore(snap) {
    this.parts = snap.map((s) =>
      this.initPart({ id: nextPartId++, type: s.type, x: s.x, y: s.y, angle: s.angle, color: s.color, rotAnim: 0, landAnim: 0, cx: 0, cy: 0, floating: false })
    );
    this.updateWorld();
  }

  // ---------- 每帧更新 ----------
  update(dt) {
    this.collidersDirty = true; // 元件可能被拖拽/旋转,每帧重建(元件数量少,代价可忽略)
    const t0 = performance.now();
    this.traceResult = trace(this);
    this.traceMs = performance.now() - t0;

    // 花朵判定与蓄力(GDD 3.4)
    for (const t of this.targets) {
      if (t.blooming) {
        t.bloomTime += dt;
        continue;
      }
      if (t.receivedColor === t.requiredColor && t.requiredColor !== 0) {
        const before = t.charge;
        t.charge = Math.min(1, t.charge + dt);
        if (before < 1 && t.charge >= 1) {
          t.blooming = true;
          t.bloomTime = 0;
          t.justBloomed = true;
        }
      } else {
        t.charge = 0;
      }
    }

    // 所有的花都绽放 → 关卡完成计时
    if (this.targets.length && this.targets.every((t) => t.blooming)) {
      this.allBloomingTime += dt;
    } else {
      this.allBloomingTime = 0;
    }
    for (const p of this.parts) {
      if (p.rotAnim > 0) p.rotAnim = Math.max(0, p.rotAnim - dt);
      if (p.landAnim > 0) p.landAnim = Math.max(0, p.landAnim - dt);
    }
    for (const t of this.targets) {
      if (t.nod > 0) t.nod = Math.max(0, t.nod - dt);
    }
  }

  isComplete() {
    return this.targets.length > 0 && this.targets.every((t) => t.blooming);
  }

  /** 当前光路签名(用于卡关检测) */
  lightSignature() {
    return this.traceResult.segments.map((s) => `${s.ax.toFixed(1)},${s.ay.toFixed(1)},${s.bx.toFixed(1)},${s.by.toFixed(1)},${s.color}`).join('|');
  }
}
