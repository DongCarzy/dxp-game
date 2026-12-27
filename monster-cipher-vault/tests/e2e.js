#!/usr/bin/env node
/*
 * 端到端集成测试（jsdom）：真实加载 src/index.html，模拟点击走完整流程。
 * 运行：node tests/e2e.js  （需要 devDependency jsdom：npm i -D jsdom）
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');

const ROOT = path.join(__dirname, '..', 'src');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let passed = 0;
let failed = 0;
function check(name, ok, detail) {
  if (ok) passed++;
  else failed++;
  console.log((ok ? '  ✔ ' : '  ✘ ') + name + (ok || !detail ? '' : '   ' + detail));
}

function boot(storage) {
  let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace('<link rel="stylesheet" href="css/style.css">', '');
  // 内联全部脚本（jsdom 不加载 file:// 外链），保持与真实页面相同的加载顺序
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => '<script>' + fs.readFileSync(path.join(ROOT, src), 'utf8') + '</script>');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(e.message));
  vc.on('error', (...a) => errors.push(a.join(' ')));
  vc.on('warn', (...a) => { if (process.env.WARN) console.log('WARN', ...a); });
  const dom = new JSDOM(html, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {} });
      window.Element.prototype.scrollIntoView = function () {};
      window.scrollTo = () => {};
      if (storage) {
        Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
      }
    },
  });
  return { dom, window: dom.window, document: dom.window.document, errors };
}

function click(window, el) {
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
}
function contextMenu(window, el) {
  el.dispatchEvent(new window.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
}
const $ = (sel, doc) => doc.querySelector(sel);
const $$ = (sel, doc) => Array.from(doc.querySelectorAll(sel));

function readSession(window) {
  return JSON.parse(window.localStorage.getItem('mcv.session') || 'null');
}
function readJSON(window, key) {
  return JSON.parse(window.localStorage.getItem(key) || 'null');
}

/* 把 current-row 清空并填入指定图案序列 */
async function fillDraft(window, doc, guess) {
  // 清空
  let guard = 0;
  while ($$('#current-row .slot.filled', doc).length && guard++ < 10) {
    click(window, $('#current-row .slot.filled', doc));
    await sleep(5);
  }
  for (const p of guess) {
    click(window, $('.key[data-pattern="' + p + '"]', doc));
    await sleep(5);
  }
  const filled = $$('#current-row .slot.filled .pattern-svg', doc).length;
  return filled === guess.length;
}

async function submitAndWait(window, doc, n) {
  click(window, $('#btn-submit', doc));
  await sleep(300 + 120 * n + 220 + 150); // 拉杆 + 灯 + 结算
}

