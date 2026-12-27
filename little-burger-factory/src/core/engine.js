// 确定性 Tick 引擎（GDD 5.3）。纯函数式核心：不依赖 DOM / 时间。
import { DIRS, key, inGrid, opposite, sidesOf, layersOf, isBurnt, MAX_STACK_LAYERS, ASSEMBLER_HOLD_TICKS } from './constants.js';
import { makePart, resetPart, isPlaceable, isPlayerPart, sortedParts, findRecipe, sortVisual, MACHINE_TYPES, SINK_TYPES, RECIPES } from './parts.js';

// ---------------------------------------------------------------------------
// 状态创建 / 布局编辑（M1）
// ---------------------------------------------------------------------------

export function createLevelState(level) {
  const state = {
    level,
    cols: level.gridSize.cols,
    rows: level.gridSize.rows,
    parts: new Map(),     // key -> part
    items: new Map(),     // key -> item（传送带上的物品）
    orders: [],
    knownRecipes: [],   // 组装机可识别的配方（默认为订单配方；可用 level.recipes 声明中间配方）
    tick: 0,
    phase: 'EDIT',        // EDIT | RUNNING | VICTORY | STALLED
    nextItemId: 1,
    blockedCells: new Map(), // key -> 连续堵塞 Tick 数
    stats: { consumed: 0, delivered: 0, rejected: 0, trashed: 0, popped: 0 },
    quietTicks: 0,
    sinceDelivery: 0,
    lastEvents: [],
  };
  for (const t of level.fixedTiles || []) state.parts.set(key(t.x, t.y), makePart(t));
  for (const p of state.parts.values()) if (p.type === 'delivery') p.customer = state.level.orders[p.index]?.customer;
  state.knownRecipes = (level.recipes ? level.recipes.map((id) => RECIPES.find((r) => r.id === id)?.layers) : level.orders.map((o) => o.recipe)).filter(Boolean);
  for (const o of level.obstacles || []) state.parts.set(key(o.x, o.y), makePart({ type: 'blocker', x: o.x, y: o.y }));
  resetOrders(state);
  return state;
}

function resetOrders(state) {
  state.orders = state.level.orders.map((o) => ({ ...o, delivered: 0 }));
}

/** 玩家可编辑布局的快照（用于撤销/重做与持久化） */
export function serializeLayout(state) {
  const out = [];
  for (const p of sortedParts(state)) if (isPlayerPart(p)) out.push({ type: p.type, x: p.x, y: p.y, dir: p.dir });
  return out;
}

export function restoreLayout(state, layout) {
  for (const [k, p] of state.parts) if (isPlayerPart(p)) state.parts.delete(k);
  for (const l of layout) {
    if (!inGrid(state, l.x, l.y) || state.parts.has(key(l.x, l.y))) continue;
    state.parts.set(key(l.x, l.y), makePart(l));
  }
}

export function canPlace(state, x, y, type) {
  return isPlaceable(type) && inGrid(state, x, y) && !state.parts.has(key(x, y));
}

export function placePart(state, x, y, type, dir) {
  if (state.phase === 'RUNNING' || !canPlace(state, x, y, type)) return false;
  state.parts.set(key(x, y), makePart({ type, x, y, dir }));
  return true;
}

export function rotatePart(state, x, y) {
  if (state.phase === 'RUNNING') return false;
  const p = state.parts.get(key(x, y));
  if (!p || !isPlayerPart(p) || !p.dir) return false;
  p.dir = { up: 'right', right: 'down', down: 'left', left: 'up' }[p.dir];
  return true;
}

export function removePart(state, x, y) {
  if (state.phase === 'RUNNING') return false;
  const p = state.parts.get(key(x, y));
  if (!p || !isPlayerPart(p)) return false;
  state.parts.delete(key(x, y));
  return true;
}

export function countPlayerParts(state) {
  let n = 0;
  for (const p of state.parts.values()) if (isPlayerPart(p)) n++;
  return n;
}

