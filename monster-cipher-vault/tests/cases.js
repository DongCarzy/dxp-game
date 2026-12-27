/* 测试用例：GDD 6.1 的 7 条必过用例 + 重复图案/密码生成的补充用例 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MCV_TEST_CASES = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const guessCases = [
    // ---- GDD 6.1 必过用例 ----
    { name: 'GDD-1 全对', secret: ['star', 'moon', 'heart'], guess: ['star', 'moon', 'heart'], expect: { exact: 3, partial: 0 } },
    { name: 'GDD-2 两个位置互换', secret: ['star', 'moon', 'heart'], guess: ['moon', 'star', 'heart'], expect: { exact: 1, partial: 2 } },
    { name: 'GDD-3 重复图案不能重复计数', secret: ['star', 'moon', 'star'], guess: ['star', 'star', 'heart'], expect: { exact: 1, partial: 1 } },
// 注：GDD 6.1 表格此行写的期望是 {exact:0, partial:3}，但 guess[1] 与 secret[1] 都是 star，
    // 必然产生 1 个 exact（该 secret 的任何重排都至少有一个不动点）。按 GDD 第 6 节算法，正确结果为 {1,2}。
    { name: 'GDD-4 重复图案错位（GDD 表格期望值有误，已按算法修正）', secret: ['star', 'star', 'moon'], guess: ['moon', 'star', 'star'], expect: { exact: 1, partial: 2 } },
    { name: 'GDD-4b 全部错位（无重复图案，保留原用例意图）', secret: ['star', 'moon', 'heart'], guess: ['moon', 'heart', 'star'], expect: { exact: 0, partial: 3 } },
    { name: 'GDD-5 多余的 guess 图案不产生 partial', secret: ['star', 'moon', 'star'], guess: ['star', 'star', 'star'], expect: { exact: 2, partial: 0 } },
    { name: 'GDD-6 全错', secret: ['star', 'moon'], guess: ['heart', 'bolt'], expect: { exact: 0, partial: 0 } },
    { name: 'GDD-7 重复图案全对', secret: ['star', 'star'], guess: ['star', 'star'], expect: { exact: 2, partial: 0 } },
    // ---- 补充：重复图案边界 ----
    { name: 'EXT-1 secret 有重复、guess 换成另一种重复', secret: ['star', 'star', 'moon'], guess: ['star', 'moon', 'moon'], expect: { exact: 2, partial: 0 } },
    { name: 'EXT-2 guess 重复多于 secret 重复（多余的不计 partial）', secret: ['star', 'moon', 'heart'], guess: ['moon', 'moon', 'star'], expect: { exact: 1, partial: 1 } },
    { name: 'EXT-3 两对重复互相错位', secret: ['star', 'star', 'moon', 'moon'], guess: ['moon', 'moon', 'star', 'star'], expect: { exact: 0, partial: 4 } },
    { name: 'EXT-4 长度 5 混合', secret: ['a', 'b', 'b', 'c', 'd'], guess: ['b', 'b', 'c', 'd', 'a'], expect: { exact: 1, partial: 4 } },
    { name: 'EXT-5 全部对上但有干扰项', secret: ['x', 'y'], guess: ['y', 'x'], expect: { exact: 0, partial: 2 } },
    { name: 'EXT-6 空序列', secret: [], guess: [], expect: { exact: 0, partial: 0 } },
  ];

  const secretModes = [
    { modeId: 'apprentice', secretLength: 3, patternSet: ['star', 'moon', 'bolt', 'heart'], allowRepeat: false },
    { modeId: 'detective', secretLength: 4, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom'], allowRepeat: false },
    { modeId: 'master', secretLength: 4, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom', 'crown'], allowRepeat: true, maxRepeat: 2 },
    { modeId: 'endless', secretLength: 5, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom', 'crown'], allowRepeat: true, maxRepeat: 2 },
  ];

  function run(engine, log) {
    const results = [];
    function check(name, ok, detail) {
      results.push({ name, ok, detail });
      log(name, ok, detail);
    }

    for (const c of guessCases) {
      let actual;
      let error = null;
      try {
        actual = engine.evaluateGuess(c.secret.slice(), c.guess.slice());
      } catch (e) {
        error = e;
      }
      const ok = !error && eq(actual, c.expect);
      check(c.name, ok, error ? '抛出异常: ' + error.message : 'secret=' + JSON.stringify(c.secret) + ' guess=' + JSON.stringify(c.guess) + ' → ' + JSON.stringify(actual) + (ok ? '' : '  期望 ' + JSON.stringify(c.expect)));
    }

    // evaluateGuess 不能修改入参
    {
      const s = ['star', 'moon', 'star'];
      const g = ['star', 'star', 'heart'];
      const s2 = s.slice();
      const g2 = g.slice();
      engine.evaluateGuess(s, g);
      check('INPUT 不修改入参数组', eq(s, s2) && eq(g, g2), '');
    }

    // 密码生成：长度、图案集合、重复约束
    for (const m of secretModes) {
      let ok = true;
      let detail = '';
      const seen = {};
      for (let t = 0; t < 300 && ok; t++) {
        const secret = engine.generateSecret(m);
        if (secret.length !== m.secretLength) {
          ok = false;
          detail = '长度错误 ' + secret.length;
          break;
        }
        const counts = {};
        for (const p of secret) {
          if (m.patternSet.indexOf(p) === -1) {
            ok = false;
            detail = '出现集合外图案 ' + p;
            break;
          }
          counts[p] = (counts[p] || 0) + 1;
        }
        const maxRepeat = m.allowRepeat ? 2 : 1;
        for (const k in counts) {
          if (counts[k] > maxRepeat) {
            ok = false;
            detail = '图案 ' + k + ' 出现 ' + counts[k] + ' 次，超过上限 ' + maxRepeat;
          }
          seen[k] = (seen[k] || 0) + 1;
        }
      }
      if (ok) {
        const distinct = Object.keys(seen).length;
        if (distinct !== m.patternSet.length) {
          ok = false;
          detail = '300 次生成中只出现了 ' + distinct + ' 种图案，分布异常';
        } else {
          detail = '300 次生成均满足约束，' + distinct + ' 种图案都出现过';
        }
      }
      check('SECRET ' + m.modeId + ' 密码生成约束', ok, detail);
    }

    // 允许重复的模式，重复确实会发生
    {
      const m = secretModes[2];
      let repeated = 0;
      for (let t = 0; t < 200; t++) {
        if (new Set(engine.generateSecret(m)).size < m.secretLength) repeated++;
      }
      check('SECRET master 允许重复时确实会产生重复密码', repeated > 0, '200 次生成中 ' + repeated + ' 次含重复');
    }

    // 每日谜题：同一天同密码、不同日期不同密码、密码合法
    {
      const m = secretModes[1];
      const d1 = engine.dailySecret(m, '2025-01-15');
      const d1b = engine.dailySecret(m, '2025-01-15');
      const d2 = engine.dailySecret(m, '2025-01-16');
      check('DAILY 同一天生成相同密码', eq(d1, d1b), JSON.stringify(d1));
      check('DAILY 不同日期生成不同密码', !eq(d1, d2), JSON.stringify(d2));
      check('DAILY 密码合法（长度 4、图案在集合内、不重复）', d1.length === 4 && d1.every((p) => m.patternSet.includes(p)) && new Set(d1).size === 4);
      check('DAILY dateKey 格式', engine.dateKey(new Date(2025, 0, 5)) === '2025-01-05', engine.dateKey(new Date(2025, 0, 5)));
    }

    // 星级
    {
      const cases = [
        [1, 7, 3], [3, 7, 3], [4, 7, 2], [5, 7, 2], [6, 7, 1], [7, 7, 1],
        [1, 6, 3], [2, 6, 3], [3, 6, 3], [4, 6, 2], [6, 6, 1],
        [1, 9, 3], [4, 9, 3], [5, 9, 2], [7, 9, 2], [8, 9, 1],
      ];
      let ok = true;
      let detail = '';
      for (const [used, max, stars] of cases) {
        const got = engine.starsFor(used, max);
        if (got !== stars) {
          ok = false;
          detail = used + '/' + max + ' → ' + got + '，期望 ' + stars;
          break;
        }
      }
      check('STARS 星级阈值', ok, detail || cases.length + ' 组阈值均正确');
    }

    // 道具
    {
      const secret = ['star', 'moon', 'star', 'bolt'];
      const revealed = [true, false, false, false];
      const marks = { bolt: 'sure' };
      const pos = engine.pickRevealPosition(secret, revealed, marks, () => 0);
      check('PROP 放大镜优先揭晓"肯定有"的位置', pos === 3, 'pos=' + pos);
      const pos2 = engine.pickRevealPosition(secret, [true, true, true, true], marks, () => 0);
      check('PROP 放大镜全部已揭晓返回 -1', pos2 === -1, 'pos=' + pos2);

      const ex = engine.pickExcludedPattern(secret, ['star', 'moon', 'bolt', 'heart', 'mushroom'], {}, () => 0);
      check('PROP 排除笔挑出不在密码中的图案', ['heart', 'mushroom'].indexOf(ex) !== -1, 'excluded=' + ex);
      const none = engine.pickExcludedPattern(['star', 'moon'], ['star', 'moon'], {}, () => 0);
      check('PROP 排除笔所有图案都在密码中返回 null', none === null, '');
      const sure = engine.pickSurePattern(secret, { star: 'sure' }, () => 0);
      check('PROP 排除笔兜底亮出未标记的"肯定有"', sure === 'moon', 'sure=' + sure);
    }

    // 玩具抽取
    {
      const toys = [
        { id: 'c', rarity: 'common' }, { id: 'r', rarity: 'rare' },
        { id: 'e', rarity: 'epic' }, { id: 'l', rarity: 'legendary' },
      ];
      const minRare = engine.rollToy(toys, 'rare', [], () => 0.99);
      const minEpic = engine.rollToy(toys, 'epic', [], () => 0.99);
      const onlyOwned = engine.rollToy(toys, null, ['c'], () => 0); // 必抽 common，且已拥有 → 兜底返回 common
      check('TOY 保底稀有度生效', minRare && minRare.rarity !== 'common' && minEpic.rarity === 'legendary', 'minRare=' + minRare.rarity + ' minEpic=' + minEpic.rarity);
      check('TOY 全部拥有时兜底返回同稀有度玩具', onlyOwned && onlyOwned.id === 'c', onlyOwned && onlyOwned.id);
    }

    return results;
  }

  return { guessCases, secretModes, run };
});
