/* =====================================================================
 * DXP 游戏盒 · 内联 SVG 图标(icons.js)
 * 用法:
 *   <i class="dx-icon" data-dx-icon="home"></i>  +  DXIcons.hydrate(document.body)
 *   或  el.innerHTML = DXIcons.svg('home', { size: 24 })
 * 规则:统一 24×24 视图盒、描边 2.5、圆头圆角、跟随 currentColor;不用 emoji。
 * 兼容:纯 ES5 语法,可直接作为普通 <script> 引入,也可在 ES 模块里用 window.DXIcons。
 * ===================================================================== */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  /* 每个图标 = viewBox 24 内部的路径内容。stroke 类图标只有线条;fill 类图标实心。 */
  var ICONS = {
    /* ---- 导航 ---- */
    home: { s: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10.5V20h13v-9.5"/><path d="M10 20v-5h4v5"/>' },
    back: { s: '<path d="M15 5l-7 7 7 7"/>' },
    close: { s: '<path d="M6 6l12 12M18 6 6 18"/>' },
    'chevron-left': { s: '<path d="M15 6l-6 6 6 6"/>' },
    'chevron-right': { s: '<path d="M9 6l6 6-6 6"/>' },

    /* ---- 声音 / 设置 ---- */
    'sound-on': { s: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/>' },
    'sound-off': { s: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>' },
    gear: { s: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>' },

    /* ---- 编辑 ---- */
    undo: { s: '<path d="M8.5 5.5 4 10l4.5 4.5"/><path d="M4 10h10a6 6 0 0 1 0 12h-3"/>' },
    redo: { s: '<path d="M15.5 5.5 20 10l-4.5 4.5"/><path d="M20 10H10a6 6 0 0 0 0 12h3"/>' },
    rotate: { s: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>' },
    refresh: { s: '<path d="M4 12a8 8 0 0 1 13.7-5.7"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-13.7 5.7"/><path d="M4 20v-5h5"/>' },
    trash: { s: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>' },
    pencil: { s: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/><path d="M14 6l4 4"/>' },
    magnifier: { s: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>' },
    eraser: { s: '<path d="M7 20h12"/><path d="M5.5 15.5 13 8l5 5-6 6H9l-3.5-3.5z"/><path d="M9 20l-3.5-3.5"/>' },
    'mark-circle': { s: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>' },
    'mark-x': { s: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>' },

    /* ---- 播放控制 ---- */
    play: { f: '<path d="M7 4.5v15l12-7.5z"/>' },
    stop: { f: '<rect x="5.5" y="5.5" width="13" height="13" rx="2"/>' },
    pause: { s: '<path d="M8 5v14M16 5v14"/>' },

    /* ---- 游戏语义 ---- */
    hint: { s: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5a6 6 0 1 1 7 0c-.8.7-1.3 1.4-1.5 2.5h-4c-.2-1.1-.7-1.8-1.5-2.5z"/>' },
    star: { s: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.9z"/>' },
    'star-filled': { f: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.9z"/>' },
    lock: { s: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>' },
    check: { s: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' },
    'check-circle': { s: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>' },
    trophy: { s: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 2.5 4"/><path d="M16 6h2.5A2.5 2.5 0 0 1 16 10"/><path d="M12 13v3"/><path d="M8.5 20h7"/><path d="M10 16.5h4v3.5h-4z"/>' },
    puzzle: { s: '<path d="M10 4h4a1.5 1.5 0 0 1 0 3v2h3.5a1.5 1.5 0 0 1 3 0V13h-2a1.5 1.5 0 0 0 0 3h2v3.5H13v-2a1.5 1.5 0 0 0-3 0v2H4.5V13h2a1.5 1.5 0 0 0 0-3h-2V7.5a1.5 1.5 0 0 1 3 0H10z"/>' },
    book: { s: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>' },
    help: { s: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7"/><circle cx="12" cy="17" r=".6"/>' },
    cube: { s: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12 4 7.5"/>' },
    palette: { s: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1 0-4h5a4 4 0 0 0 4-4c0-3-4-5-9-5z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="9.5" cy="7" r="1"/><circle cx="13.5" cy="6.5" r="1"/>' },
    grid: { s: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>' },
    clock: { s: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>' },
    users: { s: '<circle cx="8.5" cy="8.5" r="3.5"/><path d="M3 20a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.5 20a4.5 4.5 0 0 1 6.5-4"/>' },
    calendar: { s: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/>' },
    'arrow-right': { s: '<path d="M5 12h14M13 6l6 6-6 6"/>' },

    /* ---- 三款游戏的入口图标(概括游戏主题,仍用线条) ---- */
    prism: { s: '<path d="M12 3.5 20 18H4z"/><path d="M3 10l6 3"/><path d="M15.5 12.5 21 10"/><path d="M12 8.5v9.5"/>' },
    ghost: { s: '<path d="M5 20V11a7 7 0 0 1 14 0v9l-2.3-2-2.4 2-2.3-2-2.4 2L7.3 18z"/><circle cx="9.5" cy="11" r="1"/><circle cx="14.5" cy="11" r="1"/>' },
    burger: { s: '<path d="M4 9a8 6 0 0 1 16 0z"/><path d="M3.5 13h17"/><path d="M4 17h16v1.5H4z"/><path d="M5.5 13 18.5 17M18.5 13 5.5 17"/>' }
  };

  function esc(n) { return String(n).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /** 生成 SVG 字符串。opts: { size, cls, title } */
  function svg(name, opts) {
    var def = ICONS[name];
    if (!def) throw new Error('DXIcons: 未知图标 "' + name + '"');
    opts = opts || {};
    var size = opts.size ? 'width="' + size + '" height="' + size + '"' : '';
    var cls = 'dx-icon' + (opts.cls ? ' ' + opts.cls : '');
    var title = opts.title ? '<title>' + esc(opts.title) + '</title>' : '';
    var body = def.s ? '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + def.s + '</g>'
                     : '<g fill="currentColor">' + def.f + '</g>';
    return '<svg xmlns="' + NS + '" viewBox="0 0 24 24" class="' + cls + '" ' + size + ' aria-hidden="true" focusable="false">' + title + body + '</svg>';
  }

  /** 把 root 内所有 <i data-dx-icon="name"> 替换成 SVG(保留元素上的 class / 其他属性) */
  function hydrate(root) {
    root = root || document.body;
    if (!root) return 0;
    var nodes = root.querySelectorAll('[data-dx-icon]');
    var n = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.firstChild && el.firstChild.nodeType === 1 && el.firstChild.namespaceURI === NS) continue; // 已替换
      var name = el.getAttribute('data-dx-icon');
      var size = el.getAttribute('data-dx-size');
      var title = el.getAttribute('data-dx-title');
      try { el.innerHTML = svg(name, { size: size ? parseInt(size, 10) : null, title: title || null }); n++; }
      catch (e) { if (root.console) root.console.warn(e.message); }
    }
    return n;
  }

  var api = { names: Object.keys(ICONS), svg: svg, hydrate: hydrate, NS: NS };
  root.DXIcons = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api; // 便于 Node 自测
})(typeof window !== 'undefined' ? window : globalThis);
