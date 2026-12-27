// 关卡注册表(GDD 第 9 节 12 关)。静态导入:与页面一起加载,首帧即可用
import level1 from './level1.json' with { type: 'json' };
import level2 from './level2.json' with { type: 'json' };
import level3 from './level3.json' with { type: 'json' };
import level4 from './level4.json' with { type: 'json' };
import level5 from './level5.json' with { type: 'json' };
import level6 from './level6.json' with { type: 'json' };
import level7 from './level7.json' with { type: 'json' };
import level8 from './level8.json' with { type: 'json' };
import level9 from './level9.json' with { type: 'json' };
import level10 from './level10.json' with { type: 'json' };
import level11 from './level11.json' with { type: 'json' };
import level12 from './level12.json' with { type: 'json' };

export const LEVELS = [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10, level11, level12];

export function getLevel(id) {
  return LEVELS.find((l) => l.levelId === id) || null;
}
