/*
 * 怪兽密码箱 —— 静态数据：图案、模式、怪兽、玩具
 * 浏览器全局：MCV.data
 */
(function (root) {
  'use strict';

  const INK = '#431407'; // 主文字 / 描边色（GDD 9.2）

  /* ---------------- 图案：形状 + 颜色双编码 ---------------- */
  function starPoints(cx, cy, outer, inner, n) {
    const pts = [];
    for (let k = 0; k < n * 2; k++) {
      const r = k % 2 === 0 ? outer : inner;
      const a = (-Math.PI / 2) + (k * Math.PI) / n;
      pts.push((cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2));
    }
    return pts.join(' ');
  }

  const PATTERNS = {
    star: {
      id: 'star',
      name: '星星',
      color: '#f59e0b',
      svg: '<polygon points="' + starPoints(24, 25, 21, 9, 5) + '"/>',
    },
    moon: {
      id: 'moon',
      name: '月亮',
      color: '#6366f1',
      svg: '<path d="M28 4 A20 20 0 1 0 28 44 A26 26 0 1 1 28 4 Z"/>',
    },
    bolt: {
      id: 'bolt',
      name: '闪电',
      color: '#0ea5e9',
      svg: '<polygon points="27,3 10,27 22,27 19,45 38,19 26,19"/>',
    },
    heart: {
      id: 'heart',
      name: '爱心',
      color: '#ef4444',
      svg: '<path d="M24 42 C8 30 4 20 8 12 C12 5 21 6 24 13 C27 6 36 5 40 12 C44 20 40 30 24 42 Z"/>',
    },
    mushroom: {
      id: 'mushroom',
      name: '蘑菇',
      color: '#ec4899',
      svg:
        '<path d="M6 25 C6 8 42 8 42 25 Q42 28 38 28 L10 28 Q6 28 6 25 Z"/>' +
        '<path d="M19 28 L29 28 L29 39 Q29 44 24 44 Q19 44 19 39 Z" fill="#fef3c7"/>' +
        '<circle cx="16" cy="18" r="3" fill="#fff7ed" stroke="none"/>' +
        '<circle cx="28" cy="14" r="2.5" fill="#fff7ed" stroke="none"/>' +
        '<circle cx="33" cy="21" r="2" fill="#fff7ed" stroke="none"/>',
    },
    crown: {
      id: 'crown',
      name: '皇冠',
      color: '#10b981',
      svg:
        '<polygon points="6,34 4,13 15,22 24,7 33,22 44,13 42,34"/>' +
        '<rect x="6" y="34" width="36" height="8" rx="2"/>' +
        '<circle cx="24" cy="24" r="3" fill="#fbbf24" stroke="none"/>',
    },
  };

  function patternSVG(id, className) {
    const p = PATTERNS[id];
    if (!p) return '';
    return (
      '<svg class="pattern-svg ' + (className || '') + '" viewBox="0 0 48 48" aria-hidden="true" ' +
      'fill="' + p.color + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round">' +
      p.svg +
      '</svg>'
    );
  }

  /* ---------------- 难度模式（GDD 第 5 节） ---------------- */
  const MODES = [
    { modeId: 'apprentice', name: '学徒模式', ages: '6-7 岁', secretLength: 3, patternSet: ['star', 'moon', 'bolt', 'heart'], allowRepeat: false, maxRepeat: 1, maxAttempts: 6, boxesPerMode: 10, monster: 'dino', props: { magnifier: 1, excludePen: 1 }, blurb: '3 个图案，不会重复，蓝莓恐龙陪你练手。' },
    { modeId: 'detective', name: '侦探模式', ages: '7-8 岁', secretLength: 4, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom'], allowRepeat: false, maxRepeat: 1, maxAttempts: 7, boxesPerMode: 10, monster: 'owl', props: { magnifier: 1, excludePen: 1 }, blurb: '4 个图案，不会重复，猫头鹰侦探在看着你哦。' },
    { modeId: 'master', name: '大师模式', ages: '8-10 岁', secretLength: 4, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom', 'crown'], allowRepeat: true, maxRepeat: 2, maxAttempts: 8, boxesPerMode: 10, monster: 'bat', props: { magnifier: 1, excludePen: 1 }, blurb: '4 个图案，可能有重复！倒立蝙蝠最爱开玩笑。' },
    { modeId: 'endless', name: '终极挑战', ages: '9 岁以上', secretLength: 5, patternSet: ['star', 'moon', 'bolt', 'heart', 'mushroom', 'crown'], allowRepeat: true, maxRepeat: 2, maxAttempts: 9, boxesPerMode: 10, monster: 'octopus', props: { magnifier: 1, excludePen: 1 }, blurb: '5 个图案，可能有重复，章鱼船长的宝藏最难拿。' },
  ];

  function getMode(modeId) {
    return MODES.find((m) => m.modeId === modeId) || null;
  }

  /* ---------------- 守箱怪兽 ---------------- */
  const MONSTERS = {
    dino: {
      id: 'dino',
      name: '蓝莓恐龙',
      color: '#3b82f6',
      set: 'forest',
      skin: { id: 'party', name: '派对帽' },
      lines: {
        win: ['太棒啦！我就知道你能打开！', '哇——宝箱开啦！一起跳个舞吧！', '你是最棒的密码侦探！', '耶耶耶！蓝莓恐龙开心到转圈圈！'],
        wrong: ['差一点点啦！再看看线索灯？', '没关系，这些灯偷偷告诉了我们很多呢。', '我……我有点紧张，但我相信你！', '嗯嗯，再试一次，一定更接近了！'],
        lose: ['没关系，我们再看看？', '我们一起想想，下一箱一定行！', '别灰心呀，我已经看到答案啦，要不要再来一次？', '你已经很努力了，抱抱！'],
        idle: ['密码箱里装着我的玩具哦。', '绿灯是位置也对，黄灯是图案对啦。', '我是蓝莓味的恐龙，不是草莓味的。', '灯只告诉你有几个，不告诉你在哪里。'],
        gray: ['这些图案都不在箱子里！', '呜……这几个全都排除掉吧。'],
        hint: ['要不要用排除笔，或者给自己做个记号？', '要不要给用过的图案做个小记号？'],
        prop: ['放大镜借给你！这个位置我看清楚啦。', '排除笔划掉一个，剩下的就更好猜啦。'],
      },
    },
    owl: {
      id: 'owl',
      name: '戴帽猫头鹰',
      color: '#d97706',
      set: 'workshop',
      skin: { id: 'bowtie', name: '侦探领结' },
      lines: {
        win: ['推理完全正确，帽子给你戴一天。', '正如我所料——不，是你所料！', '逻辑严密，漂亮的开箱。', '本侦探宣布：你赢了。'],
        wrong: ['嗯……有意思的线索。', '注意，灯的数量本身就是信息。', '排除法，永远好用。', '每一次猜测都在缩小范围。'],
        lose: ['侦探也会失手，再来一次。', '真相已经揭晓了，这次一定能推理出来。', '记下排除的图案，你会更快。', '好侦探不气馁。'],
        idle: ['线索灯不会说谎，但它也不告诉你位置。', '先确定有哪些图案，再确定位置。', '我的帽子？当然是限定款。', '做笔记的侦探才是好侦探。'],
        gray: ['这些图案都不在箱子里！', '全部排除，范围一下子小了很多。'],
        hint: ['要不要用排除笔，或者给自己做个记号？', '试试给确定的图案打上肯定有的记号。'],
        prop: ['放大镜之下，无所遁形。', '排除笔一划，真相更近一步。'],
      },
    },
    bat: {
      id: 'bat',
      name: '倒立蝙蝠',
      color: '#7c3aed',
      set: 'spooky',
      skin: { id: 'scarf', name: '小围巾' },
      lines: {
        win: ['哈哈，被我骗到啦——才怪，是你赢啦！', '倒着鼓掌！啪啪啪！', '好吧好吧，宝箱归你！', '你比我还机灵！'],
        wrong: ['被我骗到啦！嘿嘿。', '倒过来看看线索？开玩笑的。', '这个密码箱是我出的主意，厉害吧。', '再猜再猜，我倒挂着等你。'],
        lose: ['这次不算，再来！', '我倒挂着都替你着急了，再试一次吧。', '答案都给你看了，这次可别再上当。', '呜……赢得太轻松我都不好意思了。'],
        idle: ['我倒挂着，所以我看密码是反的。才怪。', '有重复的图案哦，小心别数错。', '我最喜欢捉弄粗心的小朋友。', '黄灯最调皮，就像我。'],
        gray: ['这些图案都不在箱子里！', '嘿嘿，全都没中，划掉划掉。'],
        hint: ['要不要用排除笔，或者给自己做个记号？', '重复的图案要数两遍哦，要不要记一下？'],
        prop: ['放大镜倒着用也一样清楚。', '排除笔划掉一个，别谢我。'],
      },
    },
    octopus: {
      id: 'octopus',
      name: '独眼章鱼船长',
      color: '#e11d48',
      set: 'ocean',
      skin: { id: 'medal', name: '黄金勋章' },
      lines: {
        win: ['哼，还想拿我的宝藏？……拿去吧。', '算你厉害！宝藏给你，面子我留下。', '船长我愿赌服输！', '这箱就当是本船长送你的。'],
        wrong: ['哼，我的宝藏可没那么好拿。', '海浪都比你更接近答案。', '船长我可是很挑剔的。', '灯亮了几个？自己好好数数。'],
        lose: ['算你厉害……才怪！再来一次！', '宝藏还在我这儿呢，再试试吧。', '答案都亮给你看了，船长我大方吧。', '哼，本船长给你一次机会。'],
        idle: ['我的宝藏多到用触手都数不完。', '一只眼睛也能看穿一切。', '大海的秘密，都在这个箱子里。', '别盯着我的帽子看，盯线索灯。'],
        gray: ['这些图案都不在箱子里！', '哼，全都没中。'],
        hint: ['要不要用排除笔，或者给自己做个记号？', '船长建议：先把排除的图案记下来。'],
        prop: ['放大镜？船长我借你用一次。', '排除笔一划，少一个麻烦。'],
      },
    },
  };

  /* 怪兽 SVG：各部位带 class，供 CSS 做待机/情绪动画 */
  function monsterSVG(id, skin) {
    const eyeWhite = '#fff7ed';
    switch (id) {
      case 'dino':
        return (
          '<svg class="monster-svg monster-dino" viewBox="0 0 120 120" aria-hidden="true">' +
          '<ellipse class="m-shadow" cx="60" cy="108" rx="34" ry="6" fill="rgba(67,20,7,.15)"/>' +
          '<path class="m-tail" d="M30 82 Q4 80 10 62 Q14 72 34 70 Z" fill="#3b82f6" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<g class="m-body">' +
          '<path class="m-spikes" d="M48 24 L56 10 L64 24 L72 14 L78 30 Z" fill="#22c55e" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<ellipse cx="60" cy="66" rx="34" ry="40" fill="#3b82f6" stroke="' + INK + '" stroke-width="3"/>' +
          '<ellipse cx="60" cy="78" rx="20" ry="24" fill="#bfdbfe" stroke="none"/>' +
          '<g class="m-eyes">' +
          '<circle cx="48" cy="52" r="8" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<circle class="m-pupil" cx="50" cy="53" r="4" fill="' + INK + '"/>' +
          '<circle cx="72" cy="52" r="8" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<circle class="m-pupil" cx="74" cy="53" r="4" fill="' + INK + '"/>' +
          '<path class="m-blink" d="M41 52 Q48 46 55 52 M65 52 Q72 46 79 52" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
          '</g>' +
          '<path class="m-mouth" d="M52 68 Q60 76 68 68" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path class="m-tongue" d="M56 72 Q60 86 64 72 Z" fill="#fb7185" stroke="' + INK + '" stroke-width="2"/>' +
          '<ellipse class="m-arm-l" cx="30" cy="74" rx="9" ry="6" fill="#60a5fa" stroke="' + INK + '" stroke-width="2.5" transform="rotate(-30 30 74)"/>' +
          '<ellipse class="m-arm-r" cx="90" cy="74" rx="9" ry="6" fill="#60a5fa" stroke="' + INK + '" stroke-width="2.5" transform="rotate(30 90 74)"/>' +
          '<ellipse cx="46" cy="106" rx="10" ry="6" fill="#60a5fa" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<ellipse cx="74" cy="106" rx="10" ry="6" fill="#60a5fa" stroke="' + INK + '" stroke-width="2.5"/>' +
          (skin ? '<g class="m-skin"><path d="M44 30 L60 6 L76 30 Z" fill="#f472b6" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M44 30 Q60 24 76 30" fill="none" stroke="' + INK + '" stroke-width="2.5"/><circle cx="60" cy="6" r="4" fill="#fbbf24" stroke="' + INK + '" stroke-width="2"/></g>' : '') +
          '</g></svg>'
        );
      case 'owl':
        return (
          '<svg class="monster-svg monster-owl" viewBox="0 0 120 120" aria-hidden="true">' +
          '<ellipse class="m-shadow" cx="60" cy="110" rx="32" ry="6" fill="rgba(67,20,7,.15)"/>' +
          '<g class="m-body">' +
          '<path class="m-wing-l" d="M28 58 Q10 70 20 92 Q30 84 34 72 Z" fill="#b45309" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-wing-r" d="M92 58 Q110 70 100 92 Q90 84 86 72 Z" fill="#b45309" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<ellipse cx="60" cy="72" rx="30" ry="36" fill="#d97706" stroke="' + INK + '" stroke-width="3"/>' +
          '<ellipse cx="60" cy="84" rx="18" ry="20" fill="#fef3c7" stroke="none"/>' +
          '<path d="M52 80 q4 4 8 0 M56 88 q4 4 8 0 M48 88 q4 4 8 0" fill="none" stroke="#b45309" stroke-width="1.6" stroke-linecap="round"/>' +
          '</g>' +
          '<g class="m-head">' +
          '<path class="m-ear-l" d="M36 34 L30 18 L46 26 Z" fill="#d97706" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-ear-r" d="M84 34 L90 18 L74 26 Z" fill="#d97706" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="60" cy="46" r="26" fill="#d97706" stroke="' + INK + '" stroke-width="3"/>' +
          '<g class="m-eyes">' +
          '<circle cx="49" cy="46" r="11" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<circle class="m-pupil" cx="51" cy="47" r="5.5" fill="' + INK + '"/>' +
          '<circle cx="71" cy="46" r="11" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<circle class="m-pupil" cx="73" cy="47" r="5.5" fill="' + INK + '"/>' +
          '<path class="m-blink" d="M39 46 Q49 38 59 46 M61 46 Q71 38 81 46" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
          '</g>' +
          '<path class="m-mouth" d="M55 60 L60 68 L65 60 Z" fill="#fbbf24" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-tongue" d="M56 64 Q60 76 64 64 Z" fill="#fb7185" stroke="' + INK + '" stroke-width="2"/>' +
          '<g class="m-hat">' +
          '<path d="M36 30 Q36 10 60 10 Q84 10 84 30 Z" fill="#b45309" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<rect x="30" y="28" width="60" height="7" rx="3.5" fill="#92400e" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<rect x="52" y="20" width="16" height="4" fill="#fbbf24" stroke="none"/>' +
          '</g>' +
          (skin ? '<g class="m-skin"><path d="M52 70 L60 76 L68 70 L68 82 L60 76 L52 82 Z" fill="#ef4444" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="76" r="3" fill="#fbbf24" stroke="' + INK + '" stroke-width="1.5"/></g>' : '') +
          '</g></svg>'
        );
      case 'bat':
        return (
          '<svg class="monster-svg monster-bat" viewBox="0 0 120 120" aria-hidden="true">' +
          '<rect x="14" y="10" width="92" height="7" rx="3.5" fill="#92400e" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<g class="m-body">' +
          '<path class="m-wing-l" d="M44 54 Q14 40 8 70 Q20 62 26 76 Q34 66 46 76 Z" fill="#5b21b6" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-wing-r" d="M76 54 Q106 40 112 70 Q100 62 94 76 Q86 66 74 76 Z" fill="#5b21b6" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-foot-l" d="M52 10 L46 26 L58 26 Z" fill="#7c3aed" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-foot-r" d="M68 10 L62 26 L74 26 Z" fill="#7c3aed" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<g class="m-head">' +
          '<path d="M42 66 L38 42 L52 52 Z" fill="#7c3aed" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path d="M78 66 L82 42 L68 52 Z" fill="#7c3aed" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="60" cy="70" r="24" fill="#7c3aed" stroke="' + INK + '" stroke-width="3"/>' +
          '<g class="m-eyes">' +
          '<circle cx="50" cy="72" r="7" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<circle class="m-pupil" cx="52" cy="70" r="3.5" fill="' + INK + '"/>' +
          '<circle cx="70" cy="72" r="7" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<circle class="m-pupil" cx="68" cy="70" r="3.5" fill="' + INK + '"/>' +
          '<path class="m-blink" d="M43 72 Q50 66 57 72 M63 72 Q70 66 77 72" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
          '</g>' +
          '<path class="m-mouth" d="M48 56 Q60 50 72 56 Q60 62 48 56 Z" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path d="M52 54 L55 60 M68 54 L65 60" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>' +
          '<path class="m-tongue" d="M56 58 Q60 46 64 58 Z" fill="#fb7185" stroke="' + INK + '" stroke-width="2"/>' +
          '<path d="M54 86 L56 94 M60 88 L60 96 M66 86 L64 94" stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round"/>' +
          (skin ? '<path class="m-skin" d="M44 54 Q60 60 76 54 L74 62 Q60 66 46 62 Z" fill="#fbbf24" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' : '') +
          '</g></g></svg>'
        );
      case 'octopus':
        return (
          '<svg class="monster-svg monster-octopus" viewBox="0 0 120 120" aria-hidden="true">' +
          '<ellipse class="m-shadow" cx="60" cy="112" rx="36" ry="6" fill="rgba(67,20,7,.15)"/>' +
          '<g class="m-tentacles">' +
          '<path class="t1" d="M30 78 Q10 90 18 106 Q26 98 34 96" fill="#e11d48" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="t2" d="M44 84 Q34 100 44 110 Q52 102 56 96" fill="#e11d48" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="t3" d="M76 84 Q86 100 76 110 Q68 102 64 96" fill="#e11d48" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="t4" d="M90 78 Q110 90 102 106 Q94 98 86 96" fill="#e11d48" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '</g>' +
          '<g class="m-body">' +
          '<path class="m-head" d="M22 58 Q22 20 60 20 Q98 20 98 58 Q98 92 60 92 Q22 92 22 58 Z" fill="#e11d48" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle class="m-eye" cx="60" cy="56" r="17" fill="' + eyeWhite + '" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle class="m-pupil" cx="61" cy="57" r="8" fill="' + INK + '"/>' +
          '<circle cx="64" cy="53" r="2.5" fill="' + eyeWhite + '" stroke="none"/>' +
          '<path class="m-blink" d="M43 56 Q60 44 77 56" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path class="m-mouth" d="M50 78 Q60 86 70 78" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path class="m-tongue" d="M56 81 Q60 94 64 81 Z" fill="#fb7185" stroke="' + INK + '" stroke-width="2"/>' +
          '<g class="m-hat">' +
          '<path d="M40 34 Q40 14 60 14 Q80 14 80 34 Z" fill="#431407" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<rect x="34" y="32" width="52" height="7" rx="3.5" fill="#92400e" stroke="' + INK + '" stroke-width="2.5"/>' +
          '<path d="M46 24 L60 16 L74 24" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="60" cy="28" r="3" fill="#fbbf24" stroke="none"/>' +
          '</g>' +
          '<path d="M30 42 q4 -4 8 0 M82 42 q4 -4 8 0" fill="none" stroke="#fb7185" stroke-width="2" stroke-linecap="round"/>' +
          (skin ? '<g class="m-skin"><circle cx="86" cy="74" r="7" fill="#fbbf24" stroke="' + INK + '" stroke-width="2.5"/><path d="M82 70 L90 78 M90 70 L82 78" stroke="#b45309" stroke-width="1.6"/></g>' : '') +
          '</g></svg>'
        );
      default:
        return '';
    }
  }

  /* ---------------- 宝藏图鉴：4 套 × 6 = 24 个玩具 ---------------- */
  const SETS = {
    forest: { id: 'forest', name: '森林套系', monster: 'dino' },
    workshop: { id: 'workshop', name: '工坊套系', monster: 'owl' },
    spooky: { id: 'spooky', name: '鬼怪套系', monster: 'bat' },
    ocean: { id: 'ocean', name: '海洋套系', monster: 'octopus' },
  };

  const RARITY = {
    common: { id: 'common', name: '普通', color: '#9ca3af', weight: 60 },
    rare: { id: 'rare', name: '稀有', color: '#3b82f6', weight: 28 },
    epic: { id: 'epic', name: '史诗', color: '#8b5cf6', weight: 10 },
    legendary: { id: 'legendary', name: '传说', color: '#f59e0b', weight: 2 },
  };

  const TOYS = [
    { id: 'f1', name: '橡果小弟', icon: '🌰', rarity: 'common', set: 'forest', desc: '总是戴着一片叶子当帽子。' },
    { id: 'f2', name: '花朵发卡', icon: '🌸', rarity: 'common', set: 'forest', desc: '戴上是春天，摘下还是春天。' },
    { id: 'f3', name: '蓝莓汽水', icon: '🫐', rarity: 'rare', set: 'forest', desc: '恐龙最喜欢的饮料，冒紫色泡泡。' },
    { id: 'f4', name: '毛毛虫围巾', icon: '🐛', rarity: 'rare', set: 'forest', desc: '软软的，会跟着你一起扭。' },
    { id: 'f5', name: '木头小号', icon: '🎺', rarity: 'epic', set: 'forest', desc: '吹起来像恐龙在唱歌。' },
    { id: 'f6', name: '彩虹蝴蝶', icon: '🦋', rarity: 'legendary', set: 'forest', desc: '翅膀上有七种颜色，晚上会发光。' },

    { id: 'w1', name: '迷你扳手', icon: '🔧', rarity: 'common', set: 'workshop', desc: '猫头鹰修宝箱用的小工具。' },
    { id: 'w2', name: '毛线球', icon: '🧶', rarity: 'common', set: 'workshop', desc: '滚来滚去，永远追不上。' },
    { id: 'w3', name: '泰迪熊', icon: '🧸', rarity: 'rare', set: 'workshop', desc: '戴着一顶和猫头鹰一样的小帽子。' },
    { id: 'w4', name: '咕咕闹钟', icon: '⏰', rarity: 'rare', set: 'workshop', desc: '每天早上学猫头鹰叫三声。' },
    { id: 'w5', name: '八音盒', icon: '🎹', rarity: 'epic', set: 'workshop', desc: '打开就会播放侦探小调。' },
    { id: 'w6', name: '黄金钥匙', icon: '🗝️', rarity: 'legendary', set: 'workshop', desc: '能打开工坊里最神秘的门。' },

    { id: 's1', name: '弹簧幽灵', icon: '👻', rarity: 'common', set: 'spooky', desc: '走路一蹦一跳，其实一点也不可怕。' },
    { id: 's2', name: '软软蜘蛛网', icon: '🕸️', rarity: 'common', set: 'spooky', desc: '像棉花糖一样软，蜘蛛都想住进去。' },
    { id: 's3', name: '南瓜小灯', icon: '🎃', rarity: 'rare', set: 'spooky', desc: '笑起来眼睛会弯弯的。' },
    { id: 's4', name: '蝙蝠风筝', icon: '🦇', rarity: 'rare', set: 'spooky', desc: '倒着放也可以飞。' },
    { id: 's5', name: '会唱歌的蜡烛', icon: '🕯️', rarity: 'epic', set: 'spooky', desc: '点燃后哼一首摇篮曲。' },
    { id: 's6', name: '幽灵王冠', icon: '👑', rarity: 'legendary', set: 'spooky', desc: '传说中幽灵国王丢下的王冠。' },

    { id: 'o1', name: '海螺号角', icon: '🐚', rarity: 'common', set: 'ocean', desc: '吹一下，全海底都能听见。' },
    { id: 'o2', name: '条纹小鱼', icon: '🐠', rarity: 'common', set: 'ocean', desc: '条纹一条深一条浅，喜欢捉迷藏。' },
    { id: 'o3', name: '墨镜章鱼', icon: '🐙', rarity: 'rare', set: 'ocean', desc: '最喜欢在沙滩上晒太阳的酷酷章鱼。' },
    { id: 'o4', name: '粉红珊瑚', icon: '🪸', rarity: 'rare', set: 'ocean', desc: '摸起来像果冻一样弹。' },
    { id: 'o5', name: '船长金罗盘', icon: '🧭', rarity: 'epic', set: 'ocean', desc: '指针永远指向最有趣的宝箱。' },
    { id: 'o6', name: '金色皇冠蟹', icon: '🦀', rarity: 'legendary', set: 'ocean', desc: '海底最富有的螃蟹，皇冠是从沉船里找到的。' },
  ];

  function getToy(id) {
    return TOYS.find((t) => t.id === id) || null;
  }

  /* ---------------- 成就 ---------------- */
  const ACHIEVEMENTS = [
    { id: 'first', name: '初次开箱', icon: '🎉', desc: '第一次打开密码箱' },
    { id: 'one-look', name: '一眼看穿', icon: '👀', desc: '第一次猜测就完全正确' },
    { id: 'pure', name: '纯侦探', icon: '🕵️', desc: '不使用任何道具通关' },
    { id: 'streak3', name: '连开三箱', icon: '🔥', desc: '连续打开 3 个箱子' },
    { id: 'marker', name: '排除大师', icon: '✏️', desc: '使用至少 3 个草稿标记后通关' },
    { id: 'collector', name: '图鉴收藏家', icon: '📚', desc: '集齐 12 个玩具' },
    { id: 'master', name: '大师级侦探', icon: '🧠', desc: '通关大师模式' },
  ];

  root.MCV = root.MCV || {};
  root.MCV.data = {
    INK,
    PATTERNS,
    patternSVG,
    MODES,
    getMode,
    MONSTERS,
    monsterSVG,
    SETS,
    RARITY,
    TOYS,
    getToy,
    ACHIEVEMENTS,
  };
})(window);
