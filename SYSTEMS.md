# SYSTEMS.md — 重构系统清单（活文档）

状态：`pending` / `building` / `testing` / `done`。按顺序一次只做一个；每个系统在浏览器里验证通过并提交后才能开始下一个。

| # | 系统 | 范围 | 状态 | 验证方式 / 备注 |
|---|---|---|---|---|
| 1 | 共享层 `shared/` | `tokens.css` `themes.css` `ui.css` `icons.js` `home-button.js`；`sync-games.sh` 复制到 `www/shared/` | done | 新建 `shared/preview.html` 展示所有原语；Firefox 无头截图 844×390 检查触控尺寸与对比度 |
| 2 | 首页重构 | 横屏三卡并排、SVG 图标、Claymorphism 卡片与更新条、接入 `home-button.js` 风格 | done | 844×390 截图三卡完整可见；更新条显示/隐藏逻辑不变 |
| 3 | 光影魔法师：屏幕栈 + 去重 | 删除 `main.js` 重复定义；`screen`+布尔 → `ScreenStack`（menu / play / 叠层 guide / hint / complete）；HUD 事件化 | done | `node test/selftest.mjs` 通过（含屏幕栈语义测试）；`?level=3` 各叠层截图验证。HUD 事件化不适用于 Canvas 立即模式绘制，改为按需重绘留待系统 4 |
| 4 | 光影魔法师：UI 令牌化 | Canvas 按钮颜色/圆角/阴影从令牌读取；夜晚主题 | pending | 选关页 + 游戏页截图，与 shared 预览风格一致 |
| 5 | 怪兽密码箱：横屏布局 + 图标 | 两栏布局（舞台 / 控制区）；emoji → SVG 图标 | pending | `npm test` 通过；844×390 截图无空白大区 |
| 6 | 怪兽密码箱：模块拆分 | 1556 行 IIFE → `state.js` `screens/home.js` `screens/game.js` `screens/museum.js` `ui/*.js` | pending | `npm test` + `npm run test:e2e` 通过 |
| 7 | 小小汉堡工厂：UI 令牌化 | 选关页、工具栏、HUD 改用 shared 原语；Unicode 符号 → SVG | pending | `npm test` 通过；844×390 截图 |
| 8 | 全量回归 + 试玩 | 三款游戏 + 首页在 844×390 与 1280×720 下完整走一遍 | pending | `web-game-playtest` 流程：真实输入 → 截图 → 控制台无报错 → 记录到 `PLAYTEST.md` |