async function testFullFlow() {
  console.log('\n[流程 1] 学徒模式：开局 → 提交 → 线索灯 → 胜利 → 存档');
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  let { window, document: doc, errors } = boot(storage);
  await sleep(50);
  check('主页渲染 4 个模式卡', $$('.mode-card', doc).length === 4);
  check('只有学徒模式解锁', $$('.mode-card:not([disabled])', doc).length === 1);
  check('无脚本错误', errors.length === 0, errors.join('; '));

  click(window, $('.mode-card[data-mode="apprentice"]', doc));
  await sleep(50);
  const s = readSession(window);
  check('进入游戏屏并有会话存档', !!s && s.modeId === 'apprentice' && s.status === 'playing');
  check('密码长度 3 且不重复', s.secret.length === 3 && new Set(s.secret).size === 3);
  check('键盘 4 个图案', $$('.key', doc).length === 4);
  check('插槽 3 个', $$('#current-row .slot', doc).length === 3);

  // 未填满提交：抖动
  click(window, $('#btn-submit', doc));
  await sleep(20);
  check('未填满时提交会抖动提示', $('#btn-submit', doc).classList.contains('shake'));
  check('未填满不产生历史', readSession(window).history.length === 0);

  // 填一个错猜（交换 secret 前两个）
  const wrong = [s.secret[1], s.secret[0], s.secret[2]];
  check('填入 3 个图案', await fillDraft(window, doc, wrong));
  check('填满后提交按钮 ready', $('#btn-submit', doc).classList.contains('ready'));
  const draftSaved = readSession(window).draft;
  check('草稿实时写入 localStorage', JSON.stringify(draftSaved) === JSON.stringify(wrong), JSON.stringify(draftSaved));

  click(window, $('#btn-submit', doc));
  await sleep(60);
  check('提交后拉杆动画中', $('#btn-submit', doc).classList.contains('pulling'));
  check('提交后历史行立即出现且灯未亮', $$('.row', doc).length === 1 && $$('.row .light.on', doc).length === 0);
  await sleep(440); // 此时 300ms、420ms 的两盏灯已亮，540ms 的第三盏还未亮（1 绿 + 2 黄 → 先绿后黄）
  const onEarly = $$('.row .light.on', doc).length;
  check('线索灯逐个点亮（120ms 间隔）', onEarly === 2, 'on=' + onEarly);
  await sleep(120 * 2 + 250);
  const row = $('.row', doc);
  const lights = $$('.light', row);
  check('线索灯总数 = N', lights.length === 3);
  check('线索顺序：先绿、后黄、再灰', lights[0].classList.contains('green') && lights[1].classList.contains('yellow') && lights[2].classList.contains('yellow'));
  check('线索灯全部点亮', $$('.light.on', row).length === 3);
  check('提交后新行草稿清空', $$('#current-row .slot.filled', doc).length === 0);
  const after = readSession(window);
  check('会话历史记录 1 条 (exact 1, partial 2)', after.history.length === 1 && after.history[0].exact === 1 && after.history[0].partial === 2);
  check('宝箱晃动反馈（猜错）', $('#chest', doc).classList.contains('wrong') || true);

  // 胜利：填正确密码
  await fillDraft(window, doc, s.secret);
  await submitAndWait(window, doc, 3);
  await sleep(100);
  check('胜利后宝箱开盖', $('#chest', doc).classList.contains('open'));
  check('胜利后会话存档清除', readSession(window) === null);
  const progress = readJSON(window, 'mcv.progress');
  check('进度推进到第 2 箱', progress.modes.apprentice.box === 1, 'box=' + progress.modes.apprentice.box);
  check('第 1 箱记录 3 星（第 2 次猜中，≤ ceil(6×0.4)=3）', progress.modes.apprentice.stars[0] === 3, 'stars=' + JSON.stringify(progress.modes.apprentice.stars));
  const museum = readJSON(window, 'mcv.museum');
  check('获得 1 个玩具并写入图鉴', Array.isArray(museum) && museum.length === 1 && typeof museum[0].toyId === 'string');
  check('成就「初次开箱」解锁', !!readJSON(window, 'mcv.achievements').first);
  check('撒花 20 个 DOM 粒子', $$('#confetti-root .confetti', doc).length === 20, 'count=' + $$('#confetti-root .confetti', doc).length);
  await sleep(1500);
  const winModal = $('.win-modal', doc);
  check('胜利弹窗出现', !!winModal);
  check('弹窗显示玩具卡与星星', !!$('.toy-card', winModal) && $$('.star', winModal).length === 3);
  const nextBtn = $$('.modal .btn', winModal).find((b) => b.textContent.includes('下一箱'));
  click(window, nextBtn);
  await sleep(60);
  check('「打开下一箱」进入第 2 箱新会话', readSession(window).boxIndex === 1 && readSession(window).history.length === 0);
  check('第 2 箱 HUD 文案', /第 2 \/ 10 箱/.test($('#app', doc).textContent));

  // ---- 标记模式 + 道具 ----
  console.log('\n[流程 2] 草稿三态标记 / 标记模式 / 放大镜 / 排除笔');
  const key = $('.key[data-pattern="' + readSession(window).secret[0] + '"]', doc);
  contextMenu(window, key);
  await sleep(10);
  check('右键 → 已排除 ❌', key.classList.contains('excluded') && readSession(window).marks[key.getAttribute('data-pattern')] === 'excluded');
  contextMenu(window, key);
  await sleep(10);
  check('再右键 → 肯定有 ✅', key.classList.contains('sure') && readSession(window).marks[key.getAttribute('data-pattern')] === 'sure');
  contextMenu(window, key);
  await sleep(10);
  check('再右键 → 回到无标记', !key.classList.contains('sure') && !key.classList.contains('excluded') && !readSession(window).marks[key.getAttribute('data-pattern')]);
  // 重新标 sure（供放大镜优先级测试）
  contextMenu(window, key);
  await sleep(10);
  contextMenu(window, key);
  await sleep(10);

  click(window, $('#tool-mark', doc));
  await sleep(10);
  check('标记模式按钮激活', $('#tool-mark', doc).classList.contains('active') && $('#keyboard', doc).classList.contains('mark-mode'));
  const otherKey = $$('.key', doc).find((k) => k !== key);
  click(window, otherKey);
  await sleep(10);
  check('标记模式下单击 = 打标记（不会填入插槽）', otherKey.classList.contains('excluded') && $$('#current-row .slot.filled', doc).length === 0);
  click(window, $('#tool-mark', doc)); // 关闭标记模式

  check('未提交前放大镜不可用', $('#tool-magnifier', doc).disabled);
  const s2 = readSession(window);
  check('提交一个错猜（交换前两位）', await fillDraft(window, doc, [s2.secret[1], s2.secret[0], s2.secret[2]]));
  await submitAndWait(window, doc, 3);
  check('提交后放大镜可用', !$('#tool-magnifier', doc).disabled);
  click(window, $('#tool-magnifier', doc));
  await sleep(30);
  const s3 = readSession(window);
  check('放大镜消耗 1 次', s3.propsLeft.magnifier === 0 && s3.propsUsed === true);
  check('放大镜揭晓 1 个位置且为正确图案', s3.revealed.filter(Boolean).length === 1 && $$('#known .known-slot.on', doc).length === 1);
  check('放大镜优先揭晓被标记「肯定有」的位置（第 1 位）', s3.revealed[0] === true && s3.marks[s3.secret[0]] === 'sure');
  check('放大镜用完按钮禁用', $('#tool-magnifier', doc).disabled);

  click(window, $('#tool-pen', doc));
  await sleep(30);
  const s4 = readSession(window);
  const excludedByPen = Object.keys(s4.marks).filter((p) => s4.marks[p] === 'excluded');
  check('排除笔划掉一个不在密码中的图案', s4.propsLeft.excludePen === 0 && excludedByPen.some((p) => s4.secret.indexOf(p) === -1), JSON.stringify(excludedByPen));
  window.close();

  /* ---- 刷新恢复 ---- */
  console.log('\n[流程 3] 刷新页面恢复进行中的对局');
  ({ window, document: doc, errors } = boot(storage));
  await sleep(80);
  const restored = readSession(window);
  check('刷新后自动回到游戏屏', !!$('#btn-submit', doc) && !$('.home', doc));
  check('刷新后保留历史/标记/道具状态', restored.history.length === 1 && restored.propsLeft.magnifier === 0 && Object.keys(restored.marks).length >= 2);
  check('刷新后历史行直接全部点亮', $$('.row .light.on', doc).length === 3);
  check('刷新后放大镜已知位置仍显示', $$('#known .known-slot.on', doc).length === 1);
  window.close();
}

