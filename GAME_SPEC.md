# GAME_SPEC.md — DXP 游戏盒重构规格（活文档）

> 由 `game-dev` / `game-ui-ux` / `ui-ux-pro-max` 三个 Skill 驱动的架构与 UI 重构。
> 本文件是本次重构的**事实来源**；扩大范围前先改这里再动代码。

## 1. 产品定义（不变）

- **产品**：面向 **6–10 岁儿童**的安卓 App（Capacitor 壳），内含三款横屏益智游戏 + 一个游戏盒首页。
- **类型**：益智解谜（Puzzle）。三款分别是光学光线解谜（光影魔法师）、逻辑推理（怪兽密码箱）、流水线搭建（小小汉堡工厂）。
- **平台**：安卓手机横屏（844×390 为基准视口），触屏为主；桌面浏览器仅用于开发调试。
- **约束（来自 AGENTS.md）**：旧版 WebView 兼容、无网络字体、无时间压力、尽量不用打断式弹窗、错误显示在页面上。
- **美术方向**：程序化绘制 / 内联 SVG（不引入位图资源与外部框架）。

## 2. 现状审计（2026-12-27，重构前）

| 维度 | 光影魔法师 | 怪兽密码箱 | 小小汉堡工厂 | 首页 |
|---|---|---|---|---|
| 渲染 | Canvas 1280×720 letterbox | 纯 DOM + innerHTML 字符串 | DOM 壳 + Canvas 棋盘 | DOM |
| 视觉身份 | 深夜森林（深蓝 + 羊皮纸） | 奶油 + 木色（暖） | 奶油 + 木色（另一套变量名） | 粉彩渐变 |
| 屏幕管理 | `screen` 字符串 + `colorGuideOpen`/`hintPanelOpen` 布尔 | 整屏 innerHTML 重绘 | 单页 + modal | 单页 |
| 状态/存储 | `App` 类，`localStorage` 按关卡 | 1556 行 IIFE，模块级 `state`，`mcv.` 前缀 | `App` 类（引擎与 DOM 耦合），`lbf.` 前缀 | `update.js` |
| 图标 | Canvas 手绘 | **Emoji 当图标**（✏️🔍🖍️❌✅） | Unicode 符号（↶↷⟳▶） | Emoji（🎮🌈👻🍔） |
| 横屏利用 | 好（letterbox） | **差**：竖向 390px 居中列，两侧空白 55% | 中：选关页需滚动 | **差**：第三张卡片被截断 |
| 代码异味 | `main.js` 中 `startLevel/applySkin/setSkin` **重复定义两次** | 单文件 90 个函数 | `App` 类混合引擎胶水与视图 | 首页按钮脚本在 3 个入口各复制一份并硬编码样式 |

**核心问题**：三款游戏 + 首页 = 四套互不一致的 UI 语言，且没有共享层；每款游戏各自手写按钮/弹窗/提示/选关/HUD。

## 3. 目标架构

```
games/
├── shared/                      ← 新增:跨游戏共享层(纯 CSS + 少量 JS,无依赖)
│   ├── tokens.css               ← 设计令牌:颜色 / 间距 / 圆角 / 阴影 / 字号(Claymorphism 语法)
│   ├── themes.css               ← 主题覆盖:light(默认暖奶油)/ night(光影魔法师深色)
│   ├── ui.css                   ← UI 原语:.btn .card .modal .toast .hud .chip .stars ...
│   ├── icons.js                 ← 内联 SVG 图标(home/back/sound/undo/redo/hint/star/lock/close...)
│   └── home-button.js           ← 统一的「🏠 首页」按钮(替换 3 份内联脚本)
├── app/scripts/sync-games.sh    ← 新增:把 shared/ 复制到 www/shared/
└── <三款游戏>/                   ← 各自保留业务逻辑,UI 层改用 shared 令牌与原语
```

原则：
1. **一种语法，各自气质**：所有界面共用 Claymorphism 语法（3–4px 描边、内外双阴影、16–24px 圆角、软按压 200ms、48px 触控目标、SVG 图标）；每款游戏通过主题令牌保留自己的色彩身份（光影魔法师 = 夜晚森林，其余 = 暖奶油 + 奖励金）。
2. **屏幕 = 栈**（`game-ui-ux` 模式 6）：弹层 push/pop，只有栈顶接收输入，关闭后焦点回到下层；取代散落的布尔开关。
3. **HUD 事件驱动**：状态变化 → 事件 → HUD 更新，不在每帧轮询。
4. **渐进式**：不改玩法逻辑、不改关卡数据、不引入构建步骤；每个系统独立验证并提交。
5. **儿童向**（`ui-ux-pro-max` Kids Learning + AGENTS §8.7）：大按钮、高对比、无 emoji 图标、错误就地提示、无倒计时。

## 4. 设计系统（来自 `ui-ux-pro-max` 检索结果）

- **产品类型**：Kids Learning → 主风格 **Claymorphism** + Vibrant & Block-based。
- **配色**：明亮主色 + 儿童安全粉彩 + 奖励金。沿用现有品牌色：奶油底 `#FFF7ED`、奖励金 `#F59E0B`、墨色文字 `#431407`；夜晚主题保留光影魔法师现有深蓝底。
- **字体**：系统字体栈（PingFang SC / Microsoft YaHei / ui-rounded），**不**加载 Google Fonts（离线、国内）。
- **动效**：标准级别（按压回弹 200ms ease-out、列表交错 300–450ms），尊重 `prefers-reduced-motion`。
- **触控**：Android 48px 最小目标，相邻目标 ≥ 8px 间距。
- **禁止**：emoji 当图标、仅靠 hover、文字对比 < 4.5:1、禁用缩放以外的方式压缩布局。
