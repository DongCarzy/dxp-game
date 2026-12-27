// 核心算法自检:node test/selftest.mjs
// 1) 位掩码混色 7 组用例  2) 射线追踪基础行为  3) 前 5 关的官方解法必须可通关
import { assertColorSelfTest, runColorSelfTest } from '../src/core/color.js';
import { Scene, invKey } from '../src/scene.js';
import { LEVELS } from '../src/levels/index.js';
import { trace } from '../src/core/raytrace.js';
import { ScreenStack } from '../src/core/screens.js';

let failed = 0;
function check(name, cond, detail = '') {
  console.log(`${cond ? '✅' : '❌'} ${name}${detail ? '  ' + detail : ''}`);
  if (!cond) failed++;
}

console.log('== 1. 位掩码混色自检 ==');
for (const r of runColorSelfTest()) {
  check(`${r.expr} = ${r.expected}`, r.ok, `实际 ${r.actual}`);
}

console.log('\n== 2. 射线追踪基础行为 ==');
{
  // 一个最小场景:手搭一个 Scene 风格对象
  const mk = (parts) => {
    const s = new Scene({
      gridSize: { cols: 10, rows: 7 },
      emitters: [{ x: 1, y: 3, angle: 0, color: 7 }],
      targets: [{ x: 8, y: 3, requiredColor: 7 }],
      walls: [],
      inventory: [],
      solution: [],
    });
    for (const p of parts) s.addPart(p.type, p.x, p.y, p.angle, p.color);
    s.update(0.016);
    return s;
  };
  // 直达
  let s = mk([]);
  check('无障碍直达花朵', s.targets[0].receivedColor === 7);
  // 镜子 45° 把向右的光折向下,花朵收不到
  s = mk([{ type: 'mirror', x: 3, y: 3, angle: 45 }]);
  check('45° 镜子反射后不再直达', s.targets[0].receivedColor === 0);
  const segs = s.traceResult.segments;
  const last = segs[segs.length - 1];
  check('反射光束垂直向下', last && Math.abs(last.bx - last.ax) < 1e-6 && last.by > last.ay);
  // 镜子 90° 反射回光源方向
  s = mk([{ type: 'mirror', x: 3, y: 3, angle: 90 }]);
  const back = s.traceResult.segments[s.traceResult.segments.length - 1];
  check('90° 镜子把光反射回去', back && back.bx < back.ax);
  // 分光棱镜:一束变两束
  s = mk([{ type: 'splitter', x: 5, y: 3, angle: 0 }]);
  check('分光棱镜产生 3 段光(入射+穿透+反射)', s.traceResult.segments.length === 3, `段数 ${s.traceResult.segments.length}`);
  check('分光后直达花朵仍收到光', s.targets[0].receivedColor === 7);
  // 滤色:红光过蓝滤片被吸收
  s = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 4 }]);
  s = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 1 }, { type: 'filter', x: 5, y: 3, angle: 0, color: 4 }]);
  check('红光再过蓝滤片被吸收', s.targets[0].receivedColor === 0);
  check('滤色玻璃内部有一段折射光', (() => { const q = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 1 }]); return q.traceResult.segments.some((g) => g.inside); })());
  // 滤色:红光过红滤片通过
  s = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 1 }]);
  check('白光过红滤片得红', s.targets[0].receivedColor === 1);
  // 白光拆解:白光经黄滤片得黄,再经蓝滤片得绿
  s = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 3 }]);
  check('白光过黄滤片得黄(3)', s.traceResult.segments.some((g) => g.color === 3));
  s.targets[0].requiredColor = 3;
  check('黄光到达黄花并蓄力绽放', simulate(s, 1.2));
  s = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 3 }, { type: 'filter', x: 5, y: 3, angle: 0, color: 4 }]);
  check('黄光再过蓝滤片被吸收', s.targets[0].receivedColor === 0);
  s = mk([{ type: 'filter', x: 3, y: 3, angle: 0, color: 6 }]);
  check('白光过青滤片得青(6)', s.targets[0].receivedColor === 6);
  // 深度保护:两面平行镜子左右夹击,光来回反射不会死循环
  const loop = new Scene({
    gridSize: { cols: 10, rows: 7 },
    emitters: [{ x: 1, y: 3, angle: 0, color: 1 }],
    targets: [],
    walls: [],
    inventory: [],
    solution: [],
  });
  loop.addPart('mirror', 0, 3, 90);
  loop.addPart('mirror', 2, 3, 90);
  const t0 = performance.now();
  const res = trace(loop);
  const ms = performance.now() - t0;
  check('平行镜面不死循环(maxDepth=15)', res.rayCount > 1 && res.rayCount <= 16 && ms < 5, `射线数 ${res.rayCount}, ${ms.toFixed(2)}ms`);
  // 边界终止:花朵不在光路上,光束应止于网格右边界
  const edge = new Scene({
    gridSize: { cols: 10, rows: 7 },
    emitters: [{ x: 1, y: 3, angle: 0, color: 1 }],
    targets: [{ x: 8, y: 1, requiredColor: 1 }],
    walls: [],
    inventory: [],
    solution: [],
  });
  edge.update(1 / 60);
  const b = edge.traceResult.segments[0];
  check('射线终止于网格边界', Math.abs(b.bx - (edge.originX + 10 * 64)) < 1e-6 && Math.abs(b.by - b.ay) < 1e-6);
}

