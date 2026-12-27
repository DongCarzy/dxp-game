/* localStorage 封装：所有键带 mcv. 前缀，读写失败（隐私模式/配额）时静默降级到内存 */
(function (root) {
  'use strict';
  const PREFIX = 'mcv.';
  const memory = {};

  function storageAvailable() {
    try {
      const k = PREFIX + '__probe';
      localStorage.setItem(k, '1');
      localStorage.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }
  const ok = storageAvailable();

  function get(key, fallback) {
    const full = PREFIX + key;
    try {
      const raw = ok ? localStorage.getItem(full) : memory[full];
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    const full = PREFIX + key;
    const raw = JSON.stringify(value);
    try {
      if (ok) localStorage.setItem(full, raw);
      else memory[full] = raw;
      return true;
    } catch (e) {
      memory[full] = raw;
      return false;
    }
  }

  function remove(key) {
    const full = PREFIX + key;
    try {
      if (ok) localStorage.removeItem(full);
    } catch (e) {
      /* ignore */
    }
    delete memory[full];
  }

  root.MCV = root.MCV || {};
  root.MCV.store = { get, set, remove, available: ok };
})(window);
