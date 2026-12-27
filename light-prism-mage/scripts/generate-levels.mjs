#!/usr/bin/env node
// 关卡生成器:按难度曲线生成 25~100 关,并用游戏引擎逐关验证
//
// 每一关都满足:
//   - 空布局不能过关
//   - 官方解法 2 秒内全部花朵开放
//   - 解法元件与背包数量完全一致(starParts = 解法元件数,3 星条件)
//   - 元件不与光源/花朵/墙/其他元件重叠
//
// 用法(在 light-prism-mage 目录):
//   node scripts/generate-levels.mjs            生成 25~100
//   node scripts/generate-levels.mjs 25 40      只生成 25~40
// 生成后请运行 node scripts/build-levels.mjs 与 node test/selftest.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Scene } from '../src/scene.js';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', 'src', 'levels');
const COLS = 10;
const ROWS = 7;

// ---------- 随机数(每关固定种子,可复现) ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- 方向 / 元件约定 ----------
const DIRS = { R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1] };
const ANGLE = { R: 0, D: 90, L: 180, U: 270 };
const PERP = { R: ['D', 'U'], L: ['D', 'U'], D: ['R', 'L'], U: ['R', 'L'] };
/** 镜子角度:把方向 a 的光折到方向 b */
function mirrorAngle(a, b) {
  const s = new Set([a, b]);
  if (s.has('R') && s.has('D')) return 45;
  if (s.has('L') && s.has('U')) return 45;
  if (s.has('R') && s.has('U')) return 135;
  if (s.has('L') && s.has('D')) return 135;
  throw new Error(`bad turn ${a}->${b}`);
}
/** 分光镜对方向 d 的光:穿透 d,反射到 splitReflect[d] */
const SPLIT_REFLECT = { R: 'D', L: 'U', D: 'R', U: 'L' };
const key = (x, y) => `${x},${y}`;
const inGrid = (x, y) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
const R = 1, G = 2, B = 4, Y = 3, M = 5, C = 6, W = 7;
const COMPONENTS = (c) => [R, G, B].filter((k) => c & k);
const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];
const randInt = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));

// ---------- 章节与标题 ----------
const CHAPTERS = {
  7: '琥珀沙漠', 8: '珊瑚浅海', 9: '薄雾山谷', 10: '镜子花园', 11: '熔岩洞窟', 12: '极光雪原',
  13: '萤光沼泽', 14: '时钟小镇', 15: '云端车站', 16: '糖果矿坑', 17: '落日港湾', 18: '翡翠迷宫',
  19: '星屑荒原', 20: '甜梦岛', 21: '月背环形山', 22: '永恒灯塔', 23: '光之国境', 24: '镜之海', 25: '晨曦草原',
};
const TITLES = {
  relay: ['折返小径', '三次回眸', '绕过石墙', '光之走廊', '曲径通幽', '山重水复', '柳暗花明', '回旋楼梯', '穿林打叶', '九曲回廊', '峰回路转', '长路弯弯', '折角长廊', '镜中山路', '盘旋塔道', '迷雾回廊'],
  split: ['一束变多束', '三朵花开', '四喜临门', '满园春色', '光雨纷飞', '花开五瓣', '齐放', '万花筒', '满树繁花', '光之喷泉', '五子登科', '花团锦簇', '星光点点', '一树百获', '处处花开', '遍地生花'],
  filter: ['拆解彩虹', '白光深处', '提取纯色', '分门别类', '颜色筛子', '光的过滤', '抽丝剥茧', '提纯', '三原色', '拆光盒', '棱镜之后', '滤光工坊', '去芜存菁', '色之分解', '筛出光色', '纯色之道'],
  mix: ['双光合璧', '汇流成川', '相聚成彩', '光的约定', '殊途同归', '两全其美', '三江汇流', '同心协力', '光之会师', '百川归海', '彩虹之约', '汇聚', '合光', '异途同归', '五彩交融', '光之圆舞'],
  combo: ['光影交响', '分解再汇合', '层层递进', '光之迷宫', '双重奏', '协奏曲', '大合奏', '光影织锦', '错落有致', '繁复之美', '光影万花筒', '千回百转', '光之密语', '精雕细琢', '登峰造极', '光的终极考验'],
};
const HINT_ITEM = { relay: 'mirror', split: 'splitter', filter: 'filter', mix: 'mirror', combo: 'splitter' };