// ---------------------------------------------------------------------------
// 状态流转（GDD 3.1）
// ---------------------------------------------------------------------------

export function startRun(state) {
  for (const p of state.parts.values()) resetPart(p);
  state.items.clear();
  resetOrders(state);
  state.tick = 0;
  state.nextItemId = 1;
  state.blockedCells.clear();
  state.stats = { consumed: 0, delivered: 0, rejected: 0, trashed: 0, popped: 0 };
  state.quietTicks = 0;
  state.sinceDelivery = 0;
  state.phase = 'RUNNING';
  state.lastEvents = [{ type: 'start' }];
}

/** 停止运行：清空食材，布局完整保留 */
export function stopRun(state) {
  for (const p of state.parts.values()) resetPart(p);
  state.items.clear();
  resetOrders(state);
  state.tick = 0;
  state.blockedCells.clear();
  state.phase = 'EDIT';
  state.lastEvents = [];
}

// ---------------------------------------------------------------------------
// 物品工具
// ---------------------------------------------------------------------------

function newItem(state, kind, extra = {}) {
  return { id: state.nextItemId++, kind, ...extra };
}

/** 列出所有物品及其位置（含机器缓冲内部），用于渲染 / 测试 */
export function itemPositions(state) {
  const out = [];
  for (const [k, item] of state.items) {
    const [x, y] = k.split(',').map(Number);
    out.push({ item, x, y, place: 'grid', slot: 0 });
  }
  for (const p of state.parts.values()) {
    switch (p.type) {
      case 'oven': case 'slicer': case 'sauce': case 'splitter':
        if (p.buf) out.push({ item: p.buf.item, x: p.x, y: p.y, place: p.type, slot: 0 });
        break;
      case 'assembler':
        if (p.ready) out.push({ item: p.ready, x: p.x, y: p.y, place: 'assembler', slot: 0 });
        else p.layers.forEach((it, i) => out.push({ item: it, x: p.x, y: p.y, place: 'assembler', slot: i }));
        break;
      case 'merger':
        if (p.L) out.push({ item: p.L.item, x: p.x, y: p.y, place: 'merger', slot: 0 });
        if (p.R) out.push({ item: p.R.item, x: p.x, y: p.y, place: 'merger', slot: 1 });
        break;
      case 'crossing':
        if (p.h) out.push({ item: p.h.item, x: p.x, y: p.y, place: 'crossing', slot: 0 });
        if (p.v) out.push({ item: p.v.item, x: p.x, y: p.y, place: 'crossing', slot: 1 });
        break;
    }
  }
  return out;
}

export function countItems(state) {
  let n = state.items.size;
  for (const p of state.parts.values()) {
    switch (p.type) {
      case 'oven': case 'slicer': case 'sauce': case 'splitter': if (p.buf) n++; break;
      case 'assembler': n += p.ready ? 1 : p.layers.length; break;
      case 'merger': if (p.L) n++; if (p.R) n++; break;
      case 'crossing': if (p.h) n++; if (p.v) n++; break;
    }
  }
  return n;
}

// ---------------------------------------------------------------------------
// 零件接收规则
// ---------------------------------------------------------------------------

/** 物品以方向 travelDir 移动，进入零件 part 时能否被接收 */
export function canAccept(part, item, travelDir) {
  if (!part) return false;
  if (SINK_TYPES.has(part.type)) return true;
  const enterSide = opposite(travelDir);
  switch (part.type) {
    case 'conveyor':
    case 'crossing':
    case 'spawner':
    case 'blocker':
      return false; // 由格子占用逻辑处理
    case 'oven': case 'slicer': case 'assembler': case 'sauce': {
      if (enterSide === part.dir) return false;           // 不能从出口进入
      if (part.type === 'assembler') {
        if (part.ready || part.layers.length >= MAX_STACK_LAYERS) return false;
        return true;                                       // burnt 在提交时"弹回销毁"
      }
      return part.buf === null;
    }
    case 'splitter':
      return enterSide === opposite(part.dir) && part.buf === null;
    case 'merger': {
      const s = sidesOf(part.dir);
      if (enterSide === s.left) return !part.L;
      if (enterSide === s.right) return !part.R;
      return false;
    }
    default:
      return false;
  }
}

