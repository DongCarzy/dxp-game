// 全局常量：方向、Tick 节拍、网格工具函数。
export const TICK_MS = 500;            // 逻辑 Tick 间隔（1× 速度）
export const MAX_STACK_LAYERS = 3;     // 组装机最多暂存 3 层
export const ASSEMBLER_HOLD_TICKS = 2; // 暂存超过 2 个 Tick 未成配方 → 奇怪的三明治
export const BLOCKED_ALERT_TICKS = 3;  // 连续堵塞 3 Tick → 感叹号

export const DIR_ORDER = ['up', 'right', 'down', 'left'];
export const DIRS = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

export const key = (x, y) => `${x},${y}`;
export const inGrid = (state, x, y) => x >= 0 && y >= 0 && x < state.cols && y < state.rows;
export const opposite = (d) => DIR_ORDER[(DIR_ORDER.indexOf(d) + 2) % 4];
export const rotateCW = (d) => DIR_ORDER[(DIR_ORDER.indexOf(d) + 1) % 4];
export const rotateCCW = (d) => DIR_ORDER[(DIR_ORDER.indexOf(d) + 3) % 4];

// 相对零件朝向的三个面：背面(输入)、左侧、右侧
export const sidesOf = (dir) => ({ back: opposite(dir), left: rotateCCW(dir), right: rotateCW(dir) });

// 食材是否属于"基础食材"(原料口可产出)
export const BASIC_INGREDIENTS = ['bun', 'raw_patty', 'cheese', 'lettuce', 'tomato'];

/** 食材的多重集合表示（顺序无关），用于配方匹配 */
export function layersOf(item) {
  if (!item) return [];
  if (item.kind === 'stack') return item.sauce && !item.layers.includes('sauce') ? [...item.layers, 'sauce'] : item.layers.slice();
  return item.sauce ? [item.kind, 'sauce'] : [item.kind];
}

export function multisetKey(layers) {
  return layers.slice().sort().join('+');
}
export function multisetEqual(a, b) {
  return a.length === b.length && multisetKey(a) === multisetKey(b);
}

export function isBurnt(item) {
  return item.kind === 'burnt' || (item.kind === 'stack' && item.layers.includes('burnt'));
}