// ---------- 难度曲线 ----------
/** 返回某关的生成配置 */
function plan(id) {
  const ch = Math.ceil(id / 4);
  // 终章:四种最难模式各一关,作为终极考验
  const finale = { 97: 'combo', 98: 'split', 99: 'relay', 100: 'mix' };
  if (finale[id]) return { family: finale[id], tier: 3, chapter: ch };
  // 第 7~12 章(25~48)进阶;第 13~18 章(49~72)困难;第 19~25 章(73~100)大师
  if (ch <= 12) {
    const cycle = ['relay', 'split', 'mix', 'filter'];
    return { family: cycle[id % 4], tier: 2, chapter: ch };
  }
  if (ch <= 18) {
    const cycle = ['relay', 'filter', 'split', 'combo', 'mix', 'combo'];
    return { family: cycle[id % 6], tier: 3, chapter: ch };
  }
  const cycle = ['combo', 'relay', 'mix', 'combo', 'filter', 'split', 'combo'];
  return { family: cycle[id % 7], tier: 4, chapter: ch };
}

// ---------- 关卡构造工具 ----------
class Builder {
  constructor() {
    this.emitters = []; this.targets = []; this.walls = []; this.solution = [];
    this.used = new Set();          // 所有占用格子(光源/花朵/墙/元件)
    this.beamCells = new Set();     // 光束经过的格子(不放墙)
  }
  occupy(x, y, what) {
    const k = key(x, y);
    if (!inGrid(x, y) || this.used.has(k)) throw new Error(`overlap at ${k} (${what})`);
    this.used.add(k);
  }
  emitter(x, y, dir, color) { this.occupy(x, y, 'emitter'); this.emitters.push({ x, y, angle: ANGLE[dir], color }); }
  target(x, y, color) { this.occupy(x, y, 'target'); this.targets.push({ x, y, requiredColor: color }); }
  wall(x, y) { this.occupy(x, y, 'wall'); this.walls.push({ x, y }); }
  part(type, x, y, angle, color) {
    this.occupy(x, y, type);
    const p = { type, x, y, angle: angle || 0 };
    if (color) p.color = color;
    this.solution.push(p);
  }
  /** 从 (x,y) 沿 dir 走 len 格,记录经过的格子(不含起点,含终点) */
  beam(x, y, dir, len, includeEnd = true) {
    const [dx, dy] = DIRS[dir];
    for (let i = 1; i <= len; i++) {
      const cx = x + dx * i, cy = y + dy * i;
      if (!inGrid(cx, cy)) return null;
      if (i < len || includeEnd) this.beamCells.add(key(cx, cy));
    }
    return [x + dx * len, y + dy * len];
  }
  /**
   * 镜子接力:从 start 沿 dir 出发,转 turns 次,最后一段末端放目标。
   * forbidden(x,y):元件不可放置的格子(例如别的光路所在行)
   */
  relay(start, dir, turns, rand, { minLen = 1, maxLen = 4, forbidden = null } = {}) {
    let [x, y] = start;
    let d = dir;
    const totalTurns = turns;
    for (let i = 0; i < totalTurns; i++) {
      // 本段长度:保证转弯点不在边缘(留出下一段空间)
      const len = randInt(rand, minLen, maxLen);
      const end = this.beam(x, y, d, len);
      if (!end) return null;
      const [tx, ty] = end;
      if (tx < 1 || tx > COLS - 2 || ty < 1 || ty > ROWS - 2) return null;
      const nd = pick(rand, PERP[d]);
      // 下一段至少要有 1 格 + 终点,粗略检查方向空间
      const [ndx, ndy] = DIRS[nd];
      const room = ndx ? (ndx > 0 ? COLS - 1 - tx : tx) : (ndy > 0 ? ROWS - 1 - ty : ty);
      if (room < 2) return null;
      if (forbidden && forbidden(tx, ty)) return null;
      if (this.used.has(key(tx, ty))) return null;
      this.part('mirror', tx, ty, mirrorAngle(d, nd));
      x = tx; y = ty; d = nd;
    }
    // 最后一段:终点放目标
    const [dx, dy] = DIRS[d];
    const room = dx ? (dx > 0 ? COLS - 1 - x : x) : (dy > 0 ? ROWS - 1 - y : y);
    if (room < 1) return null;
    const len = randInt(rand, 1, Math.min(maxLen, room));
    const end = this.beam(x, y, d, len);
    if (!end) return null;
    return { x: end[0], y: end[1], dir: d };
  }
}

