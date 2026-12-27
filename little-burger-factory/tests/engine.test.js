// 核心算法自检：确定性、冲突检测、组装机多重集合匹配、原料预算/软性停机、关卡可解性
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLevelState, placePart, startRun, step, runTicks, serializeLayout, restoreLayout, itemPositions, computeStars, countPlayerParts } from '../src/core/engine.js';
import { getLevel } from '../src/core/levels.js';
import { SOLUTIONS } from './solutions.js';

const layout = (state) => JSON.stringify(serializeLayout(state));
const positionsKey = (state) => itemPositions(state).map((p) => `${p.item.id}@${p.x},${p.y},${p.place}`).sort().join(';');

/** 把"[x, y, dir]"列表快速铺成传送带 */
function conveyors(state, specs) {
  for (const [x, y, dir] of specs) assert.ok(placePart(state, x, y, 'conveyor', dir), `place ${x},${y}`);
}

/** 第 4 关参考布局 */
function level4Solution() {
  const s = createLevelState(getLevel(4));
  conveyors(s, [[1, 1, 'right'], [2, 1, 'right'], [3, 1, 'right'], [4, 1, 'down'], [1, 4, 'right'], [2, 4, 'right'], [4, 4, 'up'], [4, 3, 'up'], [5, 2, 'right'], [6, 2, 'right']]);
  assert.ok(placePart(s, 3, 4, 'oven', 'right'));
  assert.ok(placePart(s, 4, 2, 'assembler', 'right'));
  return s;
}

test('同一布局连续运行 3 次结果必须完全一致', () => {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const s = level4Solution();
    const trace = [];
    startRun(s);
    for (let t = 0; t < 60 && s.phase === 'RUNNING'; t++) {
      step(s);
      trace.push(`${s.tick}|${positionsKey(s)}|${JSON.stringify(s.orders.map((o) => o.delivered))}|${JSON.stringify(s.stats)}`);
    }
    trace.push(s.phase);
    runs.push(trace.join('\n'));
  }
  assert.equal(runs[0], runs[1]);
  assert.equal(runs[1], runs[2]);
});

test('两个食材同时进入同一空格 → 双方都不动并标记 blocked', () => {
  const level = {
    ...getLevel(1),
    gridSize: { cols: 5, rows: 3 },
    fixedTiles: [
      { x: 0, y: 0, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 1 },
      { x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 1 },
      { x: 3, y: 1, type: 'delivery', index: 0 },
    ],
    obstacles: [],
    orders: [{ customer: 'dino', recipe: ['bun'], count: 1, deliveryIndex: 0 }],
  };
  const s = createLevelState(level);
  conveyors(s, [[1, 0, 'down'], [1, 2, 'up'], [1, 1, 'right'], [2, 1, 'right']]);
  startRun(s);
  runTicks(s, 2); // 两个面包口各产 1 个到 (1,0) 和 (1,2)
  assert.deepEqual(itemPositions(s).map((p) => [p.x, p.y]).sort(), [[1, 0], [1, 2]]);
  step(s); // 两者同时想进 (1,1)
  const pos = itemPositions(s).map((p) => [p.x, p.y]).sort();
  assert.deepEqual(pos, [[1, 0], [1, 2]], '双方都不动');
  assert.equal(s.blockedCells.get('1,0'), 1);
  assert.equal(s.blockedCells.get('1,2'), 1);
  step(s); // 仍然对峙
  assert.equal(s.blockedCells.get('1,0'), 2);
  step(s);
  assert.equal(s.blockedCells.get('1,0'), 3, '连续 3 Tick → 感叹号阈值');
  // 去掉一条线后，剩下的面包应能继续前进并清零
  s.parts.delete('1,2');
  step(s);
  const bun = itemPositions(s).find((p) => p.item.id === 1);
  assert.deepEqual([bun.x, bun.y], [1, 1], '让路后继续前进');
  assert.equal(s.blockedCells.has('1,0'), false, '正常移动后清零');
});