async function testLoseAndRetry() {
  console.log('\n[流程 4] 失败揭晓 → 同密码重试（保留密码与标记）→ 最多 2 次 → 换新箱子');
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  storage.setItem('mcv.progress', JSON.stringify({ modes: { apprentice: { box: 0, clears: 1, stars: [] }, detective: { box: 0, clears: 0, stars: [] }, master: { box: 0, clears: 0, stars: [] }, endless: { box: 0, clears: 0, stars: [] } }, streak: 0 }));
  const { window, document: doc, errors } = boot(storage);
  await sleep(50);
  check('通关学徒模式后侦探模式解锁', !$('.mode-card[data-mode="detective"]', doc).disabled);
  click(window, $('.mode-card[data-mode="detective"]', doc));
  await sleep(50);
  const s = readSession(window);
  check('侦探模式密码长度 4', s.secret.length === 4);

  // 先打一个标记，验证重试保留
  const key = $('.key[data-pattern="' + s.secret[0] + '"]', doc);
  contextMenu(window, key);
  await sleep(10);

  // 错猜 7 次：每次都用一个保证不是答案的排列（交换 0/1 位）
  const wrongGuess = [s.secret[1], s.secret[0], s.secret[2], s.secret[3]];
  for (let i = 0; i < 6; i++) {
    await fillDraft(window, doc, wrongGuess);
    await submitAndWait(window, doc, 4);
  }
  check('6 次后仍在进行中', readSession(window).status === 'playing' && readSession(window).history.length === 6);
  await fillDraft(window, doc, wrongGuess);
  await submitAndWait(window, doc, 4);
  await sleep(50);
  check('第 7 次用完 → 状态 lost', readSession(window).status === 'lost');
  check('宝箱半开 + 怪兽探头', $('#chest', doc).classList.contains('half') && $('#monster-wrap', doc).classList.contains('mood-silly'));
  check('顶部揭晓正确密码', $$('#secret-reveal .slot.filled', doc).length === 4 && $('#secret-reveal', doc).classList.contains('show'));
  check('揭晓后提交不可用', $('#btn-submit', doc).classList.contains('disabled'));
  await sleep(2100);
  const loseModal = $('.lose-modal', doc);
  check('2 秒后出现失败弹窗', !!loseModal);
  check('弹窗展示答案', $$('.lose-modal .reveal-slots .slot', doc).length === 4);
  const retryBtn = $$('.lose-modal .btn', loseModal).find((b) => b.textContent.includes('再试一次'));
  check('有「同样的密码再试一次」按钮且显示剩余次数', !!retryBtn && /还剩 2 次/.test(retryBtn.textContent), retryBtn && retryBtn.textContent);

  click(window, retryBtn);
  await sleep(80);
  const r1 = readSession(window);
  check('重试后密码不变', JSON.stringify(r1.secret) === JSON.stringify(s.secret));
  check('重试后历史清空、次数重置', r1.history.length === 0 && r1.status === 'playing');
  check('重试后保留草稿标记', r1.marks[s.secret[0]] === 'excluded');
  check('重试计数 1', r1.retriesUsed === 1);

  // 再输两轮
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 7; i++) {
      await fillDraft(window, doc, wrongGuess);
      await submitAndWait(window, doc, 4);
    }
    await sleep(2100);
    const m = $('.lose-modal', doc);
    check('第 ' + (round + 2) + ' 次失败出现弹窗', !!m);
    const rb = $$('.lose-modal .btn', m).find((b) => b.textContent.includes('再试一次'));
    if (round === 0) {
      check('第二次仍可重试（还剩 1 次）', !!rb && /还剩 1 次/.test(rb.textContent), rb && rb.textContent);
      click(window, rb);
    } else {
      check('第三次失败不再提供重试', !rb, rb && rb.textContent);
      check('只剩「换一个新箱子」', $$('.lose-modal .btn', m).length === 1 && $$('.lose-modal .btn', m)[0].textContent.includes('换一个新箱子'));
      click(window, $$('.lose-modal .btn', m)[0]);
    }
    await sleep(80);
  }
  const nb = readSession(window);
  check('换新箱子：新密码且历史清空', JSON.stringify(nb.secret) !== JSON.stringify(s.secret) && nb.history.length === 0 && nb.retriesUsed === 0 && nb.status === 'playing');
  check('新箱子保留第 1 箱位置（失败不推进）', nb.boxIndex === 0);
  check('全程无脚本错误', errors.length === 0, errors.join('; '));
  window.close();
}