// ---------- 关卡模式 ----------
/** 模式 1:镜子接力(可带一个分光镜,终点分成两朵花) */
function genRelay(rand, tier) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const b = new Builder();
    const color = pick(rand, [R, G, B, Y, M, C]);
    const starts = [{ x: 0, y: randInt(rand, 1, 5), dir: 'R' }, { x: 9, y: randInt(rand, 1, 5), dir: 'L' }, { x: randInt(rand, 1, 8), y: 0, dir: 'D' }, { x: randInt(rand, 1, 8), y: 6, dir: 'U' }];
    const s = pick(rand, starts);
    b.emitter(s.x, s.y, s.dir, color);
    const turns = tier === 1 ? randInt(rand, 2, 3) : tier === 2 ? 3 : tier === 3 ? randInt(rand, 3, 4) : 4;
    const end = b.relay([s.x, s.y], s.dir, turns, rand, { minLen: tier === 1 ? 1 : 2, maxLen: 4 });
    if (!end) continue;
    const useSplit = tier === 1 ? false : tier === 2 ? rand() < 0.5 : true;
    if (!useSplit) {
      if (b.used.has(key(end.x, end.y))) continue;
      b.target(end.x, end.y, color);
    } else {
      // 终点前的格子放分光镜:穿透到终点,反射分支再放一朵花
      const [dx, dy] = DIRS[end.dir];
      const sx = end.x - dx, sy = end.y - dy;
      if (b.used.has(key(sx, sy))) continue;
      b.part('splitter', sx, sy, 0);
      if (b.used.has(key(end.x, end.y))) continue;
      b.target(end.x, end.y, color);
      const rd = SPLIT_REFLECT[end.dir];
      const bl = randInt(rand, 1, 3);
      const be = b.beam(sx, sy, rd, bl);
      if (!be || b.used.has(key(be[0], be[1]))) continue;
      b.target(be[0], be[1], color);
    }
    decorateWalls(b, rand, tier === 1 ? 3 : 5);
    return finish(b, 'relay', rand, color);
  }
  return null;
}

/** 模式 2:分光树(一束同色光分成 2~5 朵花);tier≥2 时分支上加一面镜子拐弯 */
function genSplit(rand, tier) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const b = new Builder();
    const color = pick(rand, [R, G, B, Y, M, C]);
    const fromRight = rand() < 0.5;
    const row = randInt(rand, 1, 5);
    const nTargets = tier === 1 ? randInt(rand, 3, 4) : tier === 2 ? randInt(rand, 3, 4) : tier === 3 ? randInt(rand, 4, 5) : 5;
    if (fromRight) b.emitter(9, row, 'L', color); else b.emitter(0, row, 'R', color);
    const dir = fromRight ? 'L' : 'R';
    const step = fromRight ? -1 : 1;
    const need = nTargets - 1;                      // 分光镜数量
    const xs = [];
    let x = fromRight ? 9 : 0;
    for (let i = 0; i < need; i++) {
      x += step * randInt(rand, 1, 2);
      if (x < 1 || x > 8) break;
      xs.push(x);
    }
    if (xs.length < need) continue;
    const reflectDir = SPLIT_REFLECT[dir];          // L→U, R→D
    const rd = DIRS[reflectDir][1];
    let ok = true;
    xs.forEach((sx, i) => {
      if (!ok) return;
      b.part('splitter', sx, row, 0);
      const branchLen = randInt(rand, 1, 2);
      const bend = tier === 4 ? true : tier >= 2 && rand() < 0.5;
      let end = b.beam(sx, row, reflectDir, branchLen);
      if (!end) { ok = false; return; }
      if (bend) {
        // 分支拐弯:镜子转向水平,再走一段
        if (b.used.has(key(end[0], end[1]))) { ok = false; return; }
        const hd = rand() < 0.5 ? 'R' : 'L';
        const hroom = hd === 'R' ? COLS - 1 - end[0] : end[0];
        if (hroom < 2) { ok = false; return; }
        b.part('mirror', end[0], end[1], mirrorAngle(reflectDir, hd));
        const e2 = b.beam(end[0], end[1], hd, randInt(rand, 1, Math.min(2, hroom)));
        if (!e2 || b.used.has(key(e2[0], e2[1]))) { ok = false; return; }
        b.target(e2[0], e2[1], color);
      } else {
        if (b.used.has(key(end[0], end[1]))) { ok = false; return; }
        b.target(end[0], end[1], color);
      }
    });
    if (!ok) continue;
    // 主光束末端:最后一朵花
    const lastX = xs[xs.length - 1] + step * randInt(rand, 1, 2);
    if (lastX < 0 || lastX > 9 || b.used.has(key(lastX, row))) continue;
    b.beam(xs[xs.length - 1], row, dir, Math.abs(lastX - xs[xs.length - 1]));
    b.target(lastX, row, color);
    // 分支方向上"反向"那一侧留白,随机在两侧放墙做装饰
    decorateWalls(b, rand, tier === 1 ? 2 : 4);
    return finish(b, 'split', rand, color);
  }
  return null;
}