function crossingSlot(part, travelDir) {
  return travelDir === 'left' || travelDir === 'right' ? 'h' : 'v';
}

/** 机器输出 / 落地：目标格能否接收（移动提交后的阶段使用） */
function canOutputInto(state, x, y, item, travelDir) {
  if (!inGrid(state, x, y)) return null;
  const part = state.parts.get(key(x, y));
  if (!part) return null;
  if (part.type === 'conveyor') return state.items.has(key(x, y)) ? null : { kind: 'conveyor', part };
  if (part.type === 'crossing') { const s = crossingSlot(part, travelDir); return part[s] ? null : { kind: 'crossing', part, slot: s }; }
  if (SINK_TYPES.has(part.type)) return { kind: 'sink', part };
  if (MACHINE_TYPES.has(part.type) && canAccept(part, item, travelDir)) return { kind: 'machine', part };
  return null;
}

// ---------------------------------------------------------------------------
// Tick 七步
// ---------------------------------------------------------------------------

function collectIntents(state) {
  const intents = [];
  for (const part of sortedParts(state)) {
    const k = key(part.x, part.y);
    switch (part.type) {
      case 'conveyor': {
        const item = state.items.get(k);
        if (!item) break;
        const d = DIRS[part.dir];
        intents.push({ kind: 'move', item, part, from: { x: part.x, y: part.y }, to: { x: part.x + d.x, y: part.y + d.y }, dir: part.dir });
        break;
      }
      case 'crossing': {
        for (const s of ['h', 'v']) {
          const slot = part[s];
          if (!slot) continue;
          const d = DIRS[slot.dir];
          intents.push({ kind: 'move', item: slot.item, part, slotName: s, from: { x: part.x, y: part.y }, to: { x: part.x + d.x, y: part.y + d.y }, dir: slot.dir });
        }
        break;
      }
      case 'spawner': {
        if (part.produced < part.budget && state.tick - part.lastSpawn >= part.interval) {
          const d = DIRS[part.dir];
          intents.push({ kind: 'spawn', item: null, part, from: { x: part.x, y: part.y }, to: { x: part.x + d.x, y: part.y + d.y }, dir: part.dir });
        }
        break;
      }
    }
  }
  return intents;
}

/** 第 2 步：冲突检测。返回 { free: Set(intent), blocked: intent[] } */
function resolveConflicts(state, intents) {
  const groups = new Map(); // targetKey|slot -> intents[]
  for (const it of intents) {
    const tp = inGrid(state, it.to.x, it.to.y) ? state.parts.get(key(it.to.x, it.to.y)) : null;
    it.targetPart = tp;
    it.slot = slotOf(tp, it.dir);
    const gk = key(it.to.x, it.to.y) + '|' + it.slot;
    if (!groups.has(gk)) groups.set(gk, []);
    groups.get(gk).push(it);
  }
  const free = new Set();
  const moving = new Set(); // 本 Tick 确定会离开格子的物品 id
  const blocked = new Set();

  // 抢同一格的物品数超过容量：网格格/十字路口通道 → 全部停留（GDD：两者都停留）；
  // 带接收缓冲的机器不冲突，按确定顺序填满容量，多出的停留
  for (const [, g] of groups) {
    const cap = capacityOf(g[0]);
    if (g.length <= cap) continue;
    if (g[0].targetPart && MACHINE_TYPES.has(g[0].targetPart.type)) {
      const ordered = g[0].targetPart.type === 'assembler' ? [...g].sort((a, b) => completes(state, g[0].targetPart, b) - completes(state, g[0].targetPart, a)) : g;
      for (const it of ordered.slice(cap)) blocked.add(it);
    }
    else for (const it of g) blocked.add(it);
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const it of intents) {
      if (free.has(it) || blocked.has(it)) continue;
      if (isEnterable(state, it, moving)) {
        free.add(it);
        if (it.item) moving.add(it.item.id);
        changed = true;
      }
    }
  }
  for (const it of intents) if (!free.has(it)) blocked.add(it);
  return { free, blocked: [...blocked] };
}

