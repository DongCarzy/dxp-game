// M5 扩展零件：分流器、合流器、十字路口、酱料机
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLevelState, placePart, startRun, runTicks, itemPositions } from '../src/core/engine.js';

const conveyor = (s, ...specs) => { for (const [x, y, dir] of specs) assert.ok(placePart(s, x, y, 'conveyor', dir), `conveyor ${x},${y}`); };

test('分流器：1 进 2 出，交替分配', () => {
  const s = createLevelState({
    levelId: 99, gridSize: { cols: 6, rows: 5 }, orders: [{ recipe: ['bun'], count: 4, deliveryIndex: 0 }, { recipe: ['bun'], count: 4, deliveryIndex: 1 }],
    fixedTiles: [
      { x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 8 },
      { x: 5, y: 1, type: 'delivery', index: 0 }, { x: 5, y: 3, type: 'delivery', index: 1 },
    ],
    starThresholds: {},
  });
  conveyor(s, [1, 2, 'right'], [2, 1, 'right'], [3, 1, 'right'], [4, 1, 'right'], [2, 3, 'right'], [3, 3, 'right'], [4, 3, 'right']);
  assert.ok(placePart(s, 2, 2, 'splitter', 'right'));
  startRun(s);
  runTicks(s, 30);
  assert.deepEqual(s.orders.map((o) => o.delivered), [4, 4], '左右交替各 4 个');
});

test('合流器：两侧进，正面出，等待最久者优先', () => {
  const s = createLevelState({
    levelId: 99, gridSize: { cols: 6, rows: 5 }, orders: [{ recipe: ['bun'], count: 6, deliveryIndex: 0 }],
    fixedTiles: [
      { x: 0, y: 1, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 4 },
      { x: 0, y: 3, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 2 },
      { x: 5, y: 2, type: 'delivery', index: 0 },
    ],
    starThresholds: {},
  });
  conveyor(s, [1, 1, 'right'], [2, 1, 'down'], [1, 3, 'right'], [2, 3, 'up'], [3, 2, 'right'], [4, 2, 'right']);
  assert.ok(placePart(s, 2, 2, 'merger', 'right'));
  startRun(s);
  runTicks(s, 40);
  assert.equal(s.orders[0].delivered, 6);
  assert.equal(s.phase, 'VICTORY');
});

test('十字路口：东西向与南北向互不干扰', () => {
  const s = createLevelState({
    levelId: 99, gridSize: { cols: 5, rows: 5 },
    orders: [{ recipe: ['bun'], count: 2, deliveryIndex: 0 }, { recipe: ['cheese'], count: 2, deliveryIndex: 1 }],
    fixedTiles: [
      { x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 2 },
      { x: 2, y: 0, type: 'spawner', item: 'cheese', dir: 'down', interval: 2, budget: 2 },
      { x: 4, y: 2, type: 'delivery', index: 0 }, { x: 2, y: 4, type: 'delivery', index: 1 },
    ],
    starThresholds: {},
  });
  conveyor(s, [1, 2, 'right'], [3, 2, 'right'], [2, 1, 'down'], [2, 3, 'down']);
  assert.ok(placePart(s, 2, 2, 'crossing', 'right'));
  startRun(s);
  runTicks(s, 20);
  assert.deepEqual(s.orders.map((o) => o.delivered), [2, 2]);
  // 同一 Tick 两个物品在十字路口擦肩而过
  const t = createLevelState(s.level);
  conveyor(t, [1, 2, 'right'], [3, 2, 'right'], [2, 1, 'down'], [2, 3, 'down']);
  placePart(t, 2, 2, 'crossing', 'right');
  startRun(t);
  runTicks(t, 3);
  const cross = t.parts.get('2,2');
  assert.ok(cross.h && cross.v, `两个通道同时有物品 h=${!!cross.h} v=${!!cross.v}`);
});

test('酱料机：给含 bun 的堆叠加酱，解锁至尊汉堡', () => {
  const s = createLevelState({
    levelId: 99, gridSize: { cols: 7, rows: 3 },
    orders: [{ recipe: ['bun', 'sauce'], count: 1, deliveryIndex: 0 }],
    fixedTiles: [
      { x: 0, y: 1, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 1 },
      { x: 6, y: 1, type: 'delivery', index: 0 },
    ],
    starThresholds: {},
  });
  conveyor(s, [1, 1, 'right'], [3, 1, 'right'], [4, 1, 'right'], [5, 1, 'right']);
  assert.ok(placePart(s, 2, 1, 'sauce', 'right'));
  startRun(s);
  runTicks(s, 12);
  assert.equal(s.orders[0].delivered, 1, '酱料面包被接受');
  assert.equal(s.phase, 'VICTORY');
});
