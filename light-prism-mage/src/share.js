// 关卡分享码(GDD 6.4):紧凑二进制 + Base64URL,形如 LPM1.xxxxxxxx
// 每件元件 2 字节:
//   byte1: [type:3][color:3][x 高 2 位]
//   byte2: [x 低 2 位][y:3][angle/45°:3]
// 头部:版本、cols、rows、数量

export const TYPES = ['mirror', 'splitter', 'filter', 'emitter', 'target', 'wall'];
const VERSION = 1;
const PREFIX = 'LPM1.';

function toB64url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** parts: [{type, x, y, angle, color}] (target 用 color 表示 requiredColor) */
export function encodeLevel(parts, cols = 10, rows = 7) {
  const list = parts.filter((p) => TYPES.includes(p.type) && Number.isInteger(p.x) && Number.isInteger(p.y));
  const bytes = [VERSION, cols & 255, rows & 255, list.length & 255];
  for (const p of list) {
    const ti = TYPES.indexOf(p.type);
    const color = Math.max(0, Math.min(7, p.color || 0)) & 7;
    const x = Math.max(0, Math.min(15, p.x)) & 15;
    const y = Math.max(0, Math.min(7, p.y)) & 7;
    const a = (Math.round((((p.angle || 0) % 360) + 360) % 360 / 45) & 7) & 7;
    bytes.push((ti << 5) | (color << 2) | (x >> 2));
    bytes.push(((x & 3) << 6) | (y << 3) | a);
  }
  return PREFIX + toB64url(bytes);
}

/** 返回 { cols, rows, parts:[{type, color, x, y, angle}] } 或 null(格式非法) */
export function decodeLevel(code) {
  try {
    const str = String(code || '').trim();
    if (!str.startsWith(PREFIX)) return null;
    const bytes = fromB64url(str.slice(PREFIX.length));
    if (bytes.length < 4 || bytes[0] !== VERSION) return null;
    const cols = bytes[1];
    const rows = bytes[2];
    const n = bytes[3];
    if (cols < 1 || cols > 16 || rows < 1 || rows > 8) return null;
    if (bytes.length < 4 + n * 2) return null;
    const parts = [];
    for (let i = 0; i < n; i++) {
      const b1 = bytes[4 + i * 2];
      const b2 = bytes[4 + i * 2 + 1];
      const type = TYPES[b1 >> 5];
      const color = (b1 >> 2) & 7;
      const x = ((b1 & 3) << 2) | (b2 >> 6);
      const y = (b2 >> 3) & 7;
      const angle = (b2 & 7) * 45;
      if (!type || x >= cols || y >= rows) return null;
      parts.push({ type, color, x, y, angle });
    }
    return { cols, rows, parts };
  } catch {
    return null;
  }
}

/** 兼容:也接受直接粘贴的完整链接(#s=... 在其中) */
export function extractCode(text) {
  const m = String(text || '').match(/LPM1\.[A-Za-z0-9_-]+/);
  return m ? m[0] : null;
}
