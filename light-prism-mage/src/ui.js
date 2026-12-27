// UI:顶栏、背包、旋转圆环、菜单、结算、混色图鉴、提示面板、Toast
import { PAL, font } from './render/palette.js';
import { drawPartIcon } from './render/sprites.js';
import { COLOR_HEX, COLOR_NAME, Y, M, C, R, G, B, W } from './core/color.js';
import { PART_NAME, invKey } from './scene.js';
import { SKINS, skinUnlocked } from './skins.js';
import { CHAPTERS, CHAPTER_IDS, chapterOf } from './levels/index.js';
import { SANDBOX_NAME } from './levels/sandbox.js';

const TAU = Math.PI * 2;
export const TOP_H = 64;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class UI {
  constructor() {
    this.buttons = [];
    this.hover = null;
  }

  /** 命中测试(返回按钮 id);返回 true 表示点击已被 UI 消费 */
  hitTest(x, y, app) {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (b.disabled) continue;
      if (x >= b.hx && x <= b.hx + b.hw && y >= b.hy && y <= b.hy + b.hh) {
        b.onClick?.(app);
        return true;
      }
    }
    return false;
  }

  /** 注册按钮:视觉矩形 (x,y,w,h),触控区域至少 64×64 */
  button(ctx, app, { id, x, y, w, h, label, icon, kind = 'primary', disabled = false, onClick, small = false }) {
    const hx = x + w / 2 - Math.max(w, 64) / 2;
    const hy = y + h / 2 - Math.max(h, 64) / 2;
    this.buttons.push({ id, hx, hy, hw: Math.max(w, 64), hh: Math.max(h, 64), disabled, onClick });
    const pressed = app.pointerDown && this.hover === id;
    const oy = pressed ? 2 : 0;
    ctx.save();
    ctx.translate(0, oy);
    if (kind === 'primary') {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#fcd34d');
      g.addColorStop(1, PAL.accent);
      ctx.fillStyle = disabled ? 'rgba(148,163,184,0.35)' : g;
      rr(ctx, x, y, w, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = disabled ? 'rgba(100,116,139,0.5)' : PAL.accentDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#1f2937';
    } else if (kind === 'wood') {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, PAL.woodHi);
      g.addColorStop(1, PAL.wood);
      ctx.fillStyle = g;
      rr(ctx, x, y, w, h, Math.min(14, h / 2));
      ctx.fill();
      ctx.strokeStyle = PAL.woodDark;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PAL.text;
    } else {
      ctx.fillStyle = disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.12)';
      rr(ctx, x, y, w, h, Math.min(14, h / 2));
      ctx.fill();
      ctx.strokeStyle = 'rgba(226,232,240,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = disabled ? 'rgba(226,232,240,0.4)' : PAL.text;
    }
    const cx = x + w / 2;
    const cy = y + h / 2;
    if (icon) {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.fillStyle = ctx.fillStyle;
      icon(ctx, cx, cy, Math.min(w, h) * 0.34);
    } else if (label) {
      ctx.font = font(small ? 16 : 18, 700);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy + 1);
    }
    ctx.restore();
  }
}

