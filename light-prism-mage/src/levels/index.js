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
  7: '琥珀沙漠', 8: '珊瑚浅海', 9: '薄雾山谷', 10: '镜子花园', 11: '熔岩洞窟', 12: '极光雪原',
  13: '萤光沼泽', 14: '时钟小镇', 15: '云端车站', 16: '糖果矿坑', 17: '落日港湾', 18: '翡翠迷宫',
  19: '星屑荒原', 20: '甜梦岛', 21: '月背环形山', 22: '永恒灯塔', 23: '光之国境', 24: '镜之海', 25: '晨曦草原',
};
export const CHAPTER_IDS = [...new Set(LEVELS.map((l) => l.chapter))];

/** 关卡所属章节号(未标注章节的归入第 1 章) */
export function chapterOf(level) {
  return level.chapter || 1;
}

export function getLevel(id) {
  return LEVELS.find((l) => l.levelId === id) || null;
}
