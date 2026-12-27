#!/usr/bin/env node
// 把 src/levels/level*.json 编译成 src/levels/data.js(普通 ES 模块)
//
// 为什么要这一步:游戏原来用 `import x from './level1.json' with { type: 'json' }`
// 直接导入 JSON,这需要很新的浏览器(Chrome 123+),而安卓 App 用的是系统 WebView,
// 很多手机上版本较旧,遇到这个语法会直接白屏。改成普通 JS 模块后所有版本都能运行。
//
// 用法(在 light-prism-mage 目录):  node scripts/build-levels.mjs
// 修改或新增关卡 JSON 后重新执行即可;app/scripts/sync-games.sh 也会自动调用。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const levelsDir = join(here, '..', 'src', 'levels');
const outFile = join(levelsDir, 'data.js');

const files = readdirSync(levelsDir)
  .filter((f) => /^level\d+\.json$/.test(f))
  .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));

if (files.length === 0) {
  console.error('✘ src/levels/ 下没有找到 level*.json');
  process.exit(1);
}

const levels = files.map((f) => {
  try {
    return JSON.parse(readFileSync(join(levelsDir, f), 'utf8'));
  } catch (e) {
    console.error(`✘ 解析 ${f} 失败: ${e.message}`);
    process.exit(1);
  }
});

const header = `// ⚠ 自动生成,请勿手改 —— 源文件是同目录下的 level*.json
// 重新生成: node scripts/build-levels.mjs
// 不要改回 JSON 模块导入(with { type: 'json' }),老版本安卓 WebView 不支持会导致白屏。
`;
const body = `export const LEVEL_DATA = ${JSON.stringify(levels, null, 2)};\n`;

writeFileSync(outFile, header + body);
console.log(`✔ 已生成 src/levels/data.js(${files.length} 关:${files.join(', ')})`);
