import { App } from './ui/app.js';

// 首次交互后才能创建 AudioContext；App 内部在第一次点击时 ensure()。
window.addEventListener('DOMContentLoaded', () => {
  window.lbf = new App();
});