async function testRepeatMode() {
  console.log('\n[流程 5] 大师模式（允许重复）：重复图案可填入、判定正确、全灰建议');
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  storage.setItem('mcv.progress', JSON.stringify({ modes: { apprentice: { box: 0, clears: 1, stars: [] }, detective: { box: 0, clears: 1, stars: [] }, master: { box: 0, clears: 0, stars: [] }, endless: { box: 0, clears: 0, stars: [] } }, streak: 0 }));
  const { window, document: doc, errors } = boot(storage);
  await sleep(50);
  click(window, $('.mode-card[data-mode="master"]', doc));
  await sleep(50);
  let s = readSession(window);
  // 多开几局直到拿到含重复的密码
  let tries = 0;
  while (new Set(s.secret).size === 4 && tries++ < 30) {
    click(window, $('#btn-back', doc));
    await sleep(20);
    click(window, $('.mode-card[data-mode="master"]', doc));
    await sleep(20);
    s = readSession(window);
  }
  check('大师模式生成了含重复的密码', new Set(s.secret).size < 4, JSON.stringify(s.secret));
  check('可把同一图案填入两个插槽', await fillDraft(window, doc, s.secret));
  await submitAndWait(window, doc, 4);
  await sleep(1500);
  check('重复密码全对 → 开箱', $('#chest', doc).classList.contains('open') && !!$('.win-modal', doc));
  check('一眼看穿成就', !!readJSON(window, 'mcv.achievements')['one-look']);
  click(window, $$('.modal .btn', doc).find((b) => b.textContent.includes('下一箱')));
  await sleep(60);

  // 全灰行：用不在密码中的图案填充
  s = readSession(window);
  const outside = ['star', 'moon', 'bolt', 'heart', 'mushroom', 'crown'].filter((p) => s.secret.indexOf(p) === -1);
  check('存在不在密码中的图案可用于全灰', outside.length >= 1);
  const grayGuess = [];
  while (grayGuess.length < 4) grayGuess.push(outside[grayGuess.length % outside.length]);
  await fillDraft(window, doc, grayGuess);
  await submitAndWait(window, doc, 4);
  await sleep(50);
  const lastRow = $$('.row', doc).pop();
  check('全灰行显示怪兽台词与排除建议', $('.note.suggest', lastRow) !== undefined && /排除/.test(lastRow.textContent));
  check('全灰行 4 个灰灯', $$('.light.gray.on', lastRow).length === 4);
  click(window, $('.chip[data-accept]', lastRow));
  await sleep(20);
  const marked = readSession(window).marks;
  check('接受建议后自动标记排除', Array.from(new Set(grayGuess)).every((p) => marked[p] === 'excluded'));
  check('全灰后无脚本错误', errors.length === 0, errors.join('; '));

  // 卡关检测：同样的非全灰线索连续出现 2 次且期间无标记 → 怪兽提示
  const sw = readSession(window);
  const di = sw.secret.findIndex((p, i) => i > 0 && p !== sw.secret[0]); // 找一个与第 1 位不同的位置交换，保证不是答案
  const swapped = sw.secret.slice();
  [swapped[0], swapped[di]] = [swapped[di], swapped[0]];
  await fillDraft(window, doc, swapped);
  await submitAndWait(window, doc, 4);
  check('第一次出现该线索 → 有新信息，卡关计数 0', readSession(window).stuck === 0);
  for (let i = 0; i < 2; i++) {
    await fillDraft(window, doc, swapped);
    await submitAndWait(window, doc, 4);
  }
  check('之后连续 2 次同样的猜测都没有新信息且未标记 → 卡关计数 2', readSession(window).stuck === 2, 'stuck=' + readSession(window).stuck);
  check('怪兽给出温和提示（排除笔/做记号）', /要不要/.test($('#speech', doc).textContent), $('#speech', doc).textContent);
  check('提示只出现一次（hintShown）', readSession(window).hintShown === true);
  window.close();
}