// ---------- 图标 ----------
const ICONS = {
  undo(ctx, x, y, s) {
    ctx.lineWidth = s * 0.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + s * 0.2, s, Math.PI * 0.1, Math.PI * 1.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 1.05, y - s * 0.55);
    ctx.lineTo(x - s * 0.3, y - s * 0.75);
    ctx.lineTo(x - s * 0.25, y + s * 0.05);
    ctx.closePath();
    ctx.fill();
  },
  redo(ctx, x, y, s) {
    ctx.lineWidth = s * 0.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y + s * 0.2, s, Math.PI * 1.75, Math.PI * 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 1.05, y - s * 0.55);
    ctx.lineTo(x + s * 0.3, y - s * 0.75);
    ctx.lineTo(x + s * 0.25, y + s * 0.05);
    ctx.closePath();
    ctx.fill();
  },
  back(ctx, x, y, s) {
    ctx.lineWidth = s * 0.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + s * 0.6, y - s);
    ctx.lineTo(x - s * 0.6, y);
    ctx.lineTo(x + s * 0.6, y + s);
    ctx.stroke();
  },
  palette(ctx, x, y, s) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(255,51,102,0.9)';
    ctx.beginPath();
    ctx.arc(x - s * 0.5, y - s * 0.35, s * 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(51,255,102,0.9)';
    ctx.beginPath();
    ctx.arc(x + s * 0.5, y - s * 0.35, s * 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(51,153,255,0.9)';
    ctx.beginPath();
    ctx.arc(x, y + s * 0.5, s * 0.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  sound(ctx, x, y, s) {
    ctx.lineWidth = s * 0.3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x - s, y - s * 0.4);
    ctx.lineTo(x - s * 0.4, y - s * 0.4);
    ctx.lineTo(x + s * 0.2, y - s);
    ctx.lineTo(x + s * 0.2, y + s);
    ctx.lineTo(x - s * 0.4, y + s * 0.4);
    ctx.lineTo(x - s, y + s * 0.4);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.3, y, s * 0.7, -0.9, 0.9);
    ctx.stroke();
  },
  soundOff(ctx, x, y, s) {
    ICONS.sound(ctx, x, y, s);
    ctx.beginPath();
    ctx.moveTo(x + s * 0.6, y - s * 0.8);
    ctx.lineTo(x + s * 1.6, y + s * 0.8);
    ctx.stroke();
  },
  help(ctx, x, y, s) {
    ctx.font = font(s * 2.2, 800);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x, y + 1);
  },
  rotateCw(ctx, x, y, s) {
    ctx.lineWidth = s * 0.32;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, s, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.5, y - s * 0.9);
    ctx.lineTo(x + s * 1.15, y - s * 0.25);
    ctx.lineTo(x + s * 0.3, y - s * 0.1);
    ctx.closePath();
    ctx.fill();
  },
  rotateCcw(ctx, x, y, s) {
    ctx.lineWidth = s * 0.32;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, s, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.5, y - s * 0.9);
    ctx.lineTo(x - s * 1.15, y - s * 0.25);
    ctx.lineTo(x - s * 0.3, y - s * 0.1);
    ctx.closePath();
    ctx.fill();
  },
  close(ctx, x, y, s) {
    ctx.lineWidth = s * 0.35;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.7, y - s * 0.7);
    ctx.lineTo(x + s * 0.7, y + s * 0.7);
    ctx.moveTo(x + s * 0.7, y - s * 0.7);
    ctx.lineTo(x - s * 0.7, y + s * 0.7);
    ctx.stroke();
  },
};