/** 模式 3:滤色分解(复合色光源拆成 2~3 个纯色目标);tier≥3 时分支先拐弯再过滤 */
function genFilter(rand, tier) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const b = new Builder();
    const composite = tier === 1 ? pick(rand, [Y, M, C]) : tier === 2 ? pick(rand, [Y, M, C, W, W]) : W;
    const comps = COMPONENTS(composite);
    const fromRight = rand() < 0.5;
    const row = randInt(rand, 1, 5);
    const dir = fromRight ? 'L' : 'R';
    if (fromRight) b.emitter(9, row, 'L', composite); else b.emitter(0, row, 'R', composite);
    const step = fromRight ? -1 : 1;
    const reflectDir = SPLIT_REFLECT[dir];
    let ok = true;
    let x = fromRight ? 9 : 0;
    for (let i = 0; i < comps.length - 1; i++) {
      x += step * randInt(rand, 1, 2);
      if (x < 1 || x > 8) { ok = false; break; }
      b.part('splitter', x, row, 0);
      let len = randInt(rand, 1, 2);
      let end = b.beam(x, row, reflectDir, len);
      if (!end) { ok = false; break; }
      const [fx, fy] = end;
      if (b.used.has(key(fx, fy))) { ok = false; break; }
      b.part('filter', fx, fy, 90, comps[i]);
      const fe = b.beam(fx, fy, reflectDir, 1);
      if (!fe || b.used.has(key(fe[0], fe[1]))) { ok = false; break; }
      b.target(fe[0], fe[1], comps[i]);
    }
    if (!ok) continue;
    // 主光束末端:水平滤片 + 目标(取最后一个分量)
    const lastC = comps[comps.length - 1];
    const fx = x + step * randInt(rand, 1, 2);
    const tx = fx + step;
    if (fx < 0 || fx > 9 || tx < 0 || tx > 9 || b.used.has(key(fx, row)) || b.used.has(key(tx, row))) continue;
    b.part('filter', fx, row, 0, lastC);
    b.beam(x, row, dir, Math.abs(fx - x) + 1);
    b.target(tx, row, lastC);
    decorateWalls(b, rand, tier === 1 ? 2 : 4);
    return finish(b, 'filter', rand, composite);
  }
  return null;
}

/** 模式 4:汇合混色(2~3 个单色光源汇成一朵复合色花)
 *  主光束沿花朵所在行直射;其余分量从上/下方经两折(下→右→下)汇入花朵 */