/** 该物品进入后能否让组装机凑齐配方（争位时优先） */
function completes(state, part, intent) {
  const flat = [...part.layers.flatMap((it) => layersOf(it)), ...layersOf(intent.item)];
  const r = findRecipe(flat);
  return !!(r && state.knownRecipes.some((k) => multisetEquals(k, r.layers)));
}

function slotOf(part, travelDir) {
  if (!part) return 'main';
  if (part.type === 'crossing') return travelDir === 'left' || travelDir === 'right' ? 'h' : 'v';
  if (part.type === 'merger') {
    const s = sidesOf(part.dir);
    const enter = opposite(travelDir);
    return enter === s.left ? 'L' : enter === s.right ? 'R' : 'main';
  }
  return 'main';
}

/** 目标缓冲位的容量（出货口/垃圾桶无限） */
function capacityOf(intent) {
  const part = intent.targetPart;
  if (!part) return 1;
  if (SINK_TYPES.has(part.type)) return Infinity;
  if (part.type === 'assembler') return part.ready ? 0 : MAX_STACK_LAYERS - part.layers.length;
  return 1;
}

function isEnterable(state, it, moving) {
  const { x, y } = it.to;
  if (!inGrid(state, x, y)) return false;
  const part = it.targetPart;
  if (!part) return false; // 空地面不可通行
  switch (part.type) {
    case 'conveyor': {
      const occ = state.items.get(key(x, y));
      return !occ || moving.has(occ.id);
    }
    case 'crossing': {
      const occ = part[it.slot === 'h' ? 'h' : 'v'];
      return !occ || moving.has(occ.item.id);
    }
    case 'spawner': case 'blocker':
      return false;
    case 'delivery': case 'trash':
      return true;
    default:
      return canAccept(part, it.item, it.dir);
  }
}

/** 第 3 步：同时提交 */
function commit(state, intents, free, ev) {
  const kOf = (p) => key(p.x, p.y);
  // 先全部移出，再落入目标，保证同时性
  for (const it of free) {
    if (it.kind === 'move') {
      if (it.slotName) it.part[it.slotName] = null;
      else state.items.delete(kOf(it.from));
    }
  }
  for (const it of free) {
    if (it.kind === 'spawn') {
      const item = newItem(state, it.part.item);
      it.part.produced++;
      it.part.lastSpawn = state.tick;
      state.stats.consumed++;
      landItem(state, item, it.to, it.dir, ev);
      ev.push({ type: 'spawn', item, x: it.to.x, y: it.to.y });
      continue;
    }
    const item = it.item;
    landItem(state, item, it.to, it.dir, ev, it.part);
    ev.push({ type: 'move', itemId: item.id, from: it.from, to: it.to });
  }
}

/** 把物品放到目标格（可能是传送带 / 十字路口 / 出货口 / 垃圾桶 / 机器缓冲） */
function landItem(state, item, to, travelDir, ev, fromPart = null) {
  const part = state.parts.get(key(to.x, to.y));
  if (!part) return false;
  const k = key(to.x, to.y);
  switch (part.type) {
    case 'conveyor':
      state.items.set(k, item);
      return true;
    case 'crossing':
      part[crossingSlot(part, travelDir)] = { item, dir: travelDir };
      return true;
    case 'delivery':
      deliver(state, item, part, ev);
      return true;
    case 'trash':
      state.stats.trashed++;
      ev.push({ type: 'trash', itemId: item.id, x: to.x, y: to.y });
      return true;
    case 'assembler':
      if (isBurnt(item)) {
        state.stats.popped++;
        ev.push({ type: 'pop', itemId: item.id, x: to.x, y: to.y });
        return true;
      }
      part.layers.push(item);
      ev.push({ type: 'enter', itemId: item.id, part: 'assembler', x: to.x, y: to.y });
      return true;
    case 'splitter':
      part.buf = { item, ticks: 0 };
      ev.push({ type: 'enter', itemId: item.id, part: 'splitter', x: to.x, y: to.y });
      return true;
    case 'merger': {
      const s = sidesOf(part.dir);
      const slot = opposite(travelDir) === s.left ? 'L' : 'R';
      part[slot] = { item, wait: 0 };
      ev.push({ type: 'enter', itemId: item.id, part: 'merger', x: to.x, y: to.y });
      return true;
    }
    case 'oven': case 'slicer': case 'sauce':
      // 进入当 Tick 只倒计时不结算，保证"停留 1 个 Tick"后转化
      part.buf = { item, ticks: 0 };
      part.timer = 2;
      part.done = false;
      ev.push({ type: 'enter', itemId: item.id, part: part.type, x: to.x, y: to.y });
      return true;
    default:
      return false;
  }
}

