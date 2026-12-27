/*
 * 怪兽密码箱 —— 核心判定引擎（纯逻辑，不依赖 DOM）
 * 可在浏览器（window.MCV.engine）与 Node（module.exports）中运行。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.MCV = root.MCV || {};
    root.MCV.engine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * 两遍扫描法：保证含重复图案时 partial 不会重复计数。
   * @param {string[]} secret 隐藏密码，如 ['star','moon','star']
   * @param {string[]} guess  玩家猜测，如 ['star','star','heart']
   * @returns {{exact:number, partial:number}}
   */
  function evaluateGuess(secret, guess) {
    if (!Array.isArray(secret) || !Array.isArray(guess)) {
      throw new TypeError('evaluateGuess: secret 与 guess 必须是数组');
    }
    if (secret.length !== guess.length) {
      throw new TypeError('evaluateGuess: secret 与 guess 长度不一致');
    }
    let exact = 0;
    let partial = 0;
    const secretRest = [];
    const guessRest = [];

    // 第一遍：位置与图案都相同的直接计为 exact，其余进入待匹配池
    for (let i = 0; i < secret.length; i++) {
      if (guess[i] === secret[i]) {
        exact++;
      } else {
        secretRest.push(secret[i]);
        guessRest.push(guess[i]);
      }
    }

    // 第二遍：剩余的猜测图案在密码剩余池里找，找到一个就消耗掉
    for (const item of guessRest) {
      const idx = secretRest.indexOf(item);
      if (idx !== -1) {
        partial++;
        secretRest.splice(idx, 1); // 消耗匹配项，防止重复计数
      }
    }

    return { exact, partial };
  }

  /** 线索灯数量：绿 = exact，黄 = partial，灰 = 其余 */
  function clueCounts(exact, partial, length) {
    return {
      green: exact,
      yellow: partial,
      gray: Math.max(0, length - exact - partial),
    };
  }

  /** Fisher-Yates 洗牌，可注入 rng 以便测试 */
  function shuffle(arr, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  /**
   * 密码生成：
   * - allowRepeat=false：图案互不重复
   * - allowRepeat=true ：同一图案最多出现 maxRepeat 次（默认 2）
   * @param {{secretLength:number, patternSet:string[], allowRepeat:boolean, maxRepeat?:number}} mode
   * @param {() => number} [rng]
   * @returns {string[]}
   */
  function generateSecret(mode, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const set = mode.patternSet.slice();
    const n = mode.secretLength;
    const maxRepeat = mode.allowRepeat ? (mode.maxRepeat || 2) : 1;

    if (!set.length) throw new Error('generateSecret: patternSet 不能为空');
    if (set.length * maxRepeat < n) {
      throw new Error('generateSecret: 图案数量不足以生成长度为 ' + n + ' 的密码');
    }

    const counts = Object.create(null);
    set.forEach((p) => (counts[p] = 0));
    const secret = [];

    // 剩余可容纳的图案总数（用于剪枝，避免走进死胡同）
    function capacity() {
      let c = 0;
      for (const p of set) c += maxRepeat - counts[p];
      return c;
    }

    function fill(i) {
      if (i === n) return true;
      const candidates = shuffle(set.filter((p) => counts[p] < maxRepeat), random);
      for (const p of candidates) {
        counts[p]++;
        if (capacity() >= n - i - 1) {
          secret.push(p);
          if (fill(i + 1)) return true;
          secret.pop();
        }
        counts[p]--;
      }
      return false;
    }

    fill(0);
    return secret;
  }

  /** 星级：前 40% 猜中 3 星，前 70% 猜中 2 星，否则 1 星 */
  function starsFor(attemptsUsed, maxAttempts) {
    if (attemptsUsed <= Math.ceil(maxAttempts * 0.4)) return 3;
    if (attemptsUsed <= Math.ceil(maxAttempts * 0.7)) return 2;
    return 1;
  }

  /**
   * 放大镜：挑选一个"未知"的位置揭晓。
   * 优先：正确图案被玩家标记为"肯定有(sure)"且尚未揭晓的位置；其次随机未揭晓位置。
   * @returns {number} 位置索引，全部已揭晓时返回 -1
   */
  function pickRevealPosition(secret, revealed, marks, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const unrevealed = [];
    for (let i = 0; i < secret.length; i++) {
      if (!revealed[i]) unrevealed.push(i);
    }
    if (!unrevealed.length) return -1;
    const preferred = unrevealed.filter((i) => marks[secret[i]] === 'sure');
    const pool = preferred.length ? preferred : unrevealed;
    return pool[Math.floor(random() * pool.length)];
  }

  /**
   * 排除笔：挑一个肯定不在密码中的图案。
   * 优先：玩家尚未标记排除的；若所有图案都在密码中，返回 null（调用方改为亮出"肯定有"）。
   */
  function pickExcludedPattern(secret, patternSet, marks, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const inSecret = new Set(secret);
    const outside = patternSet.filter((p) => !inSecret.has(p));
    if (!outside.length) return null;
    const fresh = outside.filter((p) => marks[p] !== 'excluded');
    const pool = fresh.length ? fresh : outside;
    return pool[Math.floor(random() * pool.length)];
  }

  /** 排除笔的兜底：亮出一个"肯定有"的图案 */
  function pickSurePattern(secret, marks, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const distinct = Array.from(new Set(secret));
    const fresh = distinct.filter((p) => marks[p] !== 'sure');
    const pool = fresh.length ? fresh : distinct;
    return pool[Math.floor(random() * pool.length)];
  }

  const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];
  const RARITY_WEIGHTS = { common: 60, rare: 28, epic: 10, legendary: 2 };

  /** 按权重随机稀有度；minRarity 为保底稀有度 */
  function rollRarity(minRarity, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const entries = Object.keys(RARITY_WEIGHTS);
    const total = entries.reduce((s, k) => s + RARITY_WEIGHTS[k], 0);
    let r = random() * total;
    let tier = entries[0];
    for (const k of entries) {
      r -= RARITY_WEIGHTS[k];
      if (r < 0) {
        tier = k;
        break;
      }
    }
    if (minRarity && RARITY_ORDER.indexOf(tier) < RARITY_ORDER.indexOf(minRarity)) {
      tier = minRarity;
    }
    return tier;
  }

  /**
   * 随机抽取玩具：优先抽玩家尚未拥有的。
   * @param {Array<{id:string,rarity:string}>} toys
   * @param {string[]} ownedIds
   */
  function rollToy(toys, minRarity, ownedIds, rng) {
    const random = typeof rng === 'function' ? rng : Math.random;
    const tier = rollRarity(minRarity, rng);
    const owned = new Set(ownedIds);
    const pool = toys.filter((t) => t.rarity === tier);
    const fresh = pool.filter((t) => !owned.has(t.id));
    const candidates = fresh.length ? fresh : pool;
    return candidates[Math.floor(random() * candidates.length)] || null;
  }

  /** 本地日期键 YYYY-MM-DD */
  function dateKey(d) {
    const dt = d || new Date();
    return (
      dt.getFullYear() +
      '-' + String(dt.getMonth() + 1).padStart(2, '0') +
      '-' + String(dt.getDate()).padStart(2, '0')
    );
  }

  /** 字符串 → 32 位种子（xmur3） */
  function hashSeed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }

  /** mulberry32：可复现的伪随机数生成器 */
  function seededRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** 每日谜题密码：同一天所有玩家得到同一个密码（按本地日期播种） */
  function dailySecret(mode, dateStr) {
    return generateSecret(mode, seededRng(hashSeed('mcv-daily-' + dateStr)));
  }

  return {
    evaluateGuess,
    clueCounts,
    shuffle,
    generateSecret,
    starsFor,
    pickRevealPosition,
    pickExcludedPattern,
    pickSurePattern,
    rollRarity,
    rollToy,
    dateKey,
    hashSeed,
    seededRng,
    dailySecret,
    RARITY_ORDER,
    RARITY_WEIGHTS,
  };
});
