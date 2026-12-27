// 关卡注册表(GDD 第 9 节 12 关)。静态导入:与页面一起加载,首帧即可用
//
// 关卡源文件是同目录的 level*.json,经 scripts/build-levels.mjs 编译成 data.js 后在此导入。
// (不直接 import JSON:老版本安卓 WebView 不支持 JSON 模块,会导致白屏)
import { LEVEL_DATA } from './data.js';

export const LEVELS = LEVEL_DATA;

export function getLevel(id) {
  return LEVELS.find((l) => l.levelId === id) || null;
}
