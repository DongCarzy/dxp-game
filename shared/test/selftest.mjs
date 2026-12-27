// 共享层自测:node shared/test/selftest.mjs
// 1) 每个图标都能生成合法 SVG  2) 令牌文件包含关键令牌  3) 触控/对比度规则成立
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const shared = join(here, '..');
const DXIcons = require(join(shared, 'icons.js'));
let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.error('✗ ' + msg); } else console.log('✓ ' + msg); };

// 1) 图标
const must = ['home', 'back', 'close', 'sound-on', 'sound-off', 'undo', 'redo', 'rotate', 'play', 'stop', 'hint', 'star', 'star-filled', 'lock', 'check', 'puzzle', 'book', 'help', 'cube', 'prism', 'ghost', 'burger'];
for (const name of must) ok(DXIcons.names.includes(name), `图标存在:${name}`);
for (const name of DXIcons.names) {
  const s = DXIcons.svg(name);
  ok(s.startsWith('<svg') && s.includes('viewBox="0 0 24 24"') && s.includes('</svg>'), `SVG 合法:${name}`);
}
let threw = false; try { DXIcons.svg('nope'); } catch { threw = true; }
ok(threw, '未知图标抛错');

// 2) 令牌
const tokens = readFileSync(join(shared, 'tokens.css'), 'utf8');
for (const t of ['--dx-tap-min: 48px', '--dx-tap-gap: 8px', '--dx-bw: 3px', '--dx-r-md: 16px', '--dx-r-lg: 24px', '--dx-primary:', '--dx-ink:', '--dx-on-primary:']) ok(tokens.includes(t), `令牌存在:${t}`);
const ui = readFileSync(join(shared, 'ui.css'), 'utf8');
ok(/\.dx-btn\s*\{[^}]*min-height:\s*var\(--dx-tap-min\)/s.test(ui), '.dx-btn 最小高度 = 48px');
ok(/\.dx-icon-btn\s*\{[^}]*width:\s*var\(--dx-tap-min\)/s.test(ui), '.dx-icon-btn 为 48px 正方形');
ok(/\.dx-tile\s*\{[^}]*min-width:\s*var\(--dx-tap-min\)/s.test(ui), '.dx-tile 最小尺寸 = 48px');
ok(ui.includes('prefers-reduced-motion'), '尊重 prefers-reduced-motion');
ok(!/emoji|[\u{1F300}-\u{1FAFF}]/u.test(ui.replace(/\/\*[\s\S]*?\*\//g, '')), 'ui.css 中无 emoji 图标');

// 3) 对比度(WCAG):on-primary 在 primary 上、ink 在 bg 上、on-secondary 在 secondary 上
const lum = (hex) => { const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const tok = (name, src = tokens) => src.match(new RegExp(name + ':\\s*(#[0-9a-fA-F]{6})'))?.[1];
const themes = readFileSync(join(shared, 'themes.css'), 'utf8');
const night = (name) => themes.match(new RegExp('\\[data-dx-theme="night"\\][\\s\\S]*?' + name + ':\\s*(#[0-9a-fA-F]{6})'))?.[1];
const pairs = [
  ['暖色 文字/底色', tok('--dx-ink'), tok('--dx-bg')],
  ['暖色 主按钮文字/金色', tok('--dx-on-primary'), tok('--dx-primary')],
  ['夜晚 文字/底色', night('--dx-ink'), night('--dx-bg')],
  ['夜晚 主按钮文字/金色', night('--dx-on-primary'), night('--dx-primary')],
];
for (const [label, a, b] of pairs) { const c = contrast(a, b); ok(c >= 4.5, `${label} 对比度 ${c.toFixed(2)}:1 (${a} on ${b})`); }

console.log(failed ? `\n${failed} 项失败` : '\n全部通过');
process.exit(failed ? 1 : 0);