function deliver(state, item, part, ev) {
  const order = state.orders[part.index];
  const layers = layersOf(item);
  const ok = !!(order && !item.weird && multisetEquals(layers, order.recipe) && order.delivered < order.count);
  if (ok) {
    order.delivered++;
    state.stats.delivered++;
    state.sinceDelivery = 0;
  } else {
    state.stats.rejected++;
  }
  ev.push({ type: 'deliver', ok, itemId: item.id, x: part.x, y: part.y, index: part.index, layers });
}

export function multisetEquals(a, b) {
  if (a.length !== b.length) return false;
  const sa = a.slice().sort(), sb = b.slice().sort();
  for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return false;
  return true;
}

/** 从机器缓冲输出到 dir 方向的格子 */
function tryOutput(state, part, item, ev, label) {
  const d = DIRS[part.dir];
  const to = { x: part.x + d.x, y: part.y + d.y };
  const target = canOutputInto(state, to.x, to.y, item, part.dir);
  if (!target) return false;
  landItem(state, item, to, part.dir, ev, part);
  ev.push({ type: 'output', itemId: item.id, part: label || part.type, from: { x: part.x, y: part.y }, to });
  return true;
}

/** 第 4 步：烤炉 / 切片机 / 酱料机结算 */
function settleProcessors(state, ev) {
  for (const part of sortedParts(state)) {
    if (!part.buf) continue;
    if (part.type === 'oven') {
      if (part.timer > 0) {
        part.timer--;
        if (part.timer === 0) {
          const it = part.buf.item;
          it.kind = it.kind === 'raw_patty' ? 'cooked_patty' : 'burnt';
          part.done = true;
          ev.push({ type: 'cooked', itemId: it.id, x: part.x, y: part.y, burnt: it.kind === 'burnt' });
        }
      }
      if (part.done) {
        const item = part.buf.item;
        if (tryOutput(state, part, item, ev)) part.buf = null;
      }
    } else if (part.type === 'slicer') {
      if (part.timer > 0) {
        part.timer--;
        if (part.timer === 0) {
          const it = part.buf.item;
          if (it.kind === 'lettuce') it.kind = 'lettuce_slice';
          else if (it.kind === 'tomato') it.kind = 'tomato_slice';
          part.done = true;
          ev.push({ type: 'sliced', itemId: it.id, x: part.x, y: part.y });
        }
      }
      if (part.done) {
        const item = part.buf.item;
        if (tryOutput(state, part, item, ev)) part.buf = null;
      }
    } else if (part.type === 'sauce') {
      if (part.timer > 0) {
        part.timer--;
        if (part.timer === 0) {
          const it = part.buf.item;
          if ((it.kind === 'bun' || it.kind === 'stack') && !it.sauce && !it.layers?.includes('sauce')) it.sauce = true;
          part.done = true;
          ev.push({ type: 'sauced', itemId: it.id, x: part.x, y: part.y });
        }
      }
      if (part.done) {
        const item = part.buf.item;
        if (tryOutput(state, part, item, ev)) part.buf = null;
      }
    }
  }
}

