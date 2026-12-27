/* =====================================================================
 * DXP 游戏盒 · 「首页」按钮(home-button.js)
 * 统一替换三款游戏入口页里各自复制的内联脚本。
 * 只在 App 内(Capacitor 原生平台)显示;单独打开游戏调试时不显示。
 * 用法:<script src="../shared/home-button.js"></script>
 *      可选 data-home="/index.html" 覆盖首页地址(默认:相对本脚本的 ../index.html)
 * ===================================================================== */
(function () {
  'use strict';
  var Cap = window.Capacitor;
  var inApp = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  var home = '../index.html';

  var script = document.currentScript;
  if (script) {
    if (script.getAttribute('data-home')) home = script.getAttribute('data-home');
    else if (script.src) {
      try { home = new URL('../index.html', script.src).pathname; } catch (e) { /* 旧环境保持相对路径 */ }
    }
  }
  window.DXP_HOME_URL = home; // 供游戏自己的菜单使用(如光影魔法师选关页)
  if (!inApp) return;

  function mount() {
    if (document.getElementById('dxp-home-btn')) return;
    var b = document.createElement('a');
    b.id = 'dxp-home-btn';
    b.className = 'dx-home-btn';
    b.href = home;
    b.setAttribute('aria-label', '返回游戏首页');
    b.title = '返回游戏首页';
    var icon = window.DXIcons ? window.DXIcons.svg('home', { cls: 'dx-icon' }) : '';
    b.innerHTML = icon + '<span>首页</span>';
    document.body.appendChild(b);
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