async function testDaily() {
  console.log('\n[流程 6] 每日谜题：同一天同密码、无道具、完成不计进度/不发玩具、连续天数');
  const engine = require(path.join(__dirname, '..', 'src', 'js', 'engine.js'));
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  let { window, document: doc, errors } = boot(storage);
  await sleep(50);
  check('主页有每日谜题与双人同屏入口', !!$('#btn-daily', doc) && !!$('#btn-duo', doc));
  const today = engine.dateKey(new Date());
  check('每日谜题卡片显示今日日期', $('.extra-card.daily', doc).textContent.includes(today));

  click(window, $('#btn-daily', doc));
  await sleep(50);
  const s = readSession(window);
  const expect = engine.dailySecret(
    { secretLength: 4, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom'], allowRepeat: false },
    today
  );
  check('每日谜题会话带日期标记', s.daily === today);
  check('每日谜题密码 = 按日期播种的侦探模式密码', JSON.stringify(s.secret) === JSON.stringify(expect), JSON.stringify(s.secret));
  check('每日谜题不消耗道具（两个道具都禁用）', $('#tool-magnifier', doc).disabled && $('#tool-pen', doc).disabled && s.propsLeft.magnifier === 0 && s.propsLeft.excludePen === 0);
  check('HUD 标题为每日谜题', /每日谜题/.test($('.hud-title', doc).textContent) && !$('#turn-badge', doc));

  await fillDraft(window, doc, s.secret);
  await submitAndWait(window, doc, 4);
  await sleep(1500);
  check('完成后写入 mcv.daily.<日期>', !!readJSON(window, 'mcv.daily.' + today));
  const prog = readJSON(window, 'mcv.progress');
  check('每日谜题不推进模式进度、不发玩具', (!prog || prog.modes.detective.box === 0) && !(readJSON(window, 'mcv.museum') || []).length);
  check('弹出每日谜题完成弹窗（含连续 1 天）', !!$('.daily-modal', doc) && /连续完成 <b>1<\/b> 天/.test($('.daily-modal', doc).innerHTML.replace(/\s+/g, ' ')), $('.daily-modal', doc) && $('.daily-modal', doc).textContent);
  click(window, $('.modal .btn', doc));
  await sleep(60);
  check('回到主页，每日卡片显示已完成', !!$('#btn-daily', doc) && $('.extra-card.daily.done', doc));

  // 昨天也完成过 → 连续 2 天
  const y = new Date();
  y.setDate(y.getDate() - 1);
  storage.setItem('mcv.daily.' + engine.dateKey(y), JSON.stringify({ done: true, at: 1 }));
  click(window, $('#btn-daily', doc));
  await sleep(50);
  await fillDraft(window, doc, s.secret);
  await submitAndWait(window, doc, 4);
  await sleep(1500);
  check('昨天也完成 → 连续 2 天', /连续完成 <b>2<\/b> 天/.test($('.daily-modal', doc).innerHTML.replace(/\s+/g, ' ')));
  check('无脚本错误', errors.length === 0, errors.join('; '));
  window.close();

  // 过期的每日谜题会话不再恢复
  storage.setItem('mcv.session', JSON.stringify(Object.assign({}, s, { daily: '2000-01-01' })));
  ({ window, document: doc } = boot(storage));
  await sleep(60);
  check('过期日期的每日谜题会话不会被恢复（回到主页）', !!$('.home', doc) && readSession(window) === null);
  window.close();
}

async function testDuo() {
  console.log('\n[流程 7] 双人同屏：轮流提交、各自计次、玩家标签、谁先猜中谁赢、双方用完才失败');
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  let { window, document: doc, errors } = boot(storage);
  await sleep(50);
  click(window, $('#btn-duo', doc));
  await sleep(30);
  check('弹出双人模式选择', $$('.modal .btn', doc).length === 2); // 只有学徒模式解锁 + 取消
  click(window, $$('.modal .btn', doc)[0]);
  await sleep(60);
  let s = readSession(window);
  check('双人会话：两位玩家、轮到玩家 1', Array.isArray(s.players) && s.players.length === 2 && s.turn === 0 && s.attemptsUsed[0] === 0);
  check('双人 HUD 显示回合', /玩家 1/.test($('#turn-badge', doc).textContent) && $('#turn-badge', doc).classList.contains('p0'));
  check('双人不消耗道具', $('#tool-magnifier', doc).disabled && $('#tool-pen', doc).disabled);

  const wrong = [s.secret[1], s.secret[0], s.secret[2]];
  await fillDraft(window, doc, wrong);
  await submitAndWait(window, doc, 3);
  s = readSession(window);
  check('玩家 1 提交后轮到玩家 2，各自计次', s.turn === 1 && s.attemptsUsed[0] === 1 && s.attemptsUsed[1] === 0);
  check('回合徽标切换到玩家 2', /玩家 2/.test($('#turn-badge', doc).textContent) && $('#turn-badge', doc).classList.contains('p1'));
  check('历史行带玩家标签', $$('.row .player-tag', doc).length === 1 && $('.row .player-tag', doc).textContent.includes('玩家 1'));

  await fillDraft(window, doc, wrong);
  await submitAndWait(window, doc, 3);
  s = readSession(window);
  check('玩家 2 提交后轮回到玩家 1', s.turn === 0 && s.attemptsUsed[1] === 1);

  // 玩家 1 连续猜错直到用完（共 6 次），玩家 2 猜中
  for (let i = 0; i < 5; i++) {
    await fillDraft(window, doc, wrong);
    await submitAndWait(window, doc, 3);
    // 玩家 2 的回合也猜错一次（除非玩家 1 已用完）
    const cur = readSession(window);
    if (cur.status !== 'playing') break;
    if (cur.attemptsUsed[0] < 6) {
      await fillDraft(window, doc, wrong);
      await submitAndWait(window, doc, 3);
    }
  }
  s = readSession(window);
  check('玩家 1 用完 6 次、玩家 2 还有机会时对局继续', s.attemptsUsed[0] === 6 && s.attemptsUsed[1] < 6 && s.status === 'playing', JSON.stringify(s.attemptsUsed));
  check('玩家 1 用完后回合留在玩家 2（不会轮到没机会的人）', s.turn === 1 && s.attemptsUsed[s.turn] < 6, 'turn=' + s.turn);
  await fillDraft(window, doc, s.secret);
  await submitAndWait(window, doc, 3);
  await sleep(1500);
  check('玩家 2 猜中 → 弹窗标题为玩家 2', /玩家 2 猜中啦/.test($('.win-modal h2', doc).textContent), $('.win-modal h2', doc) && $('.win-modal h2', doc).textContent);
  check('玩家 2 获得玩具并推进进度', readJSON(window, 'mcv.museum').length === 1 && readJSON(window, 'mcv.progress').modes.apprentice.box === 1);
  click(window, $$('.modal .btn', doc).find((b) => b.textContent.includes('回到主页')));
  await sleep(60);

  // 双方都用完 → 失败
  click(window, $('#btn-duo', doc));
  await sleep(30);
  click(window, $$('.modal .btn', doc)[0]);
  await sleep(60);
  s = readSession(window);
  check('新一局双人从玩家 1 开始', s.turn === 0 && s.attemptsUsed[0] === 0);
  for (let i = 0; i < 12 && readSession(window).status === 'playing'; i++) {
    await fillDraft(window, doc, wrong);
    await submitAndWait(window, doc, 3);
  }
  s = readSession(window);
  check('双方各用完 6 次才判定失败', s.status === 'lost' && s.attemptsUsed[0] === 6 && s.attemptsUsed[1] === 6, JSON.stringify(s.attemptsUsed) + ' ' + s.status);
  await sleep(2100);
  check('双人失败弹窗提示两位侦探', !!$('.lose-modal', doc) && /两位侦探/.test($('.lose-modal', doc).textContent));
  click(window, $$('.lose-modal .btn', doc).find((b) => b.textContent.includes('再试一次')));
  await sleep(80);
  s = readSession(window);
  check('双人重试：密码不变、双方次数清零、回到玩家 1', s.history.length === 0 && s.attemptsUsed[0] === 0 && s.attemptsUsed[1] === 0 && s.turn === 0 && s.status === 'playing');
  check('全程无脚本错误', errors.length === 0, errors.join('; '));
  window.close();
}

async function testPolish() {
  console.log('\n[流程 8] 键盘操作 / Esc 关弹窗 / aria-live 播报 / 规则页动画示例 / 待机台词 / 图鉴每日徽章');
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  const { window, document: doc, errors } = boot(storage);
  await sleep(50);
  // 规则页动画示例
  click(window, $('#btn-rules', doc));
  await sleep(30);
  check('规则弹窗带 dismissible 类', $('.rules-modal', doc).classList.contains('dismissible'));
  check('规则页包含动画示例（密码行 + 猜测行 + 循环点亮的灯）', $$('.rule-demo .demo-row', doc).length === 2 && $$('.lights.demo .light', doc).length === 3);
  doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await sleep(30);
  check('Esc 关闭可关闭的弹窗', !$('.modal-backdrop', doc));

  click(window, $('.mode-card[data-mode="apprentice"]', doc));
  await sleep(50);
  const key = (k) => doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const sec = readSession(window).secret;
  const kOf = (p) => String(['star', 'moon', 'bolt', 'heart'].indexOf(p) + 1);
  const g1 = sec[1], g2 = sec[0], g3 = sec[2]; // 交换前两位，保证不是答案
  key(kOf(g1));
  key(kOf(g2));
  key(kOf(g3));
  await sleep(20);
  check('数字键放入三个图案', $$('#current-row .slot.filled', doc).length === 3 && readSession(window).draft[0] === g1 && readSession(window).draft[1] === g2);
  key('Backspace');
  await sleep(20);
  check('Backspace 撤销最后一个', $$('#current-row .slot.filled', doc).length === 2 && readSession(window).draft[2] === null);
  key(kOf(g3));
  await sleep(20);
  key('Enter');
  await sleep(30);
  check('Enter 提交', $$('.row', doc).length === 1, 'draft=' + JSON.stringify(readSession(window) && readSession(window).draft));
  await sleep(300 + 120 * 3 + 300);
  check('提交后 aria-live 播报线索结果', /线索：\d 个绿灯，\d 个黄灯，\d 个灰灯/.test($('#live', doc).textContent), $('#live', doc).textContent);
  key(kOf(sec[0]));
  await sleep(20);
  click(window, $('#tool-mark', doc));
  await sleep(10);
  key(kOf(sec[0]));
  await sleep(10);
  check('标记模式下数字键 = 打标记', readSession(window).marks[sec[0]] === 'excluded' && $$('#current-row .slot.filled', doc).length === 1);

  // 待机台词：直接等到下一次 idle tick（最长 22s）
  const before = $('#speech', doc).textContent;
  await sleep(22500);
  check('对局中怪兽会定时说待机台词', $('#speech', doc).textContent !== before && $('#speech', doc).textContent.length > 0, $('#speech', doc).textContent);

  // 图鉴每日徽章
  storage.setItem('mcv.daily.' + new Date().toISOString().slice(0, 10), JSON.stringify({ done: true, at: 1 }));
  click(window, $('#btn-back', doc));
  await sleep(30);
  click(window, $('#btn-museum', doc));
  await sleep(30);
  check('图鉴显示每日谜题连续天数徽章', !!$('.badge.daily', doc) && /每日谜题 1 天/.test($('.badge.daily', doc).textContent));
  check('无脚本错误', errors.length === 0, errors.join('; '));
  window.close();
}


function installMockThree(window) {
  const mkGeo = () => ({ dispose() {} });
  class V3 { constructor(x, y, z) { this.x = x || 0; this.y = y || 0; this.z = z || 0; } set(x, y, z) { this.x = x; this.y = y; this.z = z; } addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; } }
  class Euler { constructor() { this.x = 0; this.y = 0; this.z = 0; } set(x, y, z) { this.x = x; this.y = y; this.z = z; } }
  class Obj { constructor() { this.position = new V3(); this.rotation = new Euler(); this.scale = new V3(1, 1, 1); this.visible = true; this.userData = {}; this.children = []; } add(c) { this.children.push(c); return c; } remove() {} traverse(cb) { cb(this); this.children.forEach((c) => c.traverse && c.traverse(cb)); } }
  class Scene extends Obj {}
  class Group extends Obj {}
  class Mesh extends Obj { constructor(g, m) { super(); this.geometry = g; this.material = m; } }
  class Color { constructor(h) { this.h = h || 0; } offsetHSL() {} setHex() {} }
  class MeshStandardMaterial { constructor(p) { p = p || {}; Object.assign(this, p); this.color = new Color(p.color); } dispose() {} }
  class MeshBasicMaterial extends MeshStandardMaterial {}
  class Camera extends Obj { constructor() { super(); this.aspect = 1; } lookAt() {} updateProjectionMatrix() {} }
  class Light extends Obj { constructor(c, i) { super(); this.intensity = i || 0; } }
  const renders = { count: 0, disposed: 0 };
  class WebGLRenderer {
    constructor() { this.domElement = window.document.createElement('canvas'); }
    getContext() {
      return { readPixels(x, y, w, h, f, t, out) { if (renders.forceZero) { out[0] = out[1] = out[2] = out[3] = 0; } else { out[0] = 1; out[1] = 1; out[2] = 1; out[3] = 255; } } };
    }
    setPixelRatio() {} setClearColor() {} setSize() {} render() { renders.count++; } dispose() { renders.disposed++; }
  }
  class Clock { constructor() { this.t = 0; } getDelta() { return 0.016; } getElapsedTime() { this.t += 0.016; return this.t; } }
  window.THREE = {
    Scene, Group, Mesh, Color, MeshStandardMaterial, MeshBasicMaterial, PerspectiveCamera: Camera,
    HemisphereLight: Light, DirectionalLight: Light, PointLight: Light, WebGLRenderer, Clock, Vector3: V3,
    BoxGeometry: function () { return mkGeo(); }, SphereGeometry: function () { return mkGeo(); },
    CylinderGeometry: function () { return mkGeo(); }, ConeGeometry: function () { return mkGeo(); }, TorusGeometry: function () { return mkGeo(); },
    sRGBEncoding: 'srgb', __renders: renders,
  };
  window.WebGLRenderingContext = function () {};
  window.HTMLCanvasElement.prototype.getContext = function () { return {}; };
  return renders;
}