function genMix(rand, tier) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const b = new Builder();
    const composite = tier === 1 ? pick(rand, [Y, M, C]) : W; // 高难度固定为三路汇合成白光
    const comps = COMPONENTS(composite);
    const row = randInt(rand, 2, 4);
    const tx = randInt(rand, 5, 8);
    b.target(tx, row, composite);
    b.emitter(0, row, 'R', comps[0]);
    b.beam(0, row, 'R', tx);
    const rowCells = new Set();
    for (let x = 0; x <= tx; x++) rowCells.add(key(x, row));
    let ok = true;
    for (let i = 1; i < comps.length; i++) {
      const fromTop = i % 2 === 1;
      const hrow = fromTop ? row - randInt(rand, 2, 3) : row + randInt(rand, 2, 3);
      if (hrow < 1 || hrow > 5 || hrow === row) { ok = false; break; } // 折点不能贴边(边上是光源)
      const colB = tx - randInt(rand, 2, 4);
      const ey = fromTop ? 0 : 6;
      if (colB < 1 || b.used.has(key(colB, ey)) || b.used.has(key(colB, hrow)) || b.used.has(key(tx, hrow))) { ok = false; break; }
      b.emitter(colB, ey, fromTop ? 'D' : 'U', comps[i]);
      b.part('mirror', colB, hrow, mirrorAngle(fromTop ? 'D' : 'U', 'R'));
      b.part('mirror', tx, hrow, mirrorAngle('R', fromTop ? 'D' : 'U'));
      if (!b.beam(colB, ey, fromTop ? 'D' : 'U', Math.abs(hrow - ey))) { ok = false; break; }
      b.beam(colB, hrow, 'R', tx - colB, false);
      b.beam(tx, hrow, fromTop ? 'D' : 'U', Math.abs(row - hrow) - 1);
    }
    if (!ok) continue;
    decorateWalls(b, rand, tier === 1 ? 3 : 5, (x, y) => rowCells.has(key(x, y)));
    return finish(b, 'mix', rand, composite);
  }
  return null;
}

/** 模式 5:综合 —— 滤色分解 + 分支接力;或 分光 + 混色 */
function genCombo(rand, tier) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const b = new Builder();
    const composite = pick(rand, [W, W, Y, M, C]);
    const comps = COMPONENTS(composite);
    const fromRight = rand() < 0.5;
    const row = randInt(rand, 2, 4);
    const dir = fromRight ? 'L' : 'R';
    if (fromRight) b.emitter(9, row, 'L', composite); else b.emitter(0, row, 'R', composite);
    const step = fromRight ? -1 : 1;
    const reflectDir = SPLIT_REFLECT[dir];
    let ok = true;
    let x = fromRight ? 9 : 0;
    for (let i = 0; i < comps.length - 1; i++) {
      x += step * randInt(rand, 1, 2);
      if (x < 2 || x > 7) { ok = false; break; }
      b.part('splitter', x, row, 0);
      // 分支:先走 1~2 格,镜子拐向水平,再走 1~2 格,滤片,目标
      const l1 = randInt(rand, 1, 2);
      const e1 = b.beam(x, row, reflectDir, l1);
      if (!e1 || b.used.has(key(e1[0], e1[1]))) { ok = false; break; }
      const hd = pick(rand, ['R', 'L']);
      const hroom = hd === 'R' ? COLS - 1 - e1[0] : e1[0];
      if (hroom < 3) { ok = false; break; }
      b.part('mirror', e1[0], e1[1], mirrorAngle(reflectDir, hd));
      const l2 = randInt(rand, 1, Math.min(2, hroom - 2));
      const e2 = b.beam(e1[0], e1[1], hd, l2);
      if (!e2 || b.used.has(key(e2[0], e2[1]))) { ok = false; break; }
      b.part('filter', e2[0], e2[1], 0, comps[i]);
      const e3 = b.beam(e2[0], e2[1], hd, 1);
      if (!e3 || b.used.has(key(e3[0], e3[1]))) { ok = false; break; }
      b.target(e3[0], e3[1], comps[i]);
    }
    if (!ok) continue;
    // 末端:水平滤片 + 目标
    const lastC = comps[comps.length - 1];
    const fx = x + step * randInt(rand, 1, 2);
    const tx = fx + step;
    if (fx < 0 || fx > 9 || tx < 0 || tx > 9 || b.used.has(key(fx, row)) || b.used.has(key(tx, row))) continue;
    b.part('filter', fx, row, 0, lastC);
    b.beam(x, row, dir, Math.abs(fx - x) + 1);
    b.target(tx, row, lastC);
    decorateWalls(b, rand, 5);
    return finish(b, 'combo', rand, composite);
  }
  return null;
}