/** 第 4b 步：分流器（优先当前口，堵了换另一口）与合流器（等待最久者优先） */
function settleRouters(state, ev) {
  for (const part of sortedParts(state)) {
    if (part.type === 'splitter' && part.buf) {
      const s = sidesOf(part.dir);
      const order = part.toggle === 0 ? ['left', 'right'] : ['right', 'left'];
      for (const side of order) {
        const dir = s[side];
        const d = DIRS[dir];
        const to = { x: part.x + d.x, y: part.y + d.y };
        if (canOutputInto(state, to.x, to.y, part.buf.item, dir)) {
          const item = part.buf.item;
          landItem(state, item, to, dir, ev, part);
          part.buf = null;
          part.toggle = side === 'left' ? 1 : 0;
          ev.push({ type: 'output', itemId: item.id, part: 'splitter', from: { x: part.x, y: part.y }, to });
          break;
        }
      }
    } else if (part.type === 'merger') {
      if (part.L) part.L.wait++;
      if (part.R) part.R.wait++;
      const pick = part.L && (!part.R || part.L.wait >= part.R.wait) ? 'L' : part.R ? 'R' : null;
      if (pick) {
        const item = part[pick].item;
        if (tryOutput(state, part, item, ev)) part[pick] = null;
      }
    }
  }
}

/** 第 5 步：组装机结算（多重集合匹配，顺序无关） */
function settleAssemblers(state, ev) {
  const recipes = state.knownRecipes;
  for (const part of sortedParts(state)) {
    if (part.type !== 'assembler') continue;
    if (part.ready) {
      if (tryOutput(state, part, part.ready, ev)) {
        ev.push({ type: 'output-ready', itemId: part.ready.id, x: part.x, y: part.y });
        part.ready = null;
        part.layers = [];
        part.hold = 0;
      }
      continue;
    }
    if (!part.layers.length) { part.hold = 0; continue; }
    const flat = [];
    let weird = false;
    for (const it of part.layers) {
      flat.push(...layersOf(it));
      if (it.weird) weird = true;
    }
    const recipe = findRecipe(flat);
    const recipeInLevel = recipe && recipes.some((r) => multisetEquals(r, recipe.layers));
    if (recipeInLevel && !weird) {
      const stack = newItem(state, 'stack', { layers: sortVisual(recipe.layers), recipeId: recipe.id, weird: false });
      part.ready = stack;
      ev.push({ type: 'assemble', itemId: stack.id, x: part.x, y: part.y, layers: stack.layers, recipeId: recipe.id, weird: false });
      if (tryOutput(state, part, stack, ev)) {
        ev.push({ type: 'output-ready', itemId: stack.id, x: part.x, y: part.y });
        part.ready = null;
        part.layers = [];
        part.hold = 0;
      }
    } else if (part.hold > ASSEMBLER_HOLD_TICKS) {
      const stack = newItem(state, 'stack', { layers: flat, weird: true });
      part.ready = stack;
      ev.push({ type: 'assemble', itemId: stack.id, x: part.x, y: part.y, layers: flat, recipeId: 'weird', weird: true });
      if (tryOutput(state, part, stack, ev)) {
        ev.push({ type: 'output-ready', itemId: stack.id, x: part.x, y: part.y });
        part.ready = null;
        part.layers = [];
        part.hold = 0;
      }
    }
    if (part.layers.length && !part.ready) part.hold++;
  }
}

/** 第 7 步：堵塞计数 */
function settleBlocked(state, blocked, ev) {
  const prev = state.blockedCells;
  const next = new Map();
  for (const it of blocked) {
    const k = key(it.from.x, it.from.y);
    next.set(k, (prev.get(k) || 0) + 1);
  }
  // 想输出却输出不了的机器也算堵塞
  for (const part of state.parts.values()) {
    const k = key(part.x, part.y);
    if (next.has(k)) continue;
    const stuck =
      (part.buf && part.done) ||
      (part.type === 'splitter' && part.buf) ||
      (part.type === 'assembler' && part.ready) ||
      (part.type === 'merger' && (part.L || part.R));
    if (stuck) next.set(k, (prev.get(k) || 0) + 1);
  }
  state.blockedCells = next;
}

