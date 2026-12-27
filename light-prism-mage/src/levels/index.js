// 关卡注册表(GDD 第 9 节 12 关)。静态导入:与页面一起加载,首帧即可用
//
// 关卡源文件是同目录的 level*.json,经 scripts/build-levels.mjs 编译成 data.js 后在此导入。
// (不直接 import JSON:老版本安卓 WebView 不支持 JSON 模块,会导致白屏)
import { LEVEL_DATA } from './data.js';

export const LEVELS = LEVEL_DATA;

// 章节名称(选关菜单按章分页显示)
export const CHAPTERS = {
  1: '萤火森林',
  2: '水晶洞窟',
  3: '星空高塔',
  4: '月光湖畔',
  5: '彩虹工厂',
  6: '星云迷宫',
};
export const CHAPTER_IDS = [...new Set(LEVELS.map((l) => l.chapter))];

/** 关卡所属章节号(未标注章节的归入第 1 章) */
export function chapterOf(level) {
  return level.chapter || 1;
}

export function getLevel(id) {
  return LEVELS.find((l) => l.levelId === id) || null;
}
