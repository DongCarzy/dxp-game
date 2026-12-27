// 装饰皮肤(GDD 6.2):星星解锁,仅装饰,不影响关卡解锁
export const SKINS = {
  bg: [
    { id: 'forest', name: '萤火森林', need: 0, top: '#0f172a', bottom: '#1e1b4b', far: 'rgba(30,27,75,0.9)', mid: 'rgba(49,46,129,0.85)', leaf: 'rgba(67,56,202,0.6)', grass: ['#334155', '#475569'] },
    { id: 'dusk', name: '暮色花园', need: 12, top: '#1e1b4b', bottom: '#4c1d95', far: 'rgba(76,29,149,0.55)', mid: 'rgba(107,33,168,0.7)', leaf: 'rgba(168,85,247,0.5)', grass: ['#4a2a6b', '#5b3a80'] },
    { id: 'aurora', name: '极光冰原', need: 24, top: '#042f2e', bottom: '#0f766e', far: 'rgba(15,118,110,0.45)', mid: 'rgba(13,148,136,0.6)', leaf: 'rgba(45,212,191,0.5)', grass: ['#115e59', '#134e4a'] },
  ],
  lantern: [
    { id: 'wood', name: '木灯笼', need: 0 },
    { id: 'crystal', name: '水晶灯', need: 6 },
    { id: 'star', name: '星星灯', need: 18 },
  ],
};

export function skinUnlocked(skin, totalStars) {
  return totalStars >= skin.need;
}

export function getSkin(kind, id) {
  return SKINS[kind].find((s) => s.id === id) || SKINS[kind][0];
}