/** 第 6/8 步：出货判定已在提交时完成；这里判定 VICTORY / STALLED */
function checkEnd(state, ev) {
  const allDone = state.orders.every((o) => o.delivered >= o.count);
  if (allDone) {
    state.phase = 'VICTORY';
    ev.push({ type: 'victory' });
    return;
  }
  const budgetLeft = [...state.parts.values()].some((p) => p.type === 'spawner' && p.produced < p.budget);
  const alive = countItems(state);
  const active = ev.some((e) => e.type === 'move' || e.type === 'spawn' || e.type === 'output' || e.type === 'output-ready' || e.type === 'deliver');
  state.quietTicks = active ? 0 : state.quietTicks + 1;
  state.sinceDelivery = active ? state.sinceDelivery + 1 : state.sinceDelivery;
  if (!budgetLeft && alive === 0) {
    state.phase = 'STALLED'; state.stallReason = 'budget';
    ev.push({ type: 'stall', reason: 'budget' });
    return;
  }
  // 预算耗尽却长时间无进展，或预算尚有但全部物品僵死（死路/对峙）→ 软性停机
  const quietLimit = state.level.stallQuietTicks ?? 8;
  if (state.quietTicks >= quietLimit || (!budgetLeft && state.sinceDelivery >= 100)) {
    state.phase = 'STALLED'; state.stallReason = budgetLeft ? 'deadlock' : 'budget';
    ev.push({ type: 'stall', reason: state.stallReason });
  }
}

/** 执行一个 Tick，返回本 Tick 的事件列表 */
export function step(state) {
  if (state.phase !== 'RUNNING') return [];
  state.tick++;
  const ev = [];
  const intents = collectIntents(state);            // 1. 收集意图
  const { free, blocked } = resolveConflicts(state, intents); // 2. 冲突检测
  commit(state, intents, free, ev);                // 3. 同时提交
  settleProcessors(state, ev);                     // 4. 加工结算
  settleRouters(state, ev);                        // 4b. 分流/合流
  settleAssemblers(state, ev);                     // 5. 组装机结算
  settleBlocked(state, blocked, ev);               // 7. 堵塞计数
  checkEnd(state, ev);                             // 6/8. 出货计数已提交 → 判定胜负
  state.lastEvents = ev;
  return ev;
}

/** 便捷：运行 n 个 Tick（测试/回放） */
export function runTicks(state, n) {
  const all = [];
  for (let i = 0; i < n && state.phase === 'RUNNING'; i++) all.push(...step(state));
  return all;
}

// ---------------------------------------------------------------------------
// 星级（GDD 5.4）
// ---------------------------------------------------------------------------

export function computeStars(state) {
  const ordersDone = state.orders.every((o) => o.delivered >= o.count);
  if (!ordersDone) return 0;
  const t = state.level.starThresholds || {};
  const partsOk = countPlayerParts(state) <= (t.starParts ?? Infinity);
  const { wasted, wastedLimit } = starSummary(state);
  return 1 + (partsOk ? 1 : 0) + (wasted <= wastedLimit ? 1 : 0);
}

/** 星级摘要：零件数上限；食材浪费 = 被出货口拒绝 / 垃圾桶 / 组装机弹回的数量，允许量 = floor(所需 × (ratio−1)) */
export function starSummary(state) {
  const t = state.level.starThresholds || {};
  const ratio = t.starRatio ?? 1.2;
  const needed = state.orders.reduce((s, o) => s + o.count * o.recipe.length, 0);
  const wasted = state.stats.rejected + state.stats.trashed + state.stats.popped;
  return {
    parts: countPlayerParts(state),
    partsLimit: t.starParts ?? Infinity,
    consumed: state.stats.consumed,
    wasted,
    wastedLimit: Math.floor(needed * (ratio - 1)),
  };
}