// ---------- 文本 ----------
export function text(ctx, str, x, y, size = 18, color = PAL.text, align = 'left', weight = 600, baseline = 'middle') {
  ctx.font = font(size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

export function star(ctx, x, y, r, filled, color = PAL.accent) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const rr2 = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? color : 'rgba(148,163,184,0.25)';
  ctx.fill();
  ctx.strokeStyle = filled ? PAL.accentDark : 'rgba(148,163,184,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ---------- 顶栏 ----------
export function drawTopBar(ctx, ui, app, session) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, TOP_H);
  g.addColorStop(0, 'rgba(15,23,42,0.95)');
  g.addColorStop(1, 'rgba(15,23,42,0.75)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, TOP_H);
  ctx.fillStyle = 'rgba(226,232,240,0.12)';
  ctx.fillRect(0, TOP_H - 1, 1280, 1);

  ui.button(ctx, app, { id: 'back', x: 16, y: 12, w: 48, h: 40, icon: ICONS.back, kind: 'ghost', onClick: () => app.gotoMenu() });
  if (session.sandbox) {
    text(ctx, '自由创造', 80, 32, 22, PAL.text, 'left', 800);
    ui.button(ctx, app, { id: 'share', x: 300, y: 10, w: 120, h: 44, label: '分享', kind: 'wood', small: true, onClick: () => app.openShare() });
    ui.button(ctx, app, { id: 'clearSandbox', x: 430, y: 10, w: 120, h: 44, label: '清空', kind: 'ghost', small: true, onClick: () => app.clearSandbox() });
  } else {
    text(ctx, `第 ${session.level.levelId} 关`, 80, 20, 18, PAL.textDim, 'left', 700);
    text(ctx, session.level.title, 80, 44, 22, PAL.text, 'left', 800);
    // 星级(当前布局即时预览:过关 1 星,未用提示 2 星,再满足元件数 3 星)
    const preview = session.previewStars();
    ctx.save();
    ctx.globalAlpha = session.complete ? 1 : 0.55;
    for (let i = 0; i < 3; i++) star(ctx, 300 + i * 30, 32, 11, i < preview, session.complete ? PAL.accent : '#fcd34d');
    ctx.restore();
    text(ctx, session.complete ? '' : '当前进度', 390, 32, 13, PAL.textDim, 'left', 600);
  }

  const canUndo = session.undo.length > 0 && !session.complete;
  const canRedo = session.redo.length > 0 && !session.complete;
  ui.button(ctx, app, { id: 'undo', x: 1010, y: 10, w: 44, h: 44, icon: ICONS.undo, kind: 'ghost', disabled: !canUndo, onClick: () => session.undoAction() });
  ui.button(ctx, app, { id: 'redo', x: 1060, y: 10, w: 44, h: 44, icon: ICONS.redo, kind: 'ghost', disabled: !canRedo, onClick: () => session.redoAction() });
  ui.button(ctx, app, { id: 'step', x: 1110, y: 10, w: 54, h: 44, label: `${app.settings.step}°`, kind: 'ghost', small: true, onClick: () => app.toggleStep() });
  ui.button(ctx, app, { id: 'palette', x: 1170, y: 10, w: 44, h: 44, icon: ICONS.palette, kind: 'ghost', onClick: () => app.toggleColorGuide() });
  ui.button(ctx, app, { id: 'sound', x: 1222, y: 10, w: 44, h: 44, icon: app.settings.sound ? ICONS.sound : ICONS.soundOff, kind: 'ghost', onClick: () => app.toggleSound() });

  // 卡关萤火虫按钮(温和,不自动弹出)
  if (session.stuck && !session.complete && !app.colorGuideOpen && !app.hintPanelOpen) {
    const bx = 640;
    const by = TOP_H + 36 + Math.sin(session.time * 2) * 4;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grd = ctx.createRadialGradient(bx - 110, by, 0, bx - 110, by, 24);
    grd.addColorStop(0, 'rgba(253,224,71,0.9)');
    grd.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(bx - 140, by - 30, 60, 60);
    ctx.restore();
    ui.button(ctx, app, { id: 'firefly', x: bx - 92, y: by - 22, w: 184, h: 44, label: '需要帮忙吗?', kind: 'wood', small: true, onClick: () => app.openHintPanel() });
    // 萤火虫本体
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(bx - 110, by, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(226,232,240,0.7)';
    ctx.beginPath();
    ctx.ellipse(bx - 116, by - 6, 6, 3, -0.5, 0, TAU);
    ctx.ellipse(bx - 104, by - 6, 6, 3, 0.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- 背包 ----------
export function drawInventory(ctx, ui, app, session) {
  const scene = session.scene;
  const px = scene.originX;
  const pw = scene.cols * scene.cell;
  const ph = 150;
  const py = 720 - ph - 10;
  const g = ctx.createLinearGradient(0, py, 0, py + ph);
  g.addColorStop(0, PAL.woodHi);
  g.addColorStop(1, PAL.wood);
  ctx.fillStyle = g;
  rr(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  const slots = scene.inventorySlots();
  const compact = slots.length > 8;
  text(ctx, compact ? '元件库' : '背包', px + 22, py + 24, 18, '#3b2a1a', 'left', 800);
  text(ctx, compact ? '随便放 · 光源和花朵也能转动、收回' : '把元件拖到格子里 · 点一下元件可以旋转', px + pw - 22, py + 24, 15, 'rgba(59,42,26,0.85)', 'right', 600);
  const slotSize = compact ? 54 : 84;
  const gap = compact ? 8 : 18;
  const perRow = compact ? Math.ceil(slots.length / 2) : slots.length;
  const rows = compact ? 2 : 1;
  const totalW = Math.min(slots.length, perRow) * slotSize + (Math.min(slots.length, perRow) - 1) * gap;
  let sx = px + (pw - totalW) / 2 + (compact ? 0 : 20);
  let sy = py + (compact ? 36 : 36);
  session.inventoryRects = [];
  for (let si = 0; si < slots.length; si++) {
    const s = slots[si];
    if (compact && si === perRow) {
      sx = px + (pw - (slots.length - perRow) * slotSize - (slots.length - perRow - 1) * gap) / 2;
      sy = py + 36 + slotSize + gap;
    }
    const x = sx;
    const y = sy;
    const flash = session.highlightInventoryUntil > session.time && session.highlightKey === s.key;
    ctx.fillStyle = s.left > 0 ? 'rgba(2,6,23,0.35)' : 'rgba(2,6,23,0.18)';
    rr(ctx, x, y, slotSize, slotSize, 14);
    ctx.fill();
    if (flash) {
      ctx.strokeStyle = PAL.accent;
      ctx.lineWidth = 4 + Math.sin(session.time * 10) * 1.5;
      rr(ctx, x - 2, y - 2, slotSize + 4, slotSize + 4, 16);
      ctx.stroke();
    }
    ctx.save();
    ctx.globalAlpha = s.left > 0 ? 1 : 0.35;
    drawPartIcon(ctx, s.type, s.color, x + slotSize / 2, y + slotSize / 2 - (compact ? 0 : 4), compact ? 44 : 64, !compact);
    ctx.restore();
    // 数量徽章(沙盒无限量则不显示)
    if (Number.isFinite(s.left)) {
      ctx.fillStyle = s.left > 0 ? PAL.accent : '#64748b';
      ctx.beginPath();
      ctx.arc(x + slotSize - 10, y + slotSize - 12, 13, 0, TAU);
      ctx.fill();
      text(ctx, `${s.left}`, x + slotSize - 10, y + slotSize - 11, 15, '#1f2937', 'center', 800);
    }
    if (!compact) {
      const label = s.type === 'filter' ? `${COLOR_NAME[s.color || 7]}色玻璃` : PART_NAME[s.type];
      text(ctx, label, x + slotSize / 2, y + slotSize + 2, 15, '#f1e4d0', 'center', 700);
    }
    session.inventoryRects.push({ ...s, x, y, w: slotSize, h: slotSize });
    sx += slotSize + gap;
  }
}

// ---------- 旋转圆环 ----------
export function drawRing(ctx, ui, app, session) {
  const p = session.selected;
  if (!p) return;
  const scene = session.scene;
  const step = app.settings.step;
  const cx = p.cx;
  const cy = p.cy;
  const R0 = scene.cell * 0.62;
  const R1 = scene.cell * 1.3;
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.arc(cx, cy, R1, 0, TAU);
  ctx.arc(cx, cy, R0, 0, TAU, true);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, R1, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R0, 0, TAU);
  ctx.stroke();
  // 步进刻度
  const n = Math.round(360 / step);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const major = i % Math.round(45 / step) === 0;
    ctx.strokeStyle = major ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = major ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R1 - (major ? 14 : 8)), cy + Math.sin(a) * (R1 - (major ? 14 : 8)));
    ctx.lineTo(cx + Math.cos(a) * (R1 - 3), cy + Math.sin(a) * (R1 - 3));
    ctx.stroke();
  }
  // 元件朝向指示(线段两端)
  const rotatable = p.type !== 'splitter' && p.type !== 'target' && p.type !== 'wall';
  const a = (p.angle * Math.PI) / 180;
  for (const sgn of [1, -1]) {
    const x = cx + Math.cos(a) * sgn * (R1 + 2);
    const y = cy + Math.sin(a) * sgn * (R1 + 2);
    ctx.fillStyle = rotatable ? PAL.accent : 'rgba(148,163,184,0.8)';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // 顺/逆时针按钮
  const br = 22;
  const bR = R1 + 26;
  const b1 = { x: cx + Math.cos(Math.PI / 4) * bR, y: cy + Math.sin(Math.PI / 4) * bR };
  const b2 = { x: cx + Math.cos((3 * Math.PI) / 4) * bR, y: cy + Math.sin((3 * Math.PI) / 4) * bR };
  if (rotatable) {
    ui.button(ctx, app, { id: 'ringCw', x: b1.x - br, y: b1.y - br, w: br * 2, h: br * 2, icon: ICONS.rotateCw, onClick: () => session.rotateSelected(step) });
    ui.button(ctx, app, { id: 'ringCcw', x: b2.x - br, y: b2.y - br, w: br * 2, h: br * 2, icon: ICONS.rotateCcw, onClick: () => session.rotateSelected(-step) });
  } else {
    text(ctx, p.type === 'splitter' ? '棱镜方向是固定的哦' : p.type === 'target' ? '花朵不需要转动' : '石墙不需要转动', cx, cy + R1 + 20, 16, PAL.textDim, 'center', 700);
  }
  // 删除提示
  text(ctx, '按 Delete 收回 · 按 R 旋转', cx, cy - R1 - 18, 14, 'rgba(226,232,240,0.6)', 'center', 600);
  ctx.restore();
}

// ---------- 菜单 ----------
export function drawMenu(ctx, ui, app) {
  ctx.fillStyle = 'rgba(2,6,23,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  const total = app.profile.totalStars || 0;

  // ===== 顶部:标题 + 星星总数 + 声音开关 =====
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(40, 800);
  ctx.shadowColor = PAL.accent;
  ctx.shadowBlur = 24;
  const tg = ctx.createLinearGradient(500, 0, 780, 0);
  tg.addColorStop(0, '#ff3366');
  tg.addColorStop(0.5, '#ffff33');
  tg.addColorStop(1, '#3399ff');
  ctx.fillStyle = tg;
  ctx.fillText('光影魔法师', 640, 44);
  ctx.shadowBlur = 0;
  ctx.font = font(15, 600);
  ctx.fillStyle = PAL.textDim;
  ctx.fillText('让每一朵魔法花都亮起来 · 没有失败,慢慢想', 640, 76);
  ctx.restore();
  text(ctx, `★ ${total}`, 1148, 44, 20, PAL.accent, 'center', 800);
  text(ctx, `共 ${app.levels.length * 3} 颗`, 1148, 70, 12, PAL.textDim, 'center', 600);
  ui.button(ctx, app, { id: 'menuSound', x: 1216, y: 22, w: 48, h: 48, icon: app.settings.sound ? ICONS.sound : ICONS.soundOff, kind: 'ghost', onClick: () => app.toggleSound() });
  // 从游戏盒首页进入时,菜单左上角提供明确的返回入口
  if (window.DXP_HOME_URL) {
    ui.button(ctx, app, { id: 'dxpHome', x: 16, y: 22, w: 124, h: 44, label: '🏠 首页', kind: 'wood', small: true, onClick: () => { location.href = window.DXP_HOME_URL; } });
  }

  // ===== 章节标签(每章 4 关,一页一章) =====
  const tabW = 150;
  const tabGap = 12;
  const tabY = 104;
  const tabH = 44;
  const tabX0 = 640 - (CHAPTER_IDS.length * tabW + (CHAPTER_IDS.length - 1) * tabGap) / 2;
  CHAPTER_IDS.forEach((cid, i) => {
    const x = tabX0 + i * (tabW + tabGap);
    const active = app.menuChapter === cid;
    const lv = app.levels.filter((l) => chapterOf(l) === cid);
    const done = lv.filter((l) => (app.levelStats[l.levelId].stars || 0) > 0).length;
    ui.button(ctx, app, {
      id: `chapter${cid}`,
      x, y: tabY, w: tabW, h: tabH,
      label: `${cid}  ${CHAPTERS[cid]}`,
      kind: active ? 'primary' : 'wood',
      small: true,
      onClick: () => { app.menuChapter = cid; app.audio.click(); },
    });
    text(ctx, `${done}/${lv.length}`, x + tabW - 10, tabY + tabH - 10, 11, active ? '#78350f' : 'rgba(226,232,240,0.65)', 'right', 700);
  });

  // ===== 本章关卡:一行 4 张大卡片 =====
  const levels = app.levels.filter((l) => chapterOf(l) === app.menuChapter);
  const cw = 232;
  const chh = 176;
  const gap = 24;
  const x0 = 640 - (levels.length * cw + (levels.length - 1) * gap) / 2;
  const y0 = 176;
  levels.forEach((lvl, i) => {
    const st = app.levelStats[lvl.levelId] || { stars: 0 };
    const x = x0 + i * (cw + gap);
    const y = y0;
    const g = ctx.createLinearGradient(0, y, 0, y + chh);
    g.addColorStop(0, PAL.woodHi);
    g.addColorStop(1, PAL.wood);
    ctx.fillStyle = g;
    rr(ctx, x, y, cw, chh, 20);
    ctx.fill();
    ctx.strokeStyle = st.stars > 0 ? PAL.accent : PAL.woodDark;
    ctx.lineWidth = st.stars === 3 ? 4 : 2.5;
    ctx.stroke();
    // 关卡号
    text(ctx, `${lvl.levelId}`, x + cw / 2, y + 54, 48, '#2b1d12', 'center', 800);
    // 标题
    text(ctx, lvl.title, x + cw / 2, y + 104, 19, '#2b1d12', 'center', 700);
    // 星级
    for (let k = 0; k < 3; k++) star(ctx, x + cw / 2 + (k - 1) * 30, y + 142, 12, k < st.stars);
    // 尚未通关的小标记
    if (st.stars === 0) {
      ctx.fillStyle = 'rgba(255,205,51,0.95)';
      rr(ctx, x + cw - 44, y + 10, 34, 20, 10);
      ctx.fill();
      text(ctx, '新', x + cw - 27, y + 20, 12, '#431407', 'center', 800);
    }
    ui.buttons.push({ id: `level${lvl.levelId}`, hx: x, hy: y, hw: cw, hh: chh, onClick: () => app.startLevel(lvl.levelId) });
  });

  // ===== 自由创造(沙盒) =====
  {
    const unlocked = app.sandboxUnlocked();
    const w = 460;
    const x = 640 - w / 2;
    const y = 386;
    const g2 = ctx.createLinearGradient(0, y, 0, y + 40);
    g2.addColorStop(0, unlocked ? '#fcd34d' : '#475569');
    g2.addColorStop(1, unlocked ? PAL.accent : '#334155');
    ctx.fillStyle = g2;
    rr(ctx, x, y, w, 40, 20);
    ctx.fill();
    ctx.strokeStyle = unlocked ? PAL.accentDark : '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ui.buttons.push({ id: 'sandbox', hx: x, hy: y, hw: w, hh: 40, disabled: !unlocked, onClick: () => app.startSandbox() });
    text(ctx, unlocked ? '✨ 自由创造:任意摆放元件,生成分享码' : '🔒 自由创造:通关第 4 关后解锁', 640, y + 20, 15, unlocked ? '#1f2937' : '#cbd5e1', 'center', 700);
  }

  // ===== 装饰皮肤(星星解锁):左右两组 =====
  const skinRow = (kind, items, labelX, label) => {
    text(ctx, label, labelX, 470, 15, PAL.textDim, 'left', 700);
    let bx = labelX + 54;
    for (const sk of items) {
      const un = skinUnlocked(sk, total);
      const cur = app.profile[kind] === sk.id;
      const w = 128;
      ui.button(ctx, app, {
        id: `skin-${kind}-${sk.id}`,
        x: bx,
        y: 450,
        w,
        h: 40,
        label: un ? sk.name + (cur ? ' ✓' : '') : `🔒 ${sk.name} ★${sk.need}`,
        kind: cur ? 'primary' : 'wood',
        small: true,
        disabled: !un,
        onClick: () => app.setSkin(kind, sk.id),
      });
      bx += w + 10;
    }
  };
  skinRow('bg', SKINS.bg, 132, '背景');
  skinRow('lantern', SKINS.lantern, 676, '灯笼');

  // ===== 工具行:混色图鉴 / 导入分享码 / 旋转步进 =====
  const tools = [
    { id: 'menuPalette', w: 150, label: '🎨 混色图鉴', kind: 'wood', onClick: () => app.toggleColorGuide() },
    { id: 'menuImport', w: 124, label: '导入分享码', kind: 'wood', onClick: () => app.importCode() },
    { id: 'menuStep', w: 112, label: `旋转 ${app.settings.step}°`, kind: 'wood', onClick: () => app.toggleStep() },
  ];
  const tGap = 14;
  const tw = tools.reduce((a, t) => a + t.w, 0) + tGap * (tools.length - 1);
  let tx = 640 - tw / 2;
  for (const t of tools) {
    ui.button(ctx, app, { ...t, x: tx, y: 516, h: 44, small: true });
    tx += t.w + tGap;
  }

  // ===== 玩法提示 =====
  text(ctx, '拖动元件到格子 · 点一下元件出现旋转圆环 · 光照到花朵连续亮 1 秒就会开放', 640, 600, 15, PAL.textDim, 'center', 600);
  text(ctx, 'R 旋转 · Delete 收回 · Ctrl+Z 撤销 · 触屏可直接点元件旋转', 640, 628, 13, 'rgba(226,232,240,0.45)', 'center', 600);
}

// ---------- 分享面板 ----------
export function drawSharePanel(ctx, ui, app) {
  ctx.fillStyle = 'rgba(2,6,23,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  const pw = 600;
  const ph = 360;
  const px = 640 - pw / 2;
  const py = 360 - ph / 2;
  ctx.fillStyle = '#0f172a';
  rr(ctx, px, py, pw, ph, 22);
  ctx.fill();
  ctx.strokeStyle = PAL.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '分享你的关卡', 640, py + 40, 26, PAL.text, 'center', 800);
  ui.button(ctx, app, { id: 'closeShare', x: px + pw - 56, y: py + 12, w: 44, h: 44, icon: ICONS.close, kind: 'ghost', onClick: () => app.closeShare() });
  const code = app.shareCode();
  // 分享码文本框(自动换行)
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  rr(ctx, px + 30, py + 74, pw - 60, 110, 12);
  ctx.fill();
  ctx.font = '14px ui-monospace, Menlo, monospace';
  ctx.fillStyle = PAL.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  let line = '';
  let ly = py + 86;
  for (const ch of code) {
    if (ctx.measureText(line + ch).width > pw - 90) {
      ctx.fillText(line, px + 42, ly);
      ly += 20;
      line = '';
    }
    line += ch;
  }
  ctx.fillText(line, px + 42, ly);
  text(ctx, `共 ${app.session.scene.parts.length} 个元件 · 把分享码或链接发给朋友就能打开`, 640, py + 206, 15, PAL.textDim, 'center', 600);
  ui.button(ctx, app, { id: 'copyCode', x: px + 40, y: py + 240, w: 160, h: 48, label: '复制分享码', kind: 'wood', small: true, onClick: () => app.copyText(code, '分享码已复制') });
  ui.button(ctx, app, { id: 'copyLink', x: px + 220, y: py + 240, w: 160, h: 48, label: '复制链接', kind: 'wood', small: true, onClick: () => app.copyLink() });
  ui.button(ctx, app, { id: 'pasteImport', x: px + 400, y: py + 240, w: 160, h: 48, label: '粘贴导入', kind: 'primary', small: true, onClick: () => app.importCode() });
  text(ctx, '导入会替换当前的摆放', 640, py + 320, 13, 'rgba(226,232,240,0.45)', 'center', 600);
}

// ---------- 结算 ----------
export function drawComplete(ctx, ui, app, session) {
  const t = session.completeTime;
  ctx.fillStyle = `rgba(2,6,23,${Math.min(0.7, t * 1.5)})`;
  ctx.fillRect(0, 0, 1280, 720);
  const pw = 560;
  const ph = 400;
  const px = 640 - pw / 2;
  const py = 360 - ph / 2 + (1 - Math.min(1, t * 2.5)) * 60;
  ctx.save();
  ctx.globalAlpha = Math.min(1, t * 2.5);
  const g = ctx.createLinearGradient(0, py, 0, py + ph);
  g.addColorStop(0, PAL.woodHi);
  g.addColorStop(1, PAL.wood);
  ctx.fillStyle = g;
  rr(ctx, px, py, pw, ph, 24);
  ctx.fill();
  ctx.strokeStyle = PAL.accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, '太棒了!魔法花全部开放了', 640, py + 56, 30, '#2b1d12', 'center', 800);
  // 星级逐个弹出(每颗间隔 250ms)
  const stars = session.stars;
  for (let i = 0; i < 3; i++) {
    const appear = t - 0.5 - i * 0.25;
    if (appear < 0) continue;
    const k = Math.min(1, appear / 0.3);
    const sc = 0.4 + 0.6 * (1 + Math.sin(Math.PI * k)) * 0.5 + 0.6 * (1 - Math.cos(Math.PI * k)) * 0.5;
    ctx.save();
    ctx.translate(640 + (i - 1) * 90, py + 140);
    ctx.scale(sc, sc);
    star(ctx, 0, 0, 40, i < stars);
    ctx.restore();
  }
  const parts = session.scene.parts.length;
  text(ctx, `使用了 ${parts} 个元件${parts <= session.level.starParts ? '(刚刚好!)' : ''}`, 640, py + 220, 18, '#3b2a1a', 'center', 700);
  text(ctx, session.hintsUsed ? '这次用了提示,下次试试不用提示吧' : '没有使用提示,真厉害!', 640, py + 248, 16, '#3b2a1a', 'center', 600);
  ui.button(ctx, app, { id: 'replay', x: 640 - 230, y: py + 290, w: 200, h: 52, label: '再玩一次', onClick: () => app.startLevel(session.level.levelId) });
  const next = app.levels.find((l) => l.levelId === session.level.levelId + 1);
  ui.button(ctx, app, { id: 'next', x: 640 + 30, y: py + 290, w: 200, h: 52, label: next ? '下一关' : '回到关卡', onClick: () => (next ? app.startLevel(next.levelId) : app.gotoMenu()) });
  ctx.restore();
}

// ---------- 混色图鉴 ----------
export function drawColorGuide(ctx, ui, app) {
  ctx.fillStyle = 'rgba(2,6,23,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  const pw = 620;
  const ph = 440;
  const px = 640 - pw / 2;
  const py = 360 - ph / 2;
  ctx.fillStyle = '#0f172a';
  rr(ctx, px, py, pw, ph, 24);
  ctx.fill();
  ctx.strokeStyle = PAL.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '混色图鉴', 640, py + 44, 28, PAL.text, 'center', 800);
  ui.button(ctx, app, { id: 'closeGuide', x: px + pw - 56, y: py + 14, w: 44, h: 44, icon: ICONS.close, kind: 'ghost', onClick: () => app.toggleColorGuide() });

  // 三个叠加的色圆(lighter 加法混色)
  const cx = px + 150;
  const cy = py + 200;
  const r = 70;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const circles = [
    { x: cx - 42, y: cy - 30, c: R },
    { x: cx + 42, y: cy - 30, c: G },
    { x: cx, y: cy + 46, c: B },
  ];
  for (const c of circles) {
    // 实心圆 + lighter 加法混色:重叠处自然出现黄/紫/青/白
    ctx.fillStyle = `rgba(${parseInt(COLOR_HEX[c.c].slice(1, 3), 16)},${parseInt(COLOR_HEX[c.c].slice(3, 5), 16)},${parseInt(COLOR_HEX[c.c].slice(5, 7), 16)},0.8)`;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  text(ctx, '红', cx - 42, cy - 95, 16, COLOR_HEX[R], 'center', 700);
  text(ctx, '绿', cx + 42, cy - 95, 16, COLOR_HEX[G], 'center', 700);
  text(ctx, '蓝', cx, cy + 105, 16, COLOR_HEX[B], 'center', 700);

  const rows = [
    [R, B, M, '红 + 蓝 = 紫'],
    [R, G, Y, '红 + 绿 = 黄'],
    [G, B, C, '绿 + 蓝 = 青'],
    [Y, B, W, '黄 + 蓝 = 白(三种颜色都齐了)'],
  ];
  rows.forEach((row, i) => {
    const y = py + 110 + i * 62;
    ctx.fillStyle = COLOR_HEX[row[0]];
    ctx.beginPath();
    ctx.arc(px + 330, y, 16, 0, TAU);
    ctx.fill();
    text(ctx, '+', px + 362, y, 18, PAL.text, 'center', 700);
    ctx.fillStyle = COLOR_HEX[row[1]];
    ctx.beginPath();
    ctx.arc(px + 395, y, 16, 0, TAU);
    ctx.fill();
    text(ctx, '=', px + 427, y, 18, PAL.text, 'center', 700);
    ctx.fillStyle = COLOR_HEX[row[2]];
    ctx.beginPath();
    ctx.arc(px + 460, y, 16, 0, TAU);
    ctx.fill();
    text(ctx, row[3], px + 490, y, 16, PAL.text, 'left', 700);
  });
  text(ctx, '两束不同的光照到同一朵花,就会变成新的颜色。', px + 330, py + 370, 15, PAL.textDim, 'left', 600);
  text(ctx, '玻璃片只让它自己颜色的光通过,其他颜色会被"吃掉"。', px + 330, py + 396, 15, PAL.textDim, 'left', 600);
}

// ---------- 提示面板 ----------
export function drawHintPanel(ctx, ui, app, session) {
  ctx.fillStyle = 'rgba(2,6,23,0.5)';
  ctx.fillRect(0, 0, 1280, 720);
  const pw = 440;
  const ph = 300;
  const px = 640 - pw / 2;
  const py = 360 - ph / 2;
  ctx.fillStyle = '#0f172a';
  rr(ctx, px, py, pw, ph, 22);
  ctx.fill();
  ctx.strokeStyle = PAL.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '需要帮忙吗?', 640, py + 44, 26, PAL.text, 'center', 800);
  ui.button(ctx, app, { id: 'closeHints', x: px + pw - 56, y: py + 14, w: 44, h: 44, icon: ICONS.close, kind: 'ghost', onClick: () => app.closeHintPanel() });
  const used = session.hintsUsed;
  const defs = [
    ['提示一:点亮方向', '告诉你要用哪个元件', used >= 1],
    ['提示二:定位提示', '告诉你元件大概放在哪里', used >= 2],
    ['提示三:演示光路', '演示 3 秒正确的光路', used >= 3],
  ];
  defs.forEach((d, i) => {
    const y = py + 80 + i * 68;
    ui.button(ctx, app, {
      id: `hint${i + 1}`,
      x: px + 40,
      y,
      w: pw - 80,
      h: 56,
      label: `${d[0]}${d[2] ? '(已用)' : ''} · ${d[1]}`,
      kind: 'wood',
      small: true,
      disabled: d[2],
      onClick: () => session.useHint(i + 1),
    });
  });
}

// ---------- Toast ----------
export function drawToast(ctx, app) {
  const t = app.toast;
  if (!t || t.until < app.time) return;
  const age = t.until - app.time;
  const a = Math.min(1, age * 3) * Math.min(1, (t.duration - age) * 4 + 0.2);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = font(18, 700);
  const w = ctx.measureText(t.text).width + 40;
  ctx.fillStyle = 'rgba(15,23,42,0.92)';
  rr(ctx, 640 - w / 2, 72, w, 40, 20);
  ctx.fill();
  ctx.strokeStyle = PAL.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, t.text, 640, 93, 18, PAL.text, 'center', 700);
  ctx.restore();
}
