// localStorage 持久化(GDD 第 12 节)
const NS = 'lpm';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(`${NS}.${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(`${NS}.${key}`, JSON.stringify(value));
  } catch {
    /* 忽略隐私模式等写入失败 */
  }
}

export const DEFAULT_SETTINGS = { sound: true, step: 45 };

export function loadProfile() {
  return { totalStars: 0, unlockedSkins: [], chapter: 1, ...read('profile', {}) };
}

export function saveProfile(p) {
  write('profile', p);
}

export function loadLevelStats(levelId) {
  return { stars: 0, bestParts: null, hintsUsed: 0, completed: false, ...read(`levels.${levelId}`, {}) };
}

export function saveLevelStats(levelId, stats) {
  write(`levels.${levelId}`, stats);
}

export function loadSettings() {
  return { ...DEFAULT_SETTINGS, ...read('settings', {}) };
}

export function saveSettings(s) {
  write('settings', s);
}

export function recomputeTotalStars(levelIds) {
  let total = 0;
  for (const id of levelIds) total += loadLevelStats(id).stars;
  return total;
}