test('对峙僵局 → 软性停机（deadlock），不是 Game Over', () => {
  const s = createLevelState({
    ...getLevel(1), gridSize: { cols: 5, rows: 3 }, stallQuietTicks: 4,
    fixedTiles: [
      { x: 0, y: 0, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 9 },
      { x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 9 },
    ],
    orders: [{ recipe: ['bun'], count: 1, deliveryIndex: 0 }],
  });
  conveyors(s, [[1, 0, 'down'], [1, 2, 'up']]);
  startRun(s);
  runTicks(s, 20);
  assert.equal(s.phase, 'STALLED');
  assert.equal(s.stallReason, 'deadlock');
});

test('链条同时移动：A→B→C（C 空）在同一 Tick 内完成', () => {
  const s = createLevelState({ ...getLevel(1), fixedTiles: [{ x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 1 }] });
  conveyors(s, [[1, 2, 'right'], [2, 2, 'right'], [3, 2, 'right']]);
  startRun(s);
  runTicks(s, 2); // 面包出现在 (1,2)
  runTicks(s, 1); // → (2,2)
  runTicks(s, 1); // → (3,2)
  assert.deepEqual(itemPositions(s).map((p) => [p.x, p.y]), [[3, 2]]);
});

test('组装机：多重集合匹配（顺序无关），视觉顺序固定', () => {
  const s = level4Solution();
  startRun(s);
  runTicks(s, 9);
  assert.equal(s.orders[0].delivered, 1, '第一个经典汉堡送达');
  const events = runTicks(s, 40);
  const assembled = events.find((e) => e.type === 'assemble');
  assert.deepEqual(assembled.layers, ['bun', 'cooked_patty'], '视觉顺序：bun 在下');
  assert.equal(s.phase, 'VICTORY');
  assert.equal(s.orders[0].delivered, 5);
});

test('组装机：顺序无关 —— 先肉后包 与 先包后肉 结果相同', () => {
  const mk = (reverse) => {
    const level = {
      ...getLevel(4), gridSize: { cols: 5, rows: 3 },
      fixedTiles: [
        { x: 0, y: 0, type: 'spawner', item: reverse ? 'cooked_patty' : 'bun', dir: 'right', interval: 2, budget: 3 },
        { x: 0, y: 2, type: 'spawner', item: reverse ? 'bun' : 'cooked_patty', dir: 'right', interval: 2, budget: 1 },
        { x: 3, y: 1, type: 'delivery', index: 0 },
      ],
      orders: [{ customer: 'blob', recipe: ['bun', 'cooked_patty'], count: 1, deliveryIndex: 0 }],
    };
    const s = createLevelState(level);
    conveyors(s, [[1, 0, 'down'], [1, 2, 'up'], [2, 1, 'right']]);
    placePart(s, 1, 1, 'assembler', 'right');
    startRun(s);
    runTicks(s, 8);
    return s;
  };
  const a = mk(false), b = mk(true);
  assert.equal(a.phase, 'VICTORY');
  assert.equal(b.phase, 'VICTORY');
});

test('组装机拒绝 burnt；3 层未成配方 → 奇怪的三明治，出货口拒绝', () => {
  const level = {
    ...getLevel(4), gridSize: { cols: 7, rows: 5 },
    fixedTiles: [
      { x: 0, y: 0, type: 'spawner', item: 'cheese', dir: 'right', interval: 1, budget: 9 },
      { x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 1, budget: 9 },
      { x: 0, y: 4, type: 'spawner', item: 'lettuce', dir: 'right', interval: 1, budget: 9 },
      { x: 5, y: 2, type: 'delivery', index: 0 },
    ],
    orders: [{ customer: 'blob', recipe: ['bun', 'cooked_patty'], count: 1, deliveryIndex: 0 }],
  };
  const s = createLevelState(level);
  conveyors(s, [[1, 0, 'right'], [2, 0, 'right'], [3, 0, 'down'], [3, 1, 'down'], [1, 2, 'right'], [2, 2, 'right'], [1, 4, 'right'], [2, 4, 'right'], [3, 4, 'up'], [3, 3, 'up'], [4, 2, 'right']]);
  placePart(s, 3, 2, 'assembler', 'right');
  startRun(s);
  const events = runTicks(s, 14);
  const assembled = events.filter((e) => e.type === 'assemble');
  assert.ok(assembled.length > 0, '组装机有输出');
  assert.ok(assembled.every((e) => e.weird), '没有任何有效配方 → 全部是奇怪的三明治');
  assert.ok(assembled.some((e) => e.layers.length === 3), '3 层未成配方 → 奇怪的三明治');
  assert.equal(s.orders[0].delivered, 0);
  assert.ok(s.stats.rejected >= 1, '出货口拒绝奇怪的三明治');

  const b = createLevelState({ ...level, fixedTiles: [{ x: 0, y: 0, type: 'spawner', item: 'burnt', dir: 'right', interval: 2, budget: 1 }] });
  conveyors(b, [[1, 0, 'right']]);
  placePart(b, 2, 0, 'assembler', 'right');
  startRun(b);
  runTicks(b, 6);
  assert.equal(b.stats.popped, 1, 'burnt 被弹回销毁');
  assert.equal(itemPositions(b).length, 0);
});