/** 在空闲格子上放装饰墙(不挡任何光路) */
function decorateWalls(b, rand, n, extraForbidden) {
  let placed = 0;
  for (let i = 0; i < 80 && placed < n; i++) {
    const x = randInt(rand, 0, 9), y = randInt(rand, 0, 6);
    const k = key(x, y);
    if (b.used.has(k) || b.beamCells.has(k)) continue;
    if (extraForbidden && extraForbidden(x, y)) continue;
    b.wall(x, y);
    placed++;
  }
}

/** 整理为关卡 JSON,并做结构检查 */
function finish(b, family, rand, color) {
  const inv = new Map();
  for (const p of b.solution) {
    const k = p.color ? `${p.type}:${p.color}` : p.type;
    inv.set(k, (inv.get(k) || 0) + 1);
  }
  const inventory = [...inv.entries()].map(([k, count]) => {
    const [type, c] = k.split(':');
    return c ? { type, count, color: Number(c) } : { type, count };
  });
  const newColors = [];
  for (const t of b.targets) if (t.requiredColor !== color && !newColors.includes(t.requiredColor)) newColors.push(t.requiredColor);
  return {
    family,
    level: {
      gridSize: { cols: COLS, rows: ROWS },
      emitters: b.emitters,
      targets: b.targets,
      walls: b.walls,
      inventory,
      starParts: b.solution.length,
      newColorMoment: newColors,
      hints: [{ type: 'highlightInventory', item: HINT_ITEM[family] }],
      solution: b.solution,
    },
  };
}

// ---------- 引擎验证 ----------
function simulate(scene, seconds) {
  const dt = 1 / 60;
  for (let i = 0; i < seconds * 60; i++) {
    scene.update(dt);
    if (scene.isComplete()) return true;
  }
  return false;
}
function verify(level) {
  try {
    const empty = new Scene(level);
    if (simulate(empty, 2)) return '空布局即可过关';
    const sc = new Scene(level);
    for (const p of level.solution) {
      if (!sc.canPlace(p.x, p.y)) return `解法元件重叠 (${p.x},${p.y})`;
      sc.addPart(p.type, p.x, p.y, p.angle, p.color || 0);
    }
    if (!simulate(sc, 2)) {
      const st = sc.targets.map((t) => `${t.requiredColor}:${t.receivedColor}`).join(' ');
      return `解法不能过关 (需要:得到 → ${st})`;
    }
    return null;
  } catch (e) {
    return '异常: ' + e.message;
  }
}

// ---------- 主流程 ----------
const args = process.argv.slice(2).map(Number);
const from = args[0] || 25;
const to = args[1] || 100;
mkdirSync(OUT, { recursive: true });

let failed = 0;
const usedTitles = new Map();
for (let id = from; id <= to; id++) {
  const { family, tier, chapter } = plan(id);
  const gen = { relay: genRelay, split: genSplit, filter: genFilter, mix: genMix, combo: genCombo }[family];
  let result = null;
  for (let attempt = 0; attempt < 40 && !result; attempt++) {
    const rand = rng(id * 7919 + attempt * 104729);
    let r = null;
    try { r = gen(rand, tier); } catch { r = null; }
    if (!r) continue;
    const err = verify(r.level);
    if (err) { if (attempt % 10 === 9) console.log(`  第 ${id} 关(${family}) 第 ${attempt + 1} 次尝试失败:${err}`); continue; }
    result = r;
  }
  if (!result) { console.error(`✘ 第 ${id} 关生成失败`); failed++; continue; }

  // 标题:同模式内不重复
  const bank = TITLES[result.family];
  const n = usedTitles.get(result.family) || 0;
  const title = bank[n % bank.length] + (n >= bank.length ? ' · 续' : '');
  usedTitles.set(result.family, n + 1);

  const level = { levelId: id, title, chapter, ...result.level };
  writeFileSync(join(OUT, `level${id}.json`), JSON.stringify(level, null, 2) + '\n');
  const parts = level.solution.length;
  console.log(`✔ 第 ${String(id).padStart(3)} 关 「${title}」 ${family.padEnd(6)} 第 ${chapter} 章  ${level.targets.length} 朵花 · ${parts} 个元件`);
}

console.log(failed ? `\n✘ ${failed} 关生成失败` : `\n✅ 第 ${from}~${to} 关全部生成并通过引擎验证`);
process.exit(failed ? 1 : 0);
