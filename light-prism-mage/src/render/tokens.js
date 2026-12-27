// Canvas 端的设计令牌:从共享样式(shared/tokens.css + themes.css 夜晚主题)读取,
// 让 Canvas 绘制的按钮 / 面板与 DOM 游戏使用同一套 Claymorphism 语法。
// 浏览器不支持或未加载样式时退回到与 GDD 调色板一致的默认值;Node 环境(测试)直接用默认值。
const FALLBACK = {
  primary: '#fbbf24',
  primaryHi: '#fde68a',
  primaryDark: '#b45309',
  onPrimary: '#1f2937',
  surface: '#1e293b',
  surface2: '#243244',
  border: '#64748b',
  ink: '#e2e8f0',
  inkSoft: 'rgba(226,232,240,0.72)',
  inkMuted: 'rgba(226,232,240,0.5)',
  secondary: '#7c3aed',
  danger: '#ff3366',
  success: '#4ade80',
  shadowNear: 'rgba(0,0,0,0.45)',
  lip: 'rgba(0,0,0,0.25)',
  wood: '#8b5e3c',
  woodHi: '#c69c6d',
  woodDark: '#5c3d26',
  bw: 3,          // 描边宽度(逻辑像素)
  rMd: 16,
  rLg: 24,
  tapMin: 88,     // 触控最小边长(逻辑像素):48 物理像素 ÷ 844×390 下的缩放(≈0.54)≈ 89
  press: 3,       // 按压下沉
};

function loadTokens() {
  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') return { ...FALLBACK };
  try {
    const cs = getComputedStyle(document.documentElement);
    const str = (name, fb) => (cs.getPropertyValue(name) || '').trim() || fb;
    const num = (name, fb) => {
      const v = parseFloat(cs.getPropertyValue(name));
      return Number.isFinite(v) ? v : fb;
    };
    return {
      primary: str('--dx-primary', FALLBACK.primary),
      primaryHi: str('--dx-primary-hi', FALLBACK.primaryHi),
      primaryDark: str('--dx-primary-dark', FALLBACK.primaryDark),
      onPrimary: str('--dx-on-primary', FALLBACK.onPrimary),
      surface: str('--dx-surface', FALLBACK.surface),
      surface2: str('--dx-surface-2', FALLBACK.surface2),
      border: str('--dx-border', FALLBACK.border),
      ink: str('--dx-ink', FALLBACK.ink),
      inkSoft: str('--dx-ink-soft', FALLBACK.inkSoft),
      inkMuted: str('--dx-ink-muted', FALLBACK.inkMuted),
      secondary: str('--dx-secondary', FALLBACK.secondary),
      danger: str('--dx-danger', FALLBACK.danger),
      success: str('--dx-success', FALLBACK.success),
      shadowNear: str('--dx-shadow-near-color', FALLBACK.shadowNear),
      lip: str('--dx-lip-color', FALLBACK.lip),
      wood: str('--dx-wood', FALLBACK.wood),
      woodHi: str('--dx-wood-hi', FALLBACK.woodHi),
      woodDark: str('--dx-wood-dark', FALLBACK.woodDark),
      bw: num('--dx-bw', FALLBACK.bw),
      rMd: num('--dx-r-md', FALLBACK.rMd),
      rLg: num('--dx-r-lg', FALLBACK.rLg),
      tapMin: num('--dx-tap-min', 48) / 0.54,
      press: 3,
    };
  } catch {
    return { ...FALLBACK };
  }
}

export const T = loadTokens();

/** Claymorphism 按钮:厚描边 + 下方短影 + 底部内凹高光,统一走令牌 */
export function clayRect(ctx, x, y, w, h, r, { fill, stroke, disabled = false, shadow = true, lip = true } = {}) {
  const bw = T.bw;
  const radius = Math.min(r, w / 2, h / 2);
  if (disabled) ctx.globalAlpha *= 0.55;
  if (shadow) {
    ctx.fillStyle = T.shadowNear;
    rr(ctx, x, y + T.press, w, h, radius);
    ctx.fill();
  }
  ctx.fillStyle = fill || T.surface;
  rr(ctx, x, y, w, h, radius);
  ctx.fill();
  if (lip) {
    ctx.save();
    rr(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = T.lip;
    ctx.fillRect(x, y + h - bw - 6, w, 6);
    ctx.restore();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = bw;
    rr(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, Math.max(0, radius - bw / 2));
    ctx.stroke();
  }
}

export function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}
