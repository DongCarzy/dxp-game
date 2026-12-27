// 零件目录 + 配方表（GDD 5.1 / 5.2）
import { DIR_ORDER, multisetEqual } from './constants.js';

export const PART_DEFS = {
  conveyor:  { name: '传送带',   placeable: true,  rotatable: true,  defaultDir: 'right', icon: '➡' },
  oven:      { name: '烤炉',     placeable: true,  rotatable: true,  defaultDir: 'right', icon: '🔥' },
  slicer:    { name: '切片机',   placeable: true,  rotatable: true,  defaultDir: 'right', icon: '🔪' },
  assembler: { name: '组装机',   placeable: true,  rotatable: true,  defaultDir: 'right', icon: '🍔' },
  splitter:  { name: '分流器',   placeable: true,  rotatable: true,  defaultDir: 'right', icon: '⑂' },
  trash:     { name: '垃圾桶',   placeable: true,  rotatable: false, icon: '🗑' },
  merger:    { name: '合流器',   placeable: true,  rotatable: true,  defaultDir: 'right', icon: '⑸' },
  crossing:  { name: '十字路口', placeable: true,  rotatable: false, icon: '✚' },
  sauce:     { name: '酱料机',   placeable: true,  rotatable: true,  defaultDir: 'right', icon: '🌶' },
  spawner:   { name: '原料口',   placeable: false, rotatable: false, icon: '📦' },
  delivery:  { name: '出货口',   placeable: false, rotatable: false, icon: '🏁' },
  blocker:   { name: '障碍格',   placeable: false, rotatable: false, icon: '⬛' },
};

/** 有"接收缓冲"的零件（物品进入后不占用网格格子） */
export const MACHINE_TYPES = new Set(['oven', 'slicer', 'assembler', 'splitter', 'merger', 'sauce']);
export const SINK_TYPES = new Set(['delivery', 'trash']);

/** 配方表：layers 为多重集合；VISUAL_ORDER 决定合成后的视觉堆叠顺序 */
export const RECIPES = [
  { id: 'bread',          name: '面包',       layers: ['bun'] },
  { id: 'patty_plate',    name: '烤肉饼',     layers: ['cooked_patty'] },
  { id: 'classic',        name: '经典汉堡',   layers: ['bun', 'cooked_patty'] },
  { id: 'lettuce_burger', name: '生菜汉堡',   layers: ['bun', 'cooked_patty', 'lettuce_slice'] },
  { id: 'cheese_tomato',  name: '芝士番茄堡', layers: ['bun', 'cooked_patty', 'cheese', 'tomato_slice'] },
  { id: 'deluxe',         name: '至尊汉堡',   layers: ['bun', 'cooked_patty', 'cheese', 'lettuce_slice', 'tomato_slice', 'sauce'] },
];

export const VISUAL_ORDER = ['bun', 'cooked_patty', 'cheese', 'lettuce_slice', 'tomato_slice', 'sauce'];

export function findRecipe(layers) {
  return RECIPES.find((r) => multisetEqual(r.layers, layers)) || null;
}

/** 按固定视觉顺序排列图层（GDD 5.2），bun 会被渲染成底/顶两片 */
export function sortVisual(layers) {
  return layers.slice().sort((a, b) => VISUAL_ORDER.indexOf(a) - VISUAL_ORDER.indexOf(b));
}

/** 初始零件对象（含运行时字段；重置时调用 resetPart） */
export function makePart(def) {
  const base = { type: def.type, x: def.x, y: def.y, dir: def.dir || PART_DEFS[def.type].defaultDir, blocked: 0 };
  switch (def.type) {
    case 'spawner':
      return { ...base, item: def.item, interval: def.interval ?? 2, budget: def.budget ?? 10, delay: def.delay ?? 0, produced: 0, lastSpawn: def.delay ?? 0 };
    case 'delivery':
      return { ...base, index: def.index ?? 0 };
    case 'oven':
    case 'slicer':
    case 'sauce':
      return { ...base, buf: null, timer: 0, done: false };
    case 'assembler':
      return { ...base, layers: [], hold: 0, ready: null };
    case 'splitter':
      return { ...base, buf: null, toggle: 0 };
    case 'merger':
      return { ...base, L: null, R: null };
    case 'crossing':
      return { ...base, h: null, v: null };
    default:
      return base;
  }
}

/** 将零件的运行时字段复位（开始/停止运行时） */
export function resetPart(part) {
  part.blocked = 0;
  switch (part.type) {
    case 'spawner': part.produced = 0; part.lastSpawn = part.delay ?? 0; break;
    case 'oven': case 'slicer': case 'sauce': part.buf = null; part.timer = 0; part.done = false; break;
    case 'assembler': part.layers = []; part.hold = 0; part.ready = null; break;
    case 'splitter': part.buf = null; part.toggle = 0; break;
    case 'merger': part.L = null; part.R = null; break;
    case 'crossing': part.h = null; part.v = null; break;
  }
}

export const isRotatable = (type) => !!(PART_DEFS[type] && PART_DEFS[type].rotatable);
export const isPlaceable = (type) => !!(PART_DEFS[type] && PART_DEFS[type].placeable);
export const isPlayerPart = (part) => isPlaceable(part.type);

/** 遍历网格的确定性顺序：行优先 */
export function sortedParts(state) {
  const arr = [...state.parts.values()];
  arr.sort((a, b) => (a.y - b.y) || (a.x - b.x));
  return arr;
}

export { DIR_ORDER };