test('原料预算：产满后停止；预算耗尽且未达标 → STALLED，布局保留', () => {
  const s = createLevelState({ ...getLevel(1), fixedTiles: [{ x: 0, y: 2, type: 'spawner', item: 'bun', dir: 'right', interval: 2, budget: 3 }] });
  conveyors(s, [[1, 2, 'right'], [2, 2, 'right'], [3, 2, 'right']]); // 死路：送到一半
  startRun(s);
  runTicks(s, 30);
  assert.equal(s.phase, 'STALLED');
  assert.equal(s.stallReason, 'budget');
  const sp = [...s.parts.values()].find((p) => p.type === 'spawner');
  assert.equal(sp.produced, 3, '产满 budget 后停止');
  assert.equal(s.orders[0].delivered, 0);
  assert.equal(countPlayerParts(s), 3, '布局保留');
});

test('烤炉：生肉饼 → 烤肉饼；其他食材 → burnt', () => {
  const mk = (item, recipe) => {
    const s = createLevelState({ ...getLevel(3), gridSize: { cols: 5, rows: 3 }, fixedTiles: [{ x: 0, y: 1, type: 'spawner', item, dir: 'right', interval: 2, budget: 1 }, { x: 3, y: 1, type: 'delivery', index: 0 }], orders: [{ recipe, count: 1, deliveryIndex: 0 }] });
    conveyors(s, [[1, 1, 'right']]);
    placePart(s, 2, 1, 'oven', 'right');
    startRun(s);
    runTicks(s, 8);
    return s;
  };
  const a = mk('raw_patty', ['cooked_patty']);
  assert.equal(a.orders[0].delivered, 1);
  const b = mk('bun', ['bun']);
  assert.equal(b.orders[0].delivered, 0);
  assert.equal(b.stats.rejected, 1);
});

test('撤销/重做基础：布局序列化与恢复', () => {
  const s = createLevelState(getLevel(2));
  conveyors(s, [[1, 1, 'right'], [2, 1, 'down']]);
  const snap = serializeLayout(s);
  placePart(s, 5, 5, 'trash', 'right');
  assert.equal(serializeLayout(s).length, 3);
  restoreLayout(s, snap);
  assert.deepEqual(serializeLayout(s), snap);
});

test('全部 12 关均有可解布局并能在预算内过关', () => {
  const solutions = SOLUTIONS;
  for (const id of Object.keys(SOLUTIONS).map(Number)) {
    const s = createLevelState(getLevel(id));
    for (const [x, y, dir] of solutions[id].c) assert.ok(placePart(s, x, y, 'conveyor', dir), `L${id} conveyor ${x},${y}`);
    for (const [x, y, t, dir] of solutions[id].m) assert.ok(placePart(s, x, y, t, dir), `L${id} ${t} ${x},${y}`);
    startRun(s);
    runTicks(s, 120);
    assert.equal(s.phase, 'VICTORY', `第 ${id} 关应可过关，实际 ${s.phase} tick=${s.tick} delivered=${JSON.stringify(s.orders.map((o) => o.delivered))}`);
    assert.equal(computeStars(s), 3, `第 ${id} 关参考解应得 3 星`);
  }
});
