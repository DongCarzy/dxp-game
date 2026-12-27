/*
 * 怪兽密码箱 —— 主程序（纯 DOM）
 * 依赖：engine.js / data.js / storage.js / audio.js
 */
(function () {
  'use strict';
  const rootConsole = window.console || {};
  const E = MCV.engine;
  const D = MCV.data;
  const Store = MCV.store;
  const Sfx = MCV.audio;

  const LEVER_MS = 300; // 拉杆动画
  const LIGHT_MS = 120; // 线索灯间隔
  const REVEAL_MS = 2000; // 失败揭晓展示时长
  const MAX_RETRIES = 2;
  const MARK_CYCLE = ['none', 'excluded', 'sure'];
  const MARK_ICON = { excluded: '❌', sure: '✅' };

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 小工具 ---------------- */
  const $ = (sel, el) => (el || document).querySelector(sel);
  function h(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function rand(n) {
    return Math.floor(Math.random() * n);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }
  function after(ms, fn) {
    return window.setTimeout(fn, ms);
  }
  function fmtDate(ts) {
    try {
      const d = new Date(ts);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    } catch (e) {
      return '';
    }
  }

  /* ---------------- 持久化状态 ---------------- */
  const state = {
    progress: null, // { modes: { modeId: { box, clears, stars[] } }, streak }
    museum: [], // [{ toyId, at, modeId }]
    achievements: {}, // { id: timestamp }
    settings: { muted: false, use3d: true },
    session: null, // 进行中对局
    screen: 'home',
    busy: false,
    markMode: false,
    lastLine: {},
    moodTimer: 0,
    confettiTimer: 0,
    scene3d: null, // Three.js 增强场景（可用时）
    scene3dToken: 0,
  };

  function defaultProgress() {
    const modes = {};
    D.MODES.forEach((m) => {
      modes[m.modeId] = { box: 0, clears: 0, stars: [] };
    });
    return { modes, streak: 0 };
  }

  function loadAll() {
    const p = Store.get('progress', null);
    state.progress = defaultProgress();
    if (p && p.modes) {
      D.MODES.forEach((m) => {
        const src = p.modes[m.modeId];
        if (src) {
          state.progress.modes[m.modeId] = {
            box: Math.min(Math.max(0, src.box | 0), m.boxesPerMode - 1),
            clears: Math.max(0, src.clears | 0),
            stars: Array.isArray(src.stars) ? src.stars : [],
          };
        }
      });
      state.progress.streak = Math.max(0, (p.streak | 0) || 0);
    }
    state.museum = Store.get('museum', []) || [];
    state.achievements = Store.get('achievements', {}) || {};
    state.settings = Object.assign({ muted: false, use3d: true }, Store.get('settings', {}) || {});
    Sfx.setMuted(state.settings.muted);
  }

  function saveProgress() {
    Store.set('progress', state.progress);
  }
  function saveSession() {
    if (state.session) Store.set('session', state.session);
    else Store.remove('session');
  }
  function saveSettings() {
    Store.set('settings', state.settings);
  }

  function ownedToyIds() {
    return state.museum.map((t) => t.toyId);
  }
  function uniqueOwned() {
    return Array.from(new Set(ownedToyIds()));
  }
  function setComplete(setId) {
    return D.TOYS.filter((t) => t.set === setId).every((t) => ownedToyIds().indexOf(t.id) !== -1);
  }
  function isUnlocked(modeId) {
    const idx = D.MODES.findIndex((m) => m.modeId === modeId);
    if (idx <= 0) return true;
    const prev = D.MODES[idx - 1];
    return state.progress.modes[prev.modeId].clears > 0;
  }

  /* ---------------- 对局会话 ---------------- */
  const DAILY_MODE = 'detective';

  function todayKey() {
    return E.dateKey(new Date());
  }

  function isDaily(s) {
    return !!(s && s.daily);
  }
  function isTwoPlayer(s) {
    return !!(s && s.players);
  }
  function currentPlayerIndex(s) {
    return isTwoPlayer(s) ? s.turn : null;
  }
  /** 某方已用次数（单人 = 历史条数） */
  function attemptsUsedBy(s, idx) {
    if (!isTwoPlayer(s)) return s.history.length;
    return idx == null ? s.attemptsUsed[s.turn] : s.attemptsUsed[idx];
  }
  /** 是否用完所有机会（双人 = 两方都用完） */
  function exhausted(s, mode) {
    if (!isTwoPlayer(s)) return s.history.length >= mode.maxAttempts;
    return s.attemptsUsed.every((n) => n >= mode.maxAttempts);
  }
  /** 双人：轮到另一方；若另一方已用完机会，则继续由当前方猜 */
  function advanceTurn(s, mode) {
    const other = (s.turn + 1) % 2;
    if (s.attemptsUsed[other] < mode.maxAttempts) s.turn = other;
  }

  /**
   * @param {string} modeId
   * @param {number} boxIndex
   * @param {{daily?: string|null, players?: string[]}} [opts]
   */
  function newSession(modeId, boxIndex, opts) {
    const mode = D.getMode(modeId);
    const o = opts || {};
    const session = {
      modeId,
      boxIndex,
      secret: E.generateSecret(mode),
      history: [], // { guess, exact, partial, suggest, player? }
      draft: new Array(mode.secretLength).fill(null),
      marks: {}, // patternId -> 'excluded' | 'sure'
      marksMade: 0,
      propsLeft: Object.assign({}, mode.props),
      propsUsed: false,
      revealed: new Array(mode.secretLength).fill(false),
      status: 'playing', // playing | lost
      retriesUsed: 0,
      stuck: 0,
      hintShown: false,
      marksDirty: false,
      startedAt: Date.now(),
    };
    if (o.daily) {
      // 每日谜题：按日期播种，同一天所有玩家同一个密码；不消耗道具
      session.daily = o.daily;
      session.secret = E.dailySecret(mode, o.daily);
      session.propsLeft = { magnifier: 0, excludePen: 0 };
    }
    if (o.players && o.players.length === 2) {
      // 双人同屏：轮流猜测同一密码，线索对双方公开，各自计次
      session.players = o.players.slice();
      session.turn = 0;
      session.attemptsUsed = [0, 0];
      session.propsLeft = { magnifier: 0, excludePen: 0 };
    }
    return session;
  }

  function validSession(s) {
    if (!s || typeof s !== 'object') return false;
    const mode = D.getMode(s.modeId);
    if (!mode) return false;
    if (!Array.isArray(s.secret) || s.secret.length !== mode.secretLength) return false;
    if (s.secret.some((p) => !D.PATTERNS[p])) return false;
    if (!Array.isArray(s.history) || !Array.isArray(s.draft) || !Array.isArray(s.revealed)) return false;
    if (s.daily && s.daily !== todayKey()) return false; // 过期的每日谜题不再恢复
    if (s.players && (!Array.isArray(s.attemptsUsed) || s.attemptsUsed.length !== 2)) return false;
    return true;
  }

  function startSession(modeId, boxIndex, opts) {
    state.session = newSession(modeId, boxIndex, opts);
    state.busy = false;
    state.markMode = false;
    saveSession();
    state.screen = 'game';
    renderGame();
  }

  function currentMode() {
    return state.session ? D.getMode(state.session.modeId) : null;
  }
  function currentMonster() {
    const m = currentMode();
    return m ? D.MONSTERS[m.monster] : null;
  }

  /* ---------------- 台词与情绪 ---------------- */
  function say(category, text) {
    const el = $('#speech');
    if (!el) return;
    let line = text;
    if (!line) {
      const m = currentMonster();
      const lines = (m && m.lines[category]) || [];
      if (!lines.length) return;
      let idx = rand(lines.length);
      if (lines.length > 1 && state.lastLine[category] === idx) idx = (idx + 1 + rand(lines.length - 1)) % lines.length;
      state.lastLine[category] = idx;
      line = lines[idx];
    }
    el.textContent = line;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  function mood(name, ms) {
    const wrap = $('#monster-wrap');
    if (wrap) {
      wrap.className = 'monster-wrap mood-' + name + (hasSkin(currentMonster()) ? ' has-skin' : '');
    }
    scene3dCall('setMood', name, ms);
    clearTimeout(state.moodTimer);
    state.moodTimer = after(ms || 2400, () => {
      wrap.className = 'monster-wrap mood-idle' + (hasSkin(currentMonster()) ? ' has-skin' : '');
    });
  }

  function hasSkin(monster) {
    return !!(monster && setComplete(monster.set));
  }

  /* ---------------- Three.js 增强（GDD 10.3）：挂载 / 卸载 / 状态钩子 ---------------- */
  function dispose3D() {
    state.scene3dToken++;
    if (state.scene3d) {
      try {
        state.scene3d.dispose();
      } catch (e) {
        /* ignore */
      }
      state.scene3d = null;
    }
  }
  function scene3dCall(fn, a, b) {
    if (state.scene3d && typeof state.scene3d[fn] === 'function') {
      try {
        state.scene3d[fn](a, b);
      } catch (e) {
        /* 场景出错不影响游戏逻辑 */
      }
    }
  }
  function tryMount3D() {
    dispose3D();
    const stage = $('.stage');
    const mount = $('#stage3d');
    if (!stage || !mount) return;
    if (!state.settings.use3d || !MCV.scene3d || !MCV.scene3d.supported()) return;
    const monster = currentMonster();
    const s = state.session;
    const token = state.scene3dToken;
    MCV.scene3d
      .load()
      .then((THREE) => {
        if (token !== state.scene3dToken || !state.session || state.session !== s || !$('#stage3d')) return;
        state.scene3d = MCV.scene3d.create(THREE, mount, { monsterId: monster.id, monsterColor: monster.color });
        stage.classList.add('is-3d');
        if (s.status === 'lost') scene3dCall('half');
      })
      .catch((err) => {
        /* 加载或初始化失败：保持 DOM 版本 */
        if (rootConsole && rootConsole.warn) rootConsole.warn('[mcv] 3D 未启用，回退 DOM：', err && err.message ? err.message : err);
      });
  }

  function toggle3D() {
    state.settings.use3d = !state.settings.use3d;
    saveSettings();
    Sfx.tap();
    if (state.screen === 'game' && state.session) renderGame();
    update3DButton();
  }
  function update3DButton() {
    const el = $('#btn-3d');
    if (!el) return;
    el.textContent = state.settings.use3d ? '3D' : '2D';
    el.setAttribute('aria-label', state.settings.use3d ? '切换到平面版宝箱' : '切换到 3D 宝箱');
    el.classList.toggle('active', state.settings.use3d);
  }

  /* ---------------- DOM：弹窗 / 提示 / 撒花 ---------------- */
  let modalEl = null;
  function showModal(opts) {
    closeModal();
    const root = $('#modal-root');
    const btns = (opts.buttons || [])
      .map((b, i) => '<button class="btn ' + (b.kind || 'ghost') + '" data-i="' + i + '">' + esc(b.label) + '</button>')
      .join('');
    modalEl = h(
      '<div class="modal-backdrop"><div class="modal ' + (opts.className || '') + (opts.dismissible ? ' dismissible' : '') + '" role="dialog" aria-modal="true">' +
        '<h2>' + (opts.title || '') + '</h2>' +
        '<div class="modal-body">' + (opts.html || '') + '</div>' +
        (btns ? '<div class="modal-actions">' + btns + '</div>' : '') +
        '</div></div>'
    );
    (opts.buttons || []).forEach((b, i) => {
      const el = $('[data-i="' + i + '"]', modalEl);
      el.addEventListener('click', () => {
        Sfx.tap();
        if (b.onClick) b.onClick(modalEl);
        if (!b.keepOpen) closeModal();
      });
    });
    if (opts.dismissible) {
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeModal();
      });
    }
    root.appendChild(modalEl);
    return modalEl;
  }
  function closeModal() {
    if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl);
    modalEl = null;
  }

  /* 屏幕阅读器播报（视觉隐藏的 aria-live 区域） */
  function announce(text) {
    const el = $('#live');
    if (!el) return;
    el.textContent = '';
    after(50, () => {
      el.textContent = text;
    });
  }

  function toast(html) {
    const root = $('#toast-root');
    const el = h('<div class="toast">' + html + '</div>');
    root.appendChild(el);
    after(2400, () => el.classList.add('hide'));
    after(2900, () => el.remove());
  }

  function confetti(count) {
    if (reduceMotion) return;
    const root = $('#confetti-root');
    const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#fbbf24'];
    const n = count || 20;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      p.className = 'confetti';
      p.style.left = Math.random() * 100 + '%';
      p.style.background = colors[rand(colors.length)];
      p.style.animationDelay = Math.random() * 0.6 + 's';
      p.style.animationDuration = 1.6 + Math.random() * 1.2 + 's';
      const size = 8 + rand(8);
      p.style.width = size + 'px';
      p.style.height = size * (0.4 + Math.random() * 0.8) + 'px';
      p.style.setProperty('--rot', (180 + rand(540)) + 'deg');
      root.appendChild(p);
      after(3200, () => p.remove());
    }
  }

  /* ---------------- 屏幕：主页 ---------------- */
  function goHome() {
    state.screen = 'home';
    closeModal();
    stopIdleTalker();
    dispose3D();
    saveSession();
    renderHome();
  }

  /* 怪兽待机台词：对局中每 14~22 秒随机说一句（忙碌、弹窗、非游戏屏时不打扰） */
  function startIdleTalker() {
    stopIdleTalker();
    state.idleTimer = after(14000 + rand(8000), idleTick);
  }
  function stopIdleTalker() {
    clearTimeout(state.idleTimer);
    state.idleTimer = 0;
  }
  function idleTick() {
    state.idleTimer = 0;
    const s = state.session;
    if (state.screen !== 'game' || !s || s.status !== 'playing' || state.busy || modalEl) {
      if (state.screen === 'game') startIdleTalker();
      return;
    }
    say('idle');
    startIdleTalker();
  }

  function modeCard(mode) {
    const p = state.progress.modes[mode.modeId];
    const unlocked = isUnlocked(mode.modeId);
    const monster = D.MONSTERS[mode.monster];
    const starsTotal = p.stars.reduce((s, v) => s + (v || 0), 0);
    const dots = [];
    for (let i = 0; i < mode.boxesPerMode; i++) {
      const done = p.clears > 0 || i < p.box;
      dots.push('<i class="dot' + (done ? ' done' : '') + (i === 9 ? ' big' : '') + '"></i>');
    }
    return (
      '<button class="mode-card' + (unlocked ? '' : ' locked') + '" data-mode="' + mode.modeId + '" ' + (unlocked ? '' : 'disabled') + '>' +
      '<div class="mode-monster">' + D.monsterSVG(mode.monster, hasSkin(monster)) + '</div>' +
      '<div class="mode-info">' +
      '<div class="mode-name">' + esc(mode.name) + ' <span class="ages">' + mode.ages + '</span></div>' +
      '<div class="mode-blurb">' + esc(mode.blurb) + '</div>' +
      '<div class="mode-meta">' + mode.secretLength + ' 个图案 · ' + mode.maxAttempts + ' 次机会 · ' + (mode.allowRepeat ? '可能有重复' : '不重复') + '</div>' +
      (unlocked
        ? '<div class="mode-progress"><span class="dots">' + dots.join('') + '</span><span class="box-label">第 ' + (p.box + 1) + ' / ' + mode.boxesPerMode + ' 箱</span><span class="stars-total">★ ' + starsTotal + '</span></div>'
        : '<div class="mode-progress"><span class="lock">🔒 完成「' + esc(D.MODES[D.MODES.indexOf(mode) - 1].name) + '」后解锁</span></div>') +
      '</div></button>'
    );
  }

  function dailyCardHtml() {
    const today = todayKey();
    const done = !!Store.get('daily.' + today, null);
    const streak = dailyStreak(today);
    return (
      '<button class="extra-card daily' + (done ? ' done' : '') + '" id="btn-daily">' +
      '<div class="extra-icon">📅</div>' +
      '<div class="extra-info"><div class="extra-name">每日谜题 <span class="ages">' + today + '</span></div>' +
      '<div class="extra-sub">' + (done ? '✅ 今日已完成 · 连续 ' + streak + ' 天 ' + '🏅'.repeat(Math.min(streak, 7)) : '全世界的小侦探今天都在猜同一个密码！' + (streak ? ' · 已连续 ' + streak + ' 天' : '')) + '</div></div>' +
      '<div class="extra-go">' + (done ? '看看' : '开始') + '</div>' +
      '</button>'
    );
  }

  function renderHome() {
    const app = $('#app');
    app.innerHTML =
      '<div class="panel home">' +
      '<div class="home-top">' +
      '<button class="icon-btn" id="btn-museum" aria-label="图鉴">📚</button>' +
      '<button class="icon-btn" id="btn-rules" aria-label="规则">?</button>' +
      '<button class="icon-btn" id="btn-sound" aria-label="音效"></button>' +
      '</div>' +
      '<h1 class="logo">怪兽密码箱</h1>' +
      '<p class="tagline">看线索灯，猜出怪兽藏在箱子里的图案！</p>' +
      '<div class="home-monsters">' +
      D.MODES.map((m) => '<div class="hm">' + D.monsterSVG(m.monster, hasSkin(D.MONSTERS[m.monster])) + '</div>').join('') +
      '</div>' +
      '<div class="extra-list">' + dailyCardHtml() +
      '<button class="extra-card" id="btn-duo"><div class="extra-icon">👥</div>' +
      '<div class="extra-info"><div class="extra-name">双人同屏 <span class="ages">亲子合作</span></div>' +
      '<div class="extra-sub">两位小侦探轮流猜同一个密码，谁先猜中谁得玩具！</div></div>' +
      '<div class="extra-go">选模式</div></button></div>' +
      '<div class="mode-list">' + D.MODES.map(modeCard).join('') + '</div>' +
      '</div>';
    updateSoundButton();
    $('#btn-museum').addEventListener('click', () => {
      Sfx.tap();
      renderMuseum();
    });
    $('#btn-rules').addEventListener('click', () => {
      Sfx.tap();
      showRules();
    });
    $('#btn-sound').addEventListener('click', toggleSound);
    $('#btn-daily').addEventListener('click', () => {
      Sfx.tap();
      startDaily();
    });
    $('#btn-duo').addEventListener('click', () => {
      Sfx.tap();
      showDuoPicker();
    });
    D.MODES.forEach((m) => {
      const el = $('[data-mode="' + m.modeId + '"]', app);
      if (el && !el.disabled) {
        el.addEventListener('click', () => {
          Sfx.tap();
          startSession(m.modeId, state.progress.modes[m.modeId].box);
        });
      }
    });
  }

  function startDaily() {
    const today = todayKey();
    // 今日已完成也允许再玩（密码不变），但不会重复计数
    startSession(DAILY_MODE, 0, { daily: today });
  }

  function showDuoPicker() {
    const buttons = D.MODES.filter((m) => isUnlocked(m.modeId)).map((m) => ({
      label: m.name + '（' + m.secretLength + ' 个图案' + (m.allowRepeat ? '，可能重复' : '') + '）',
      kind: 'primary',
      onClick: () =>
        startSession(m.modeId, state.progress.modes[m.modeId].box, {
          players: ['🔴 玩家 1', '🔵 玩家 2'],
        }),
    }));
    buttons.push({ label: '取消', onClick: () => {} });
    showModal({
      title: '👥 双人同屏',
      dismissible: true,
      html: '<p>两位小侦探轮流填图案、拉拉杆，猜同一个密码。</p><p class="small">线索灯对两个人都公开；谁先全部绿灯，玩具就归谁！每位侦探各有自己的尝试次数。</p><p><b>选一个模式开始：</b></p>',
      buttons,
    });
  }

  function updateSoundButton() {
    const el = $('#btn-sound');
    if (el) {
      el.textContent = state.settings.muted ? '🔇' : '🔊';
      el.setAttribute('aria-label', state.settings.muted ? '打开音效' : '关闭音效');
    }
  }

  function toggleSound() {
    state.settings.muted = !state.settings.muted;
    Sfx.setMuted(state.settings.muted);
    saveSettings();
    if (!state.settings.muted) Sfx.tap();
    updateSoundButton();
  }

  function showRules() {
    const demoSecret = ['star', 'moon', 'heart'];
    const demoGuess = ['moon', 'star', 'bolt']; // 1 绿（第 2 位星星）、1 黄（月亮位置错）、1 灰（闪电不在）
    const demoSlot = (p) => '<div class="slot filled">' + D.patternSVG(p) + '</div>';
    showModal({
      title: '怎么玩？',
      className: 'rules-modal',
      dismissible: true,
      buttons: [{ label: '我明白了', kind: 'primary' }],
      html:
        '<div class="rule"><b>1. 填图案</b>点下面的图案键盘，填满一排插槽。</div>' +
        '<div class="rule"><b>2. 拉一拉杆</b>箱子会亮起线索灯：<div class="lights demo-static">' +
        '<span class="light green"></span><span class="light yellow"></span><span class="light gray"></span></div>' +
        '<ul><li><span class="light green"></span> 绿色圆灯：有 1 个图案<b>位置完全正确</b></li>' +
        '<li><span class="light yellow"></span> 黄色三角灯：有 1 个图案<b>对了但放错了位置</b></li>' +
        '<li><span class="light gray"></span> 灰色方灯：没找到</li></ul></div>' +
        // 动画示例：灯逐个亮起，强调“只告诉你有几个”
        '<div class="rule-demo">' +
        '<div class="demo-row"><span class="demo-label">箱子里的密码</span><div class="slots">' + demoSecret.map(demoSlot).join('') + '</div></div>' +
        '<div class="demo-row"><span class="demo-label">你猜的</span><div class="slots">' + demoGuess.map(demoSlot).join('') + '</div>' +
        '<div class="lights demo"><span class="light green"></span><span class="light yellow"></span><span class="light gray"></span></div></div>' +
        '<div class="demo-caption">星星在第 2 个位置 → <b class="c-green">1 盏绿灯</b>；月亮对了但位置错 → <b class="c-yellow">1 盏黄灯</b>；闪电不在箱子里 → <b class="c-gray">1 盏灰灯</b></div>' +
        '</div>' +
        '<div class="rule emphasize">灯只告诉你<b>有几个</b>，不告诉你在哪里哦！</div>' +
        '<div class="rule"><b>3. 做记号</b>右键（或长按）键盘上的图案可以循环打记号：❌ 已排除 → ✅ 肯定有。记号只是你的小笔记。</div>' +
        '<div class="rule"><b>4. 侦探道具</b>每箱各能用一次：放大镜告诉你一个位置的正确图案；排除笔划掉一个不在箱子里的图案。</div>' +
        '<div class="rule"><b>5. 开箱</b>全部绿灯就打开宝箱，里面有玩具！机会用完也没关系，可以同一个密码再试一次。</div>',
    });
  }

  /* ---------------- 屏幕：图鉴 ---------------- */
  function museumCard(toy) {
    const got = state.museum.filter((t) => t.toyId === toy.id);
    const first = got[0];
    const r = D.RARITY[toy.rarity];
    if (!first) {
      return (
        '<button class="mcard locked" aria-label="未获得">' +
        '<div class="mcard-inner"><div class="face front"><div class="toy-icon">?</div><div class="toy-name">？？？</div><div class="rarity" style="color:' + r.color + '">' + r.name + '</div></div>' +
        '<div class="face back"><div class="toy-desc">还没有找到这个玩具，再开几个箱子吧！</div></div></div></button>'
      );
    }
    return (
      '<button class="mcard" data-flip>' +
      '<div class="mcard-inner">' +
      '<div class="face front"><div class="toy-icon">' + toy.icon + '</div><div class="toy-name">' + esc(toy.name) + '</div><div class="rarity" style="color:' + r.color + '">' + r.name + '</div>' +
      (got.length > 1 ? '<div class="count">×' + got.length + '</div>' : '') + '</div>' +
      '<div class="face back"><div class="toy-desc">' + esc(toy.desc) + '</div><div class="toy-date">获得于 ' + fmtDate(first.at) + '</div></div>' +
      '</div></button>'
    );
  }

  function renderMuseum() {
    state.screen = 'museum';
    closeModal();
    stopIdleTalker();
    dispose3D();
    const app = $('#app');
    const owned = uniqueOwned().length;
    const dailyStreakNow = dailyStreak(todayKey());
    const achHtml =
      (dailyStreakNow > 0
        ? '<div class="badge daily" title="连续完成每日谜题"><div class="badge-icon">🏅</div><div class="badge-name">每日谜题 ' + dailyStreakNow + ' 天</div></div>'
        : '') +
      D.ACHIEVEMENTS.map((a) => {
      const got = !!state.achievements[a.id];
      return (
        '<div class="badge' + (got ? '' : ' locked') + '" title="' + esc(got ? a.desc : a.name + '：' + a.desc) + '">' +
        '<div class="badge-icon">' + (got ? a.icon : '🔒') + '</div><div class="badge-name">' + esc(a.name) + '</div></div>'
      );
    }).join('');
    const setsHtml = Object.keys(D.SETS)
      .map((id) => {
        const set = D.SETS[id];
        const monster = D.MONSTERS[set.monster];
        const complete = setComplete(id);
        const toys = D.TOYS.filter((t) => t.set === id).map(museumCard).join('');
        return (
          '<section class="set' + (complete ? ' complete' : '') + '">' +
          '<header><div class="set-monster">' + D.monsterSVG(set.monster, complete) + '</div>' +
          '<div><h3>' + esc(set.name) + '</h3><div class="set-sub">' + esc(monster.name) + ' 的收藏 · 集齐解锁「' + esc(monster.skin.name) + '」' + (complete ? ' ✅ 已解锁' : '') + '</div></div></header>' +
          '<div class="mgrid">' + toys + '</div></section>'
        );
      })
      .join('');
    app.innerHTML =
      '<div class="panel museum">' +
      '<div class="topbar"><button class="icon-btn" id="btn-back" aria-label="返回">←</button>' +
      '<h2>宝藏图鉴</h2><span class="museum-count">' + owned + ' / ' + D.TOYS.length + '</span></div>' +
      '<div class="badges">' + achHtml + '</div>' +
      setsHtml +
      '</div>';
    $('#btn-back').addEventListener('click', () => {
      Sfx.tap();
      goHome();
    });
    app.querySelectorAll('[data-flip]').forEach((el) =>
      el.addEventListener('click', () => {
        Sfx.tap();
        el.classList.toggle('flipped');
      })
    );
  }

  /* ---------------- 屏幕：游戏 ---------------- */
  function hudTitleHtml(s, mode) {
    if (isDaily(s)) {
      return '<div class="hud-title">📅 每日谜题<span class="hud-box">' + esc(s.daily) + '</span></div>';
    }
    return (
      '<div class="hud-title">' + esc(mode.name) +
      (isTwoPlayer(s) ? '<span class="hud-box">👥 双人</span>' : '') +
      '<span class="hud-box">第 ' + (s.boxIndex + 1) + ' / ' + mode.boxesPerMode + ' 箱' + (s.boxIndex === 9 ? ' 🎁 大宝箱' : '') + '</span></div>' +
      (isTwoPlayer(s) ? '<div class="turn-badge" id="turn-badge"></div>' : '')
    );
  }

  function renderGame() {
    const s = state.session;
    const mode = currentMode();
    const monster = currentMonster();
    const app = $('#app');
    dispose3D();
    app.innerHTML =
      '<div class="panel game">' +
      '<div class="topbar">' +
      '<button class="icon-btn" id="btn-back" aria-label="回到主页">←</button>' +
      '<div class="hud">' + hudTitleHtml(s, mode) +
      '<div class="dots" id="hud-dots"></div></div>' +
      '<button class="icon-btn" id="btn-rules" aria-label="规则">?</button>' +
      '<button class="icon-btn" id="btn-3d" aria-label="切换 3D">3D</button>' +
      '<button class="icon-btn" id="btn-sound" aria-label="音效"></button>' +
      '</div>' +
      '<div class="stage">' +
      '<div class="stage3d" id="stage3d"></div>' +
      '<div class="secret-reveal" id="secret-reveal" aria-live="polite"></div>' +
      '<div class="monster-wrap mood-idle' + (hasSkin(monster) ? ' has-skin' : '') + '" id="monster-wrap">' + D.monsterSVG(mode.monster, hasSkin(monster)) + '</div>' +
      '<div class="chest idle" id="chest"><div class="inside"></div><div class="glow"></div><div class="lid"><div class="lid-face"><i class="band"></i><i class="lock top"></i></div></div><div class="body"><i class="band"></i><i class="lock bottom"></i><div class="eyes"><i></i><i></i></div></div></div>' +
      '<div class="speech" id="speech"></div>' +
      '<div class="known" id="known" aria-label="放大镜揭晓的位置"></div>' +
      '</div>' +
      '<div class="history" id="history"></div>' +
      '<div class="controls">' +
      '<div class="current-row" id="current-row"></div>' +
      '<div class="tools">' +
      '<button class="tool" id="tool-mark" aria-pressed="false"><span class="tool-icon">✏️</span><span>标记模式</span></button>' +
      '<button class="tool" id="tool-magnifier"><span class="tool-icon">🔍</span><span>放大镜</span><span class="count" id="cnt-magnifier"></span></button>' +
      '<button class="tool" id="tool-pen"><span class="tool-icon">🖍️</span><span>排除笔</span><span class="count" id="cnt-pen"></span></button>' +
      '</div>' +
      '<div class="keyboard" id="keyboard"></div>' +
      '<button class="submit" id="btn-submit"><span class="lever"><i></i></span><span>试一试！</span></button>' +
      '</div>' +
      '</div>';

    updateSoundButton();
    update3DButton();
    $('#btn-back').addEventListener('click', () => {
      Sfx.tap();
      goHome();
    });
    $('#btn-rules').addEventListener('click', () => {
      Sfx.tap();
      showRules();
    });
    $('#btn-3d').addEventListener('click', toggle3D);
    $('#btn-sound').addEventListener('click', toggleSound);
    $('#btn-submit').addEventListener('click', submitGuess);
    $('#tool-mark').addEventListener('click', () => {
      Sfx.tap();
      state.markMode = !state.markMode;
      updateTools();
      updateKeyboard();
    });
    $('#tool-magnifier').addEventListener('click', useMagnifier);
    $('#tool-pen').addEventListener('click', useExcludePen);
    $('#known').addEventListener('click', () => {
      const pos = parseInt($('#known').getAttribute('data-last'), 10);
      if (!isNaN(pos)) flashKnown(pos);
    });

    buildKeyboard(mode);
    renderHistory();
    updateHud();
    updateStage(true);
    updateSlots();
    updateTools();
    updateKeyboard();
    updateSubmit();
    say('idle');
    startIdleTalker();
    tryMount3D();

    if (s.status === 'lost') {
      showReveal(true);
      after(300, showLoseModal);
    }
  }

  function updateHud() {
    const s = state.session;
    const mode = currentMode();
    const p = state.progress.modes[mode.modeId];
    const el = $('#hud-dots');
    const turn = $('#turn-badge');
    if (turn) {
      const idx = currentPlayerIndex(s);
      turn.className = 'turn-badge p' + idx + (s.status === 'playing' ? '' : ' done');
      turn.textContent = s.status === 'playing' ? '轮到：' + s.players[idx] + '（还剩 ' + (mode.maxAttempts - s.attemptsUsed[idx]) + ' 次）' : '本箱结束';
    }
    if (!el) return;
    if (isDaily(s)) {
      el.innerHTML = '<span class="daily-note">侦探难度 · 不消耗道具 · 连续完成累积侦探徽章</span>';
      return;
    }
    let html = '';
    for (let i = 0; i < mode.boxesPerMode; i++) {
      const done = p.clears > 0 || i < p.box;
      html += '<i class="dot' + (done ? ' done' : '') + (i === 9 ? ' big' : '') + '"></i>';
    }
    el.innerHTML = html;
  }

  function updateStage(structural) {
    const s = state.session;
    const mode = currentMode();
    const chest = $('#chest');
    const known = $('#known');
    if (!chest || !known) return;
    const st = s.status;
    chest.className = 'chest ' + (st === 'lost' ? 'half' : 'idle');
    let html = '';
    for (let i = 0; i < mode.secretLength; i++) {
      html += '<div class="known-slot' + (s.revealed[i] ? ' on' : '') + '">' + (s.revealed[i] ? D.patternSVG(s.secret[i]) + '<i class="known-badge">🔍</i>' : '<span class="known-q">' + (i + 1) + '</span>') + '</div>';
    }
    known.innerHTML = html;
    known.classList.toggle('has', s.revealed.some(Boolean));
    known.setAttribute('aria-label', '放大镜揭晓的位置：' + s.revealed.map((v, i) => (v ? (i + 1) + '号位是' + D.PATTERNS[s.secret[i]].name : '')).filter(Boolean).join('，'));
    if (!structural) return;
  }

  function renderHistory() {
    const s = state.session;
    const mode = currentMode();
    const list = $('#history');
    if (!list) return;
    let html = '';
    s.history.forEach((entry, idx) => {
      const c = E.clueCounts(entry.exact, entry.partial, mode.secretLength);
      const lights = [];
      for (let i = 0; i < c.green; i++) lights.push('<span class="light green on"></span>');
      for (let i = 0; i < c.yellow; i++) lights.push('<span class="light yellow on"></span>');
      for (let i = 0; i < c.gray; i++) lights.push('<span class="light gray on"></span>');
      html +=
        '<div class="row' + (idx === s.history.length - 1 ? ' latest' : '') + '" data-row="' + idx + '">' +
        '<div class="slots">' + (entry.player != null ? '<span class="player-tag p' + entry.player + '">' + esc(s.players[entry.player]) + '</span>' : '') + entry.guess.map((p) => '<div class="slot filled">' + D.patternSVG(p) + '</div>').join('') + '</div>' +
        '<div class="lights">' + lights.join('') + '</div>' +
        (entry.suggest === 'pending'
          ? '<div class="note suggest"><span>' + esc(monsterGrayLine()) + '</span><button class="chip" data-accept="' + idx + '">好，排除它们</button><button class="chip ghost" data-dismiss="' + idx + '">不用</button></div>'
          : '') +
        '</div>';
    });
    list.innerHTML = html || '<div class="history-empty">你的每一次猜测都会记在这里</div>';
    list.querySelectorAll('[data-accept]').forEach((b) =>
      b.addEventListener('click', () => {
        Sfx.mark();
        acceptSuggestion(parseInt(b.getAttribute('data-accept'), 10));
      })
    );
    list.querySelectorAll('[data-dismiss]').forEach((b) =>
      b.addEventListener('click', () => {
        Sfx.tap();
        const e = s.history[parseInt(b.getAttribute('data-dismiss'), 10)];
        if (e) e.suggest = 'dismissed';
        saveSession();
        renderHistory();
      })
    );
    const latest = $('.row.latest', list);
    if (latest) latest.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function monsterGrayLine() {
    const m = currentMonster();
    const lines = (m && m.lines.gray) || [''];
    return lines[0];
  }

  function acceptSuggestion(idx) {
    const s = state.session;
    const entry = s.history[idx];
    if (!entry) return;
    Array.from(new Set(entry.guess)).forEach((p) => {
      if (s.marks[p] !== 'excluded') {
        s.marks[p] = 'excluded';
        s.marksMade++;
      }
    });
    entry.suggest = 'done';
    s.marksDirty = true;
    saveSession();
    renderHistory();
    updateKeyboard();
    mood('happy');
  }

  function updateSlots() {
    const s = state.session;
    const mode = currentMode();
    const row = $('#current-row');
    if (!row) return;
    const full = s.draft.every(Boolean);
    row.classList.toggle('full', full);
    row.innerHTML = s.draft
      .map((p, i) => '<div class="slot' + (p ? ' filled' : '') + '" data-slot="' + i + '">' + (p ? D.patternSVG(p) : '<span class="slot-num">' + (i + 1) + '</span>') + '</div>')
      .join('');
    row.querySelectorAll('[data-slot]').forEach((el) =>
      el.addEventListener('click', () => {
        if (state.busy || s.status !== 'playing') return;
        const i = parseInt(el.getAttribute('data-slot'), 10);
        if (s.draft[i]) {
          s.draft[i] = null;
          Sfx.remove();
          saveSession();
          updateSlots();
          updateSubmit();
        }
      })
    );
    updateSubmit();
  }

  function buildKeyboard(mode) {
    const kb = $('#keyboard');
    if (!kb) return;
    kb.innerHTML = '';
    mode.patternSet.forEach((id) => {
      const p = D.PATTERNS[id];
      const key = h(
        '<button class="key" data-pattern="' + id + '" aria-label="' + esc(p.name) + '">' +
        D.patternSVG(id) + '<span class="mark"></span><span class="key-bounce"></span></button>'
      );
      bindKey(key, id);
      kb.appendChild(key);
    });
  }

  function bindKey(key, id) {
    let timer = 0;
    let longPressed = false;
    let lastLong = 0;
    const s = () => state.session;

    key.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      longPressed = false;
      timer = after(300, () => {
        longPressed = true;
        lastLong = Date.now();
        if (navigator.vibrate) navigator.vibrate(10);
        cycleMark(id);
      });
    });
    const cancel = () => clearTimeout(timer);
    key.addEventListener('pointerup', cancel);
    key.addEventListener('pointercancel', cancel);
    key.addEventListener('pointerleave', cancel);

    key.addEventListener('click', (e) => {
      if (longPressed) {
        longPressed = false;
        return;
      }
      if (state.markMode) {
        cycleMark(id);
        return;
      }
      placePattern(id);
    });

    key.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (Date.now() - lastLong < 600) return; // 触屏长按已触发
      cycleMark(id);
    });
  }

  function placePattern(id) {
    const s = state.session;
    const mode = currentMode();
    if (!s || state.busy || s.status !== 'playing') return;
    const i = s.draft.indexOf(null);
    if (i === -1) {
      bumpKey(id);
      return;
    }
    s.draft[i] = id;
    Sfx.place();
    saveSession();
    bumpKey(id);
    updateSlots();
    updateSubmit();
  }

  function bumpKey(id) {
    const key = $('.key[data-pattern="' + id + '"]');
    if (!key) return;
    key.classList.remove('bump');
    void key.offsetWidth;
    key.classList.add('bump');
  }

  function cycleMark(id) {
    const s = state.session;
    if (!s || state.busy || s.status !== 'playing') return;
    const cur = s.marks[id] || 'none';
    const next = MARK_CYCLE[(MARK_CYCLE.indexOf(cur) + 1) % MARK_CYCLE.length];
    if (next === 'none') delete s.marks[id];
    else {
      s.marks[id] = next;
      s.marksMade++;
    }
    s.marksDirty = true;
    Sfx.mark();
    saveSession();
    updateKeyboard();
    bumpKey(id);
  }

  function updateKeyboard() {
    const s = state.session;
    const kb = $('#keyboard');
    if (!kb || !s) return;
    kb.classList.toggle('mark-mode', state.markMode);
    kb.querySelectorAll('.key').forEach((key) => {
      const id = key.getAttribute('data-pattern');
      const m = s.marks[id] || 'none';
      key.classList.toggle('excluded', m === 'excluded');
      key.classList.toggle('sure', m === 'sure');
      key.querySelector('.mark').textContent = MARK_ICON[m] || '';
      key.setAttribute('aria-label', D.PATTERNS[id].name + (m === 'excluded' ? '（已排除）' : m === 'sure' ? '（肯定有）' : ''));
    });
  }

  function updateTools() {
    const s = state.session;
    if (!s) return;
    const markBtn = $('#tool-mark');
    if (markBtn) {
      markBtn.classList.toggle('active', state.markMode);
      markBtn.setAttribute('aria-pressed', state.markMode ? 'true' : 'false');
      markBtn.querySelector('span:last-child').textContent = state.markMode ? '标记中' : '标记模式';
    }
    const mag = $('#tool-magnifier');
    const pen = $('#tool-pen');
    if (!mag || !pen) return;
    $('#cnt-magnifier').textContent = s.propsLeft.magnifier > 0 ? '×' + s.propsLeft.magnifier : '用完';
    $('#cnt-pen').textContent = s.propsLeft.excludePen > 0 ? '×' + s.propsLeft.excludePen : '用完';
    const playing = s.status === 'playing' && !state.busy;
    mag.disabled = !playing || s.propsLeft.magnifier <= 0 || s.history.length < 1;
    pen.disabled = !playing || s.propsLeft.excludePen <= 0;
    mag.title = s.history.length < 1 ? '先提交一次猜测才能用放大镜' : '';
  }

  function updateSubmit() {
    const s = state.session;
    const btn = $('#btn-submit');
    if (!btn || !s) return;
    const ready = s.status === 'playing' && !state.busy && s.draft.every(Boolean);
    btn.classList.toggle('ready', ready);
    btn.classList.toggle('disabled', !ready);
    btn.setAttribute('aria-disabled', ready ? 'false' : 'true');
  }

  /* ---------------- 提交与线索灯 ---------------- */
  function shakeSubmit() {
    const btn = $('#btn-submit');
    if (!btn) return;
    btn.classList.remove('shake');
    void btn.offsetWidth;
    btn.classList.add('shake');
    Sfx.wrong();
    say('wrong');
  }

  function submitGuess() {
    const s = state.session;
    const mode = currentMode();
    if (!s || state.busy || s.status !== 'playing') return;
    if (s.draft.some((x) => !x)) {
      shakeSubmit();
      return;
    }
    const guess = s.draft.slice();
    const res = E.evaluateGuess(s.secret, guess);
    const entry = { guess, exact: res.exact, partial: res.partial };
    if (isTwoPlayer(s)) entry.player = s.turn;
    if (res.exact === 0 && res.partial === 0) entry.suggest = 'pending';

    // 卡关检测：这一猜没有任何新信息（与之前某次线索完全相同，或干脆是同样的猜测），且期间没有做过任何标记
    const repeated = s.history.some(
      (hh) =>
        (hh.exact === res.exact && hh.partial === res.partial) ||
        hh.guess.every((p, i) => p === guess[i])
    );
    if (repeated && !s.marksDirty) s.stuck++;
    else s.stuck = 0;
    s.marksDirty = false;

    s.history.push(entry);
    s.draft = new Array(mode.secretLength).fill(null);
    if (isTwoPlayer(s)) {
      s.attemptsUsed[s.turn]++;
      advanceTurn(s, mode);
    }
    state.busy = true;
    saveSession();
    renderHistory();
    updateSlots();
    updateTools();
    updateSubmit();
    updateHud();

    const row = $('.row[data-row="' + (s.history.length - 1) + '"]');
    const lights = row ? Array.from(row.querySelectorAll('.light')) : [];
    lights.forEach((l) => l.classList.remove('on'));

    const btn = $('#btn-submit');
    if (btn) btn.classList.add('pulling');
    Sfx.lever();

    const c = E.clueCounts(res.exact, res.partial, mode.secretLength);
    const order = [];
    for (let i = 0; i < c.green; i++) order.push('green');
    for (let i = 0; i < c.yellow; i++) order.push('yellow');
    for (let i = 0; i < c.gray; i++) order.push('gray');

    if (reduceMotion) {
      lights.forEach((l) => l.classList.add('on'));
      after(LEVER_MS, () => resolveSubmit(entry));
      return;
    }
    order.forEach((kind, i) => {
      after(LEVER_MS + LIGHT_MS * i, () => {
        const l = lights[i];
        if (l) {
          l.classList.add('on');
          Sfx[kind]();
        }
      });
    });
    after(LEVER_MS + LIGHT_MS * order.length + 220, () => resolveSubmit(entry));
  }

  function resolveSubmit(entry) {
    const s = state.session;
    const mode = currentMode();
    if (!s) return;
    const btn = $('#btn-submit');
    if (btn) btn.classList.remove('pulling');
    state.busy = false;
    announce(
      '线索：' + entry.exact + ' 个绿灯，' + entry.partial + ' 个黄灯，' + (mode.secretLength - entry.exact - entry.partial) + ' 个灰灯'
    );

    if (entry.exact === mode.secretLength) {
      onWin(entry);
      return;
    }

    if (entry.exact === 0 && entry.partial === 0) {
      say('gray');
    } else if (s.stuck >= 2 && !s.hintShown) {
      s.hintShown = true;
      say('hint');
      saveSession();
    } else {
      say('wrong');
    }

    // 宝箱晃动 + 眯眼
    const chest = $('#chest');
    if (chest && !reduceMotion) {
      chest.classList.add('wrong');
      after(700, () => chest.classList.remove('wrong'));
    }
    Sfx.wrong();
    mood('sad');
    scene3dCall('shake');

    if (exhausted(s, mode)) {
      onLose();
      return;
    }
    updateTools();
    updateSubmit();
    updateHud();
    saveSession();
  }

  /* ---------------- 每日谜题：连续天数 ---------------- */
  function dailyStreak(dateStr) {
    const parts = dateStr.split('-').map(Number);
    const cur = new Date(parts[0], parts[1] - 1, parts[2]);
    let n = 0;
    while (Store.get('daily.' + E.dateKey(cur), null)) {
      n++;
      cur.setDate(cur.getDate() - 1);
      if (n > 3650) break;
    }
    return n;
  }

  function celebrateWin() {
    const chest = $('#chest');
    if (chest) chest.className = 'chest open';
    scene3dCall('open');
    Sfx.win();
    confetti(20);
    mood('happy', 3000);
    say('win');
    updateSubmit();
    updateTools();
  }

  /* ---------------- 胜利 ---------------- */
  function onWin(entry) {
    const s = state.session;
    const mode = currentMode();
    state.lastWinMode = mode.modeId; // 弹窗按钮需要（session 随后清空）

    // ---- 每日谜题：只记录完成与连续天数，不发玩具、不计进度 ----
    if (isDaily(s)) {
      Store.set('daily.' + s.daily, { done: true, at: Date.now() });
      const streak = dailyStreak(s.daily);
      Store.remove('session');
      state.session = null;
      celebrateWin();
      after(reduceMotion ? 300 : 1500, () =>
        showModal({
          className: 'win-modal daily-modal',
          dismissible: false,
          title: '📅 今日谜题完成！',
          html:
            '<div class="daily-streak">' + '🏅'.repeat(Math.min(streak, 7)) + '</div>' +
            '<p>已经连续完成 <b>' + streak + '</b> 天每日谜题！</p>' +
            '<p class="small">明天再来挑战新的谜题吧～</p>',
          buttons: [{ label: '回到主页', kind: 'primary', onClick: () => goHome() }],
        })
      );
      return;
    }

    const p = state.progress.modes[mode.modeId];
    const twoPlayer = isTwoPlayer(s);
    const winnerIdx = twoPlayer ? entry.player : null;
    const winnerName = twoPlayer ? s.players[winnerIdx] : null;
    const attemptsUsed = twoPlayer ? s.attemptsUsed[winnerIdx] : s.history.length;
    const stars = E.starsFor(attemptsUsed, mode.maxAttempts);
    const isBigBox = s.boxIndex === mode.boxesPerMode - 1;
    state.lastWinMode = mode.modeId; // 弹窗按钮需要（session 随后清空）

    s.status = 'won';
    p.stars[s.boxIndex] = Math.max(p.stars[s.boxIndex] || 0, stars);
    let minRarity = null;
    if (isBigBox) {
      minRarity = 'rare';
      p.clears++;
      p.box = 0;
      if (p.clears % 3 === 0) minRarity = 'epic'; // 连续通关 3 次必出史诗
    } else {
      p.box = s.boxIndex + 1;
    }
    state.progress.streak++;

    const toy = E.rollToy(D.TOYS, minRarity, ownedToyIds());
    if (toy) state.museum.push({ toyId: toy.id, at: Date.now(), modeId: mode.modeId, box: s.boxIndex });

    const newAch = [];
    const ach = (id) => {
      if (!state.achievements[id]) {
        state.achievements[id] = Date.now();
        newAch.push(D.ACHIEVEMENTS.find((a) => a.id === id));
      }
    };
    ach('first');
    if (attemptsUsed === 1) ach('one-look');
    if (!s.propsUsed) ach('pure');
    if (s.marksMade >= 3) ach('marker');
    if (state.progress.streak >= 3) ach('streak3');
    if (uniqueOwned().length >= 12) ach('collector');
    if (mode.modeId === 'master' && isBigBox) ach('master');

    saveProgress();
    Store.set('museum', state.museum);
    Store.set('achievements', state.achievements);
    Store.remove('session');
    state.session = null;

    celebrateWin();

    after(reduceMotion ? 300 : 1500, () => showWinModal(toy, stars, newAch, isBigBox, p, winnerName));
  }

  function showWinModal(toy, stars, newAch, isBigBox, p, winnerName) {
    const mode = currentMode() || D.getMode(state.lastWinMode);
    const r = toy ? D.RARITY[toy.rarity] : null;
    const starHtml = [1, 2, 3].map((i) => '<span class="star' + (i <= stars ? '' : ' off') + '">★</span>').join('');
    const modeIdx = D.MODES.findIndex((m) => m.modeId === state.lastWinMode);
    const nextMode = modeIdx >= 0 ? D.MODES[modeIdx + 1] : null;
    const buttons = [];
    if (isBigBox && nextMode) {
      buttons.push({
        label: '去「' + nextMode.name + '」→',
        kind: 'primary',
        onClick: () => startSession(nextMode.modeId, state.progress.modes[nextMode.modeId].box),
      });
    }
    if (isBigBox && !nextMode) {
      buttons.push({ label: '再挑战一轮', kind: 'primary', onClick: () => startSession(state.lastWinMode, 0) });
    }
    if (!isBigBox) {
      buttons.push({ label: '打开下一箱', kind: 'primary', onClick: () => startSession(state.lastWinMode, state.progress.modes[state.lastWinMode].box) });
    }
    buttons.push({ label: '看看图鉴', onClick: () => renderMuseum() });
    buttons.push({ label: '回到主页', onClick: () => goHome() });
    showModal({
      className: 'win-modal',
      dismissible: false,
      title: winnerName ? '🎉 ' + winnerName + ' 猜中啦！' : isBigBox ? '🎁 大宝箱打开啦！' : '宝箱打开啦！',
      html:
        '<div class="stars">' + starHtml + '</div>' +
        (toy
          ? '<div class="toy-card" style="--rarity:' + r.color + '"><div class="toy-icon">' + toy.icon + '</div><div class="toy-name">' + esc(toy.name) + '</div><div class="rarity" style="color:' + r.color + '">' + r.name + '玩具</div></div>'
          : '') +
        (newAch.length ? '<div class="new-ach">' + newAch.map((a) => '<span>🏅 ' + esc(a.name) + '</span>').join(' ') + '</div>' : '') +
        (isBigBox ? '<p>你通关了「' + esc(mode ? mode.name : '') + '」的全部 10 个箱子！</p>' : ''),
      buttons,
    });
  }

  /* ---------------- 失败与重试 ---------------- */
  function showReveal(animate) {
    const s = state.session;
    const el = $('#secret-reveal');
    if (!s || !el) return;
    el.innerHTML =
      '<div class="reveal-label">答案是：</div>' +
      '<div class="reveal-slots">' + s.secret.map((p) => '<div class="slot filled">' + D.patternSVG(p) + '</div>').join('') + '</div>';
    el.classList.add('show');
    if (animate && !reduceMotion) el.classList.add('animate');
  }

  function onLose() {
    const s = state.session;
    s.status = 'lost';
    saveSession();
    const chest = $('#chest');
    if (chest) chest.className = 'chest half';
    scene3dCall('half');
    mood('silly', 2600);
    Sfx.lose();
    say('lose');
    updateSubmit();
    updateTools();
    showReveal(true);
    after(REVEAL_MS, showLoseModal);
  }

  function showLoseModal() {
    const s = state.session;
    if (!s || s.status !== 'lost' || modalEl || state.screen !== 'game') return;
    const mode = currentMode();
    const monster = currentMonster();
    showReveal(false);
    const retriesLeft = MAX_RETRIES - s.retriesUsed;
    const buttons = [];
    if (retriesLeft > 0) {
      buttons.push({ label: '同样的密码再试一次（还剩 ' + retriesLeft + ' 次）', kind: 'primary', onClick: retrySame });
    }
    buttons.push({
      label: isDaily(s) ? '明天再来挑战' : '换一个新箱子',
      kind: retriesLeft > 0 ? 'ghost' : 'primary',
      onClick: () => newBox(s.modeId),
    });
    const line = monster.lines.lose[rand(monster.lines.lose.length)];
    showModal({
      className: 'lose-modal',
      dismissible: false,
      title: monster.name + '说',
      html:
        (isTwoPlayer(s) ? '<div class="monster-line">两位侦探的机会都用完啦，一起看看答案吧！</div>' : '') +
        '<div class="monster-line">“' + esc(line) + '”</div>' +
        '<div class="reveal-label">这个箱子的密码是：</div>' +
        '<div class="reveal-slots">' + s.secret.map((p) => '<div class="slot filled">' + D.patternSVG(p) + '</div>').join('') + '</div>' +
        (retriesLeft > 0 ? '<p class="small">再试一次会保留你的记号 ❌✅，记得用上刚才学到的线索哦。</p>' : ''),
      buttons,
    });
  }

  function retrySame() {
    const s = state.session;
    const mode = currentMode();
    if (!s || s.retriesUsed >= MAX_RETRIES) return;
    s.retriesUsed++;
    s.history = [];
    s.draft = new Array(mode.secretLength).fill(null);
    s.stuck = 0;
    s.hintShown = false;
    s.marksDirty = false;
    s.status = 'playing';
    if (isTwoPlayer(s)) {
      s.attemptsUsed = [0, 0];
      s.turn = 0;
    }
    saveSession();
    state.busy = false;
    renderGame();
    mood('happy');
    say('lose', '我们再来一次！这次一定行！');
  }

  function newBox(modeId) {
    state.progress.streak = 0;
    saveProgress();
    if (isDaily(state.session)) {
      // 每日谜题的密码固定，换箱子 = 回主页
      state.session = null;
      Store.remove('session');
      goHome();
      return;
    }
    startSession(modeId, state.progress.modes[modeId].box);
  }

  /* ---------------- 侦探道具 ---------------- */
  function flashKnown(pos) {
    const el = $('#known .known-slot:nth-child(' + (pos + 1) + ')');
    if (!el) return;
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  }

  function useMagnifier() {
    const s = state.session;
    const mode = currentMode();
    if (!s || state.busy || s.status !== 'playing' || s.propsLeft.magnifier <= 0 || s.history.length < 1) return;
    const pos = E.pickRevealPosition(s.secret, s.revealed, s.marks);
    if (pos === -1) {
      say('prop', '所有位置都已经被放大镜看清楚啦！');
      return;
    }
    s.revealed[pos] = true;
    s.propsLeft.magnifier--;
    s.propsUsed = true;
    saveSession();
    Sfx.prop();
    updateStage();
    $('#known').setAttribute('data-last', String(pos));
    updateTools();
    flashKnown(pos);
    mood('think');
    say('prop');
    after(400, () => say('prop', D.PATTERNS[s.secret[pos]].name + ' 就在第 ' + (pos + 1) + ' 个位置！'));
  }

  function useExcludePen() {
    const s = state.session;
    const mode = currentMode();
    if (!s || state.busy || s.status !== 'playing' || s.propsLeft.excludePen <= 0) return;
    const ex = E.pickExcludedPattern(s.secret, mode.patternSet, s.marks);
    s.propsLeft.excludePen--;
    s.propsUsed = true;
    s.marksDirty = true;
    Sfx.prop();
    if (ex) {
      s.marks[ex] = 'excluded';
      s.marksMade++;
      saveSession();
      updateKeyboard();
      bumpKey(ex);
      mood('think');
      say('prop');
      after(400, () => say('prop', '排除笔发现：' + D.PATTERNS[ex].name + ' 肯定不在箱子里！'));
    } else {
      const sure = E.pickSurePattern(s.secret, s.marks);
      if (sure && s.marks[sure] !== 'sure') {
        s.marks[sure] = 'sure';
        s.marksMade++;
      }
      saveSession();
      updateKeyboard();
      if (sure) bumpKey(sure);
      mood('think');
      say('prop');
      after(400, () => say('prop', '哇，所有图案都在箱子里！' + D.PATTERNS[sure].name + ' 肯定有！'));
    }
    updateTools();
  }

  /* ---------------- 键盘操作（PC） ---------------- */
  function modalIsDismissible() {
    const m = modalEl && modalEl.querySelector('.modal');
    return !!(m && m.classList.contains('dismissible'));
  }
  function bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl && modalIsDismissible()) {
        closeModal();
        return;
      }
      if (state.screen !== 'game' || modalEl) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const s = state.session;
      const mode = currentMode();
      if (!s || !mode) return;
      if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < mode.patternSet.length) {
          e.preventDefault();
          if (state.markMode) cycleMark(mode.patternSet[idx]);
          else placePattern(mode.patternSet[idx]);
        }
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        for (let i = s.draft.length - 1; i >= 0; i--) {
          if (s.draft[i]) {
            s.draft[i] = null;
            Sfx.remove();
            saveSession();
            updateSlots();
            break;
          }
        }
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        submitGuess();
      }
    });
  }

  /* ---------------- 轻量视差（PC 指针） ---------------- */
  function bindParallax() {
    if (reduceMotion || !window.matchMedia('(pointer:fine)').matches) return;
    const panel = $('#app');
    panel.addEventListener('mousemove', (e) => {
      const r = panel.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const target = $('.panel', panel);
      if (!target) return;
      target.style.transform = 'rotateX(' + (-y * 3).toFixed(2) + 'deg) rotateY(' + (x * 3).toFixed(2) + 'deg)';
    });
    panel.addEventListener('mouseleave', () => {
      const target = $('.panel', panel);
      if (target) target.style.transform = '';
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    loadAll();
    const restored = Store.get('session', null);
    if (validSession(restored)) {
      state.session = restored;
      // 迁移旧字段
      if (typeof state.session.marksMade !== 'number') state.session.marksMade = Object.keys(state.session.marks).length;
      state.screen = 'game';
      renderGame();
    } else {
      Store.remove('session');
      renderHome();
    }
    bindParallax();
    bindKeyboard();
    // 首次交互解锁音频
    const unlock = () => {
      Sfx.unlock();
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('pagehide', saveSession);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveSession();
      scene3dCall('pause', document.visibilityState === 'hidden');
    });
  }

/* 调试/测试钩子：只读访问内部状态 */
MCV.app = {
  getState: function () { return state; },
  startSession: startSession,
  renderMuseum: renderMuseum,
  goHome: goHome,
  showRules: showRules,
};

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
