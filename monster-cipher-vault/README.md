# 怪兽密码箱 (Monster Cipher Vault)

6-10 岁儿童的回合制演绎推理游戏（童趣版 Mastermind）。纯 DOM + CSS 实现，无任何构建步骤与外部素材依赖。

## 运行
- 直接双击打开 `src/index.html` 即可（经典 `<script>` 加载，`file://` 下也能运行）。
- 或起一个静态服务器：`npx serve src`

## 测试
```bash
npm install            # 仅安装 jsdom（e2e 用）
npm test               # M1：evaluateGuess 两遍扫描法 + 密码生成/星级/道具/玩具抽取（28 条）
npm run test:e2e       # jsdom 真实加载 index.html 模拟点击：提交 → 线索灯 → 胜利/失败/重试 → 刷新恢复（84 条）
```
也可以在浏览器打开 `src/test.html` 查看单元测试结果。

> 关于 GDD 6.1 第 4 条：表格写的期望 `{exact:0, partial:3}` 对 `['star','star','moon']` / `['moon','star','star']` 不可能成立（第 2 位两边都是 star，必为 exact）。测试按 GDD 第 6 节算法修正为 `{exact:1, partial:2}`，并另加一条真正"全部错位"的用例保留原意。

## 目录
- `docs/GDD.md` — 完整游戏设计文档
- `src/index.html` — 入口
- `src/css/style.css` — 样式（调色板严格来自 GDD 9.2，宝箱 CSS 3D 开盖、怪兽动画、线索灯形状）
- `src/js/engine.js` — 纯逻辑：evaluateGuess、generateSecret、星级、道具、玩具抽取（浏览器 / Node 通用）
- `src/js/data.js` — 图案 SVG（形状+颜色双编码）、4 种模式、4 只怪兽、24 个玩具、成就
- `src/js/app.js` — 主程序：状态机、渲染、提交与线索灯动画、草稿标记、道具、存档
- `src/js/storage.js` — localStorage 封装（`mcv.progress / museum / achievements / session / settings`）
- `src/js/audio.js` — Web Audio 合成音效
- `tests/` — 单元测试、e2e 测试、`shot.html` 截图辅助页

## 截图（视觉自检）
```bash
FF=/Applications/Firefox.app/Contents/MacOS/firefox
"$FF" --headless --profile /tmp/ffprof --window-size=480,1000 --screenshot /tmp/home.png "file://$PWD/src/index.html"
# 各状态：state=game|lost|museum|rules|game3d，mode=apprentice|detective|master|endless；no3d=1 强制 DOM 版；noanim=1 关闭动画；copy3d=1 把 WebGL 画面复制到 2D canvas（headless 不合成 WebGL）
"$FF" --headless --profile /tmp/ffprof --window-size=480,1000 --screenshot /tmp/game3d.png "file://$PWD/tests/shot.html?state=game3d&mode=master&copy3d=1"
```

## 已实现（M1–M6）
- M1 `evaluateGuess` 两遍扫描法 + 7 条 GDD 用例（含重复图案边界）
- M2 密码生成（允许重复时同图案最多 2 次）、插槽输入、提交、拉杆动画、线索灯先绿后黄再灰逐个点亮（120ms）
- M3 四种难度配置、每模式 10 箱、大宝箱必出稀有以上、通关解锁下一模式
- M4 草稿三态标记（右键 / 长按 0.3s / 标记模式）、放大镜与排除笔
- M5 失败揭晓、同密码重试（保留密码与标记，最多 2 次）、对局实时存档与刷新恢复、图鉴（稀有度、翻卡、套系解锁怪兽皮肤）、成就、全灰行自动建议排除、卡关提示
- M6 怪兽人格化动画与台词（每只 ≥6 条）、CSS 3D 开盖 + 金光 + DOM 撒花、Web Audio 音效、`prefers-reduced-motion` 支持
- 每日谜题（8.4）：按本地日期播种（`engine.dailySecret`），同一天所有玩家同一个密码；侦探难度、不消耗道具、不计进度/不发玩具；`mcv.daily.<YYYY-MM-DD>` 记录完成，自动计算连续天数并展示侦探徽章
- 双人同屏（8.5）：任意已解锁模式下两位玩家轮流猜测同一密码，各自计次（一方用完后回合自动留在另一方），线索灯对双方公开，历史行带玩家标签，谁先猜中谁获得玩具；双方都用完才揭晓并可同密码重试
- 规则页动画示例（4.3）：用一组示例密码/猜测循环演示“先绿后黄再灰”，强调灯不对应位置
- PC 键盘操作：数字键 1-6 放图案（标记模式下为打标记）、Backspace 撤销、Enter 提交、Esc 关闭弹窗
- 无障碍：线索结果通过 `aria-live` 播报；可点击元素 ≥ 48px
- 怪兽待机台词：对局中每 14-22 秒随机说一句（忙碌/弹窗时不打扰）
- 图鉴页显示每日谜题连续天数徽章

- Three.js 3D 增强（10.3）：`src/js/scene3d.js`。WebGL 可用时按需从 CDN 懒加载 Three.js（r128），只替换主视觉区的宝箱与怪兽（盒体 + 铰链分组开盖 60°、球体/圆柱/锥体拼装怪兽、暖色点光开箱时变亮形成金光、20 个粒子撒花、可拖动旋转、像素比上限 1.5）；插槽/键盘/历史仍为 DOM 叠加。顶栏可一键切回 2D（`mcv.settings.use3d`）；不支持 WebGL、离线或初始化出错时自动回退到 DOM 版本，游戏逻辑完全不受影响。

## 说明
- 唯一的外部依赖是 Three.js CDN 脚本（可选增强，GDD 10.3 指定），美术与音效仍全部为内联 SVG / Web Audio 合成。
