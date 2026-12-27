// 沙盒模式"自由创造"(GDD 6.4):通关第 4 关后解锁;元件库无限量
export const SANDBOX_INVENTORY = [
  { type: 'emitter', color: 1 },
  { type: 'emitter', color: 2 },
  { type: 'emitter', color: 4 },
  { type: 'emitter', color: 7 },
  { type: 'target', color: 1 },
  { type: 'target', color: 2 },
  { type: 'target', color: 4 },
  { type: 'target', color: 3 },
  { type: 'target', color: 5 },
  { type: 'target', color: 6 },
  { type: 'target', color: 7 },
  { type: 'mirror' },
  { type: 'splitter' },
  { type: 'filter', color: 1 },
  { type: 'filter', color: 2 },
  { type: 'filter', color: 4 },
  { type: 'wall' },
];

export const SANDBOX_NAME = {
  emitter: '光源',
  target: '花朵',
  wall: '石墙',
};

export function makeSandboxLevel(cols = 10, rows = 7) {
  return {
    levelId: 0,
    title: '自由创造',
    chapter: 0,
    sandbox: true,
    gridSize: { cols: Math.min(10, cols), rows: Math.min(7, rows) },
    emitters: [],
    targets: [],
    walls: [],
    inventory: SANDBOX_INVENTORY.map((i) => ({ ...i, count: Infinity })),
    starParts: 0,
    solution: [],
    newColorMoment: [],
    hints: [],
  };
}