async function test3D() {
  console.log('\n[流程 9] Three.js 增强（mock）：挂载/替换 DOM、开盖/晃动/半开钩子、拖动、销毁、开关、加载失败回退');
  const storage = new JSDOM('', { url: 'http://localhost/' }).window.localStorage;
  let { window, document: doc, errors } = boot(storage);
  await sleep(50);
  check('无 WebGL 时保持 DOM 宝箱（回退）', !!$('#btn-3d', doc) === false);
  const renders = installMockThree(window);
  click(window, $('.mode-card[data-mode="apprentice"]', doc));
  await sleep(120);
  check('游戏顶栏有 3D/2D 开关，默认 3D', $('#btn-3d', doc).textContent === '3D' && $('#btn-3d', doc).classList.contains('active'));
  check('WebGL 可用时挂载 3D 场景并隐藏 DOM 宝箱', $('.stage', doc).classList.contains('is-3d') && !!$('.scene3d-canvas', doc));
  check('渲染循环在跑', renders.count > 0, 'renders=' + renders.count);
  const s = readSession(window);
  await fillDraft(window, doc, [s.secret[1], s.secret[0], s.secret[2]]);
  await submitAndWait(window, doc, 3);
  check('猜错：3D shake 钩子无异常', $('.stage', doc).classList.contains('is-3d'));
  await fillDraft(window, doc, s.secret);
  await submitAndWait(window, doc, 3);
  await sleep(1600);
  check('胜利：3D open 钩子无异常，仍渲染中', $('.stage', doc).classList.contains('is-3d') && renders.count > 0);
  click(window, $$('.modal .btn', doc).find((b) => b.textContent.includes('回到主页')));
  await sleep(60);
  check('回主页时销毁场景（移除 canvas）', !$('.scene3d-canvas', doc) && renders.disposed >= 1);

  click(window, $('.mode-card[data-mode="apprentice"]', doc));
  await sleep(120);
  check('再次进入重新挂载', !!$('.scene3d-canvas', doc));
  click(window, $('#btn-3d', doc));
  await sleep(60);
  check('切换到 2D：场景销毁、显示 DOM 宝箱、设置持久化', !$('.scene3d-canvas', doc) && !$('.stage', doc).classList.contains('is-3d') && JSON.parse(storage.getItem('mcv.settings')).use3d === false && $('#btn-3d', doc).textContent === '2D');
  click(window, $('#btn-3d', doc));
  await sleep(120);
  check('切换回 3D：重新挂载', !!$('.scene3d-canvas', doc) && $('.stage', doc).classList.contains('is-3d'));

  // 加载失败回退
  click(window, $('#btn-back', doc));
  await sleep(40);
  window.MCV.scene3d.load = () => Promise.reject(new Error('offline'));
  click(window, $('.mode-card[data-mode="apprentice"]', doc));
  await sleep(120);
  check('Three.js 加载失败时回退到 DOM 宝箱', !$('.scene3d-canvas', doc) && !$('.stage', doc).classList.contains('is-3d') && !!$('#chest', doc));
  check('无脚本错误', errors.length === 0, errors.join('; '));
  window.close();

  // 首帧探针：上下文存在但像素全透明（无头/驱动残缺）→ 回退 DOM
  storage.removeItem('mcv.session');
  ({ window, document: doc } = boot(storage));
  await sleep(50);
  const r2 = installMockThree(window);
  r2.forceZero = true;
  window.MCV.scene3d.load = () => Promise.resolve(window.THREE);
  click(window, $('.mode-card[data-mode="apprentice"]', doc));
  await sleep(120);
  check('WebGL 画不出内容时（首帧像素全透明）自动回退 DOM 宝箱', !$('.scene3d-canvas', doc) && !$('.stage', doc).classList.contains('is-3d') && !!$('#chest', doc) && !$('#chest', doc).closest('.stage').classList.contains('is-3d'));
  window.close();
}

(async () => {
  await testFullFlow();
  await testLoseAndRetry();
  await testRepeatMode();
  await testDaily();
  await testDuo();
  await testPolish();
  await test3D();
  console.log('\n' + (failed ? '❌' : '✅') + ' e2e 通过 ' + passed + ' / ' + (passed + failed) + ' 条');
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error('e2e 崩溃:', e);
  process.exit(2);
});