console.log('\n== 3. 全部关卡官方解法可通关 ==');
for (const lvl of LEVELS) {
  const s = new Scene(lvl);
  check(`第 ${lvl.levelId} 关:空布局不能直接过关`, !simulate(s, 2));
  const s2 = new Scene(lvl);
  for (const p of lvl.solution) s2.addPart(p.type, p.x, p.y, p.angle, p.color);
  const ok = simulate(s2, 2);
  check(`第 ${lvl.levelId} 关「${lvl.title}」官方解法 2 秒内全部绽放`, ok, `charge=${s2.targets.map((t) => t.charge.toFixed(2)).join(',')}`);
  check(`第 ${lvl.levelId} 关:解法元件数 ${lvl.solution.length} ≤ starParts ${lvl.starParts}`, lvl.solution.length <= lvl.starParts);
  check(`第 ${lvl.levelId} 关:解法元件都在背包内`, lvl.solution.every((p) => {
    const total = lvl.inventory.filter((i) => i.type === p.type && (i.color || 0) === (p.color || 0)).reduce((a, i) => a + i.count, 0);
    const used = lvl.solution.filter((q) => q.type === p.type && (q.color || 0) === (p.color || 0)).length;
    return used <= total;
  }));
}

console.log('\n== 4. 真实交互路径模拟(背包拖拽 + 旋转步进) ==');
{
  const { PlaySession } = await import('../src/play.js');
  for (const lvl of LEVELS) {
    const app = {
      settings: { step: 45 },
      audio: { click() {}, pick() {}, place() {}, rotate() {}, invalid() {}, hint() {}, bloom() {}, newColor() {}, complete() {}, star() {}, setHum() {}, unlock() {} },
      showToast() {}, closeHintPanel() {}, levelStats: {}, levels: LEVELS, profile: {},
    };
    const s = new PlaySession(lvl, app);
    s.update(1 / 60);
    const ok = placeSolutionByInteraction(s, lvl);
    check(`第 ${lvl.levelId} 关:通过模拟拖拽/旋转摆出解法`, ok, ok ? '' : '交互失败');
  }
}

/** 用真实的 pointerDown/Move/Up 与 rotateSelected 摆出解法 */
function placeSolutionByInteraction(s, lvl) {
  const sc = s.scene;
  for (const q of lvl.solution) {
    const slots = sc.inventorySlots();
    s.inventoryRects = slots.map((r, i) => ({ ...r, x: i * 2, y: 0, w: 1, h: 1 }));
    const idx = s.inventoryRects.findIndex((r) => r.key === invKey(q.type, q.color));
    if (idx < 0 || s.inventoryRects[idx].left <= 0) return false;
    const c = sc.cellCenter(q.x, q.y);
    s.pointerDown(idx * 2, 0); // 点对应的背包槽
    s.pointerMove(c.x + 20, c.y + 20);
    s.pointerMove(c.x, c.y);
    s.pointerUp(c.x, c.y);
    const p = sc.partAt(q.x, q.y);
    if (!p) return false;
    if (q.angle) {
      s.selected = p;
      let guard = 0;
      while (p.angle !== q.angle && guard++ < 8) s.rotateSelected(45);
      if (p.angle !== q.angle) return false;
    }
  }
  return simulate(s.scene, 2);
}

function simulate(scene, seconds) {
  const dt = 1 / 60;
  for (let i = 0; i < seconds * 60; i++) {
    scene.update(dt);
    if (scene.isComplete()) return true;
  }
  return false;
}

console.log('\n== 5. 屏幕栈(叠层只有栈顶接收输入) ==');
{
  const st = new ScreenStack('menu');
  check('初始根屏幕为 menu', st.root === 'menu' && st.top === 'menu' && !st.isOverlayOpen());
  st.setRoot('play');
  check('切根屏幕清空叠层', st.root === 'play' && st.overlays.length === 0);
  st.push('guide');
  st.push('hint');
  check('依次压入后栈顶为 hint', st.top === 'hint' && st.overlays.join(',') === 'guide,hint');
  st.push('guide');
  check('重复压入已存在的叠层会提到栈顶', st.top === 'guide' && st.overlays.join(',') === 'hint,guide');
  check('pop 栈顶', st.pop() === true && st.top === 'hint');
  check('pop 指定名称', st.pop('guide') === false && st.pop('hint') === true && st.top === 'play');
  check('根屏幕不能被 pop', st.pop() === false && st.pop('play') === false && st.root === 'play');
  st.push('hint');
  st.push('complete');
  check('通关面板压栈后位于栈顶', st.isTop('complete'));
  check('popAll 回到根屏幕', st.popAll() || st.overlays.length === 0 && st.top === 'play');
  st.setRoot('menu');
  check('回到菜单', st.root === 'menu' && st.has('complete') === false);
}

console.log(failed ? `\n失败 ${failed} 项` : '\n全部通过 🎉');
process.exit(failed ? 1 : 0);
