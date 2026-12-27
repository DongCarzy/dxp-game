# AGENTS.md — 给 AI 编程助手 / 新接手者的项目指南

本项目是「DXP 游戏盒」:一款面向 6–10 岁儿童的**安卓 App**(Capacitor 壳 + 三款 HTML/Canvas 游戏)+ 一套自托管的 APK 分发与自动更新方案。

**产品形态只有安卓 App,没有 Web 版。** 服务器只负责提供 APK 下载、版本清单和一个手机安装页。

> 请先通读本文件再动手。本项目有很多"看起来能跑、实际在手机上会坏"的坑,都记录在 §8。

## ⛔ 发版规则(最重要)

- **不要主动发版。** 改完代码只需:运行测试 → 提交 → 推送。**只有用户明确说"发版/发布/打包"时才执行 `./deploy.sh`**,不要因为"改完了"就顺手发一版。
- 发版前确认用户是否要升版本号;`NOTES` 由用户决定或根据改动概括后告知用户。
- 未经指示不要修改 `versionCode / versionName`。

---

## 1. 目录结构

```
games/
├── AGENTS.md                      ← 本文件
├── deploy.sh                      ← 一键发布(构建 APK → 清单/安装页 → 上传 → 复制 APK 到桌面)
├── .agents/skills/                ← 项目级 Agent Skills(游戏开发路由 / HTML5 游戏闭环 / UI-UX 设计,见 §10)
├── deploy/
│   ├── deploy.sh                  ← 上传 deploy/site/ + Nginx 配置 + 健康检查
│   ├── publish-apk.sh             ← 生成 deploy/site/:downloads/*.apk、update/latest.json、安装页 index.html
│   ├── nginx.conf                 ← 站点配置(端口占位符 __PORT__,由部署脚本替换;只提供安装页/下载/清单)
│   └── site/                      ← 发布产物(已 gitignore,不要提交)
├── app/                           ← Capacitor 安卓壳
│   ├── home/index.html            ← 游戏盒首页(三个游戏入口 + App 版本/更新提示)
│   ├── home/update.js             ← App 自更新逻辑(仅 App 内生效)
│   ├── www/                       ← 打进 APK 的静态文件(由 scripts/sync-games.sh 生成)
│   ├── scripts/sync-games.sh      ← 把三个游戏同步到 www/(★ 任何会改 www 的操作都先跑它)
│   ├── scripts/package-apk.sh     ← 构建后把 APK 复制为 dist/dxp-game-box-v<版本>-<code>.apk
│   ├── capacitor.config.json      ← appId / appName / androidScheme
│   └── android/                   ← 原生工程
│       └── app/src/main/java/com/dongcarzy/dxpgame/
│           ├── MainActivity.java  ← 注册 AppUpdatePlugin
│           └── AppUpdatePlugin.java ← 自更新原生插件(检查版本 / 下载 / 校验 / 调起安装器)
├── light-prism-mage/              ← 光影魔法师(Canvas,ES 模块)
├── monster-cipher-vault/          ← 怪兽密码箱(DOM + 可选 three.js 3D)
├── little-burger-factory/         ← 小小汉堡工厂(DOM)
└── <游戏>/docs/GDD.md              ← 三款游戏各自的设计文档(机制约定、关卡表)
```

三个游戏**独立可运行**,不依赖 app/;app/ 通过同步脚本把它们打包。改游戏代码请改游戏目录下的源码,**不要直接改 `app/www/`**(会被下一次同步覆盖)。

---

## 2. 本地运行与测试

| 游戏 | 本地运行 | 测试 |
|---|---|---|
| 光影魔法师 | `cd light-prism-mage && python3 -m http.server 8000`(需 http,ES 模块不能用 file://) | `node test/selftest.mjs` |
| 怪兽密码箱 | `cd monster-cipher-vault && npx serve .` 或任意静态服务器 | `npm test`(单元)/ `npm run test:e2e` |
| 小小汉堡工厂 | `cd little-burger-factory && npm start` | `npm test` |

调试参数(光影魔法师):`index.html?level=13` 直接进关,`?level=13&solve=1` 自动摆出官方解法。

**提交前三个游戏的测试都要跑一遍。** 光影魔法师的测试会验证每一关:空布局不能过关、官方解法 2 秒内全部开花、解法元件数 ≤ `starParts`、元件在背包内、可通过真实拖拽交互摆出。

改游戏或界面之前,先按 §10 的规则加载本项目 `.agents/skills/` 下的对应 Skill,再动手。

---

## 3. 改完游戏后如何生效

```bash
bash app/scripts/sync-games.sh     # 同步到 app/www(光影的关卡 JSON 也会在这一步编译)
```

`sync-games.sh` 做的事:
- 光影魔法师:先 `node scripts/build-levels.mjs` 把 `src/levels/level*.json` 编译成 `src/levels/data.js`,再复制 `index.html + src/`
- 怪兽密码箱:复制整个 `src/`(含 `src/vendor/three.min.js`)
- 小小汉堡工厂:复制 `index.html + src/`
- 首页:复制 `home/index.html → www/index.html`、`home/update.js → www/update.js`

---

## 4. 发布流程

### 4.1 发布新版 App(仅在用户明确要求发版时执行)

```bash
# 1. 改版本号(两处)
#    app/android/app/build.gradle   versionCode / versionName(versionCode 必须递增!)
#    app/package.json               version
# 2. 一条命令
NOTES="这次更新了什么" ./deploy.sh
```

`./deploy.sh` 会:检查服务器上的版本号是否已经 ≥ 本地(防止发了新包用户却收不到更新提示)→ 构建 APK → 打包到 `app/dist/` → 生成版本清单和安装页 → 上传 → 健康检查 → 把 APK 复制到桌面(`COPY_TO_DESKTOP=0` 可关闭)。

### 4.2 其他模式

| 命令 | 用途 |
|---|---|
| `./deploy.sh --no-build` | 不重新构建,用 dist/ 里已有的 APK 重新发布 |
| `./deploy.sh --force` | 跳过版本号检查(仅在服务器上的版本还没人安装时使用) |

### 4.3 服务器信息

- 地址:`deploy@8.146.206.196`(阿里云 Ubuntu 20.04,SSH 免密,sudo 免密)
- 站点目录:`/opt/dxp-games/www/`(只有 `index.html` 安装页、`downloads/`、`update/`),Nginx 配置软链到 `/opt/dxp-games/nginx.conf`
- 对外端口:**8080**(80/443 需域名备案,已被风控,不要改回)
- 公开地址:`http://8.146.206.196:8080/`(手机安装页);APK 下载 `/downloads/<file>.apk`;版本清单 `/update/latest.json`
- 改端口:`NGINX_PORT=9000 ./deploy.sh`,并同步修改 `app/home/update.js` 的 `UPDATE_BASE` 和 `deploy/publish-apk.sh` 的 `PUBLIC_BASE`,再到阿里云安全组放行新端口

### 4.4 首次安装

手机浏览器打开 `http://8.146.206.196:8080/`,点「下载安装」;或把桌面的 APK 传到手机安装。之后用户只需打开 App 即可自动更新。

---

## 5. App 自更新机制

- 服务器上的 `/update/latest.json` 记录 `versionCode / versionName / url / sha256 / notes`
- App 启动 1.5 秒后首页拉取清单,`versionCode` 更大就显示「发现新版本」;底部始终显示当前版本与状态(已是最新 / 有新版本 / 暂无法检查),可点「检查更新」手动触发
- 下载由原生插件完成(带进度、校验 sha256),首次需用户允许「安装未知应用」
- **版本判定只看 `versionCode`**,所以每次发新版必须递增它

---

## 6. 光影魔法师:关卡(共 100 关)

关卡分两类:**1–24 关为手工设计**,**25–100 关由 `scripts/generate-levels.mjs` 生成**。选关菜单按章分页(25 章 × 4 关),章节名在 `src/levels/index.js` 的 `CHAPTERS`。

### 6.1 手工加关卡

1. 复制一份 `src/levels/levelN.json`,改 `levelId`、`title`、`chapter`,按 GDD §11 的结构写 `emitters / targets / walls / inventory / starParts / hints / solution`
2. **必须写 `solution`**(官方解法),否则测试不通过;`starParts` ≥ 解法元件数
3. 运行 `node test/selftest.mjs`,新关卡会自动纳入验证
4. 选关菜单按 `chapter` 分页,每章 4 关;章节名在 `src/levels/index.js` 的 `CHAPTERS`
5. 同步到 `docs/GDD.md` 第 9 节的关卡表

### 6.2 重新生成 25–100 关

```bash
cd light-prism-mage
node scripts/generate-levels.mjs 25 100     # 可指定区间,如 60 72
node scripts/build-levels.mjs              # 编译为 data.js
node test/selftest.mjs                     # 必须全部通过
```
生成器内置引擎验证,不通过的关卡会自动换参数重试;生成后请检查标题无重复、每章平均元件数大致递增。改了生成规则后要整段重新生成(分开生成会导致标题重复)。

角度约定:光源 `angle` 0° 向右、90° 向下;镜子 45° 把向右的光折向**下**,135° 折向**上**;分光镜固定为左上→右下对角线,穿透 + 反射;颜色按位或(红 1、绿 2、蓝 4);花朵判定是 `receivedColor === requiredColor`(**精确相等**,多一种颜色都不行)。

---

## 7. 代码约定

- 所有游戏面向安卓手机横屏;光影魔法师画布固定 1280×720 逻辑坐标后整体缩放,新 UI 元素请按这个坐标系布局,并确认在 844×390(手机横屏)下不重叠
- 三个游戏的入口页末尾都有一段「🏠 首页」脚本:只在 App 内(`Capacitor.isNativePlatform()`)显示,链接为相对路径 `../../index.html`。新加游戏时照抄,并把入口加到 `app/home/index.html`
- 不要把 APK、`app/dist/`、`app/www/games/`、`deploy/site/` 提交到 git(已 gitignore)
- 提交信息用中文,前缀 `feat / fix / ui / docs`
- 用户的沟通语言是中文
- 分享码 / 分享链接与自由创造(沙盒)模式已移除,不要再加回;相关测试已一并删除

---

## 8. 已踩过的坑(务必避免)

### 8.1 安卓 WebView 版本可能很旧
Capacitor 用的是手机系统 WebView,不能假设是最新 Chrome。**不要用 `import x from './x.json' with { type: 'json' }`**(Chrome 123+ 才支持,旧 WebView 直接白屏)——光影魔法师已改为编译成 `data.js`。同理慎用其他新语法。

### 8.2 Capacitor 7 的安卓运行时没有 `registerPlugin`
`window.Capacitor.registerPlugin(...)` 只存在于 `@capacitor/core` 的 JS 库里;App 内注入的运行时只有 `Capacitor.nativePromise(pluginName, method, options)` 和 `Capacitor.addListener(pluginName, event, cb)`。调用原生插件请用这两个,参考 `app/home/update.js`。

### 8.3 App 内 `document.referrer` 为空
App 内页面由 Capacitor 本地服务器拦截加载,`document.referrer` 不可靠。判断"是否在 App 内"请用 `window.Capacitor && Capacitor.isNativePlatform()`(Capacitor 运行时会注入到所有 `.html` 页面),参考游戏入口页的首页按钮脚本。

### 8.4 不要把发布产物放进 `app/www/`
`cap sync` 会把 `www/` 整个打进 APK。曾有旧 APK 被打进新 APK(体积翻倍)。APK 发布产物固定放 `deploy/site/`。

### 8.5 增量打包会在 APK 里留空洞
gradle 在旧 APK 上增量更新时,删除的条目会留下未压缩的空洞。`npm run build` 已包含"构建前删除旧输出 APK",不要去掉。

### 8.6 国内服务器不能直接用 Docker Hub / 80 端口
服务器拉不到 Docker Hub 镜像,Nginx 用 apt 安装;80/443 被备案风控,使用 8080。

### 8.7 儿童向交互要求
任何会打断孩子的弹窗都要谨慎;错误要尽量显示在页面上(如首页底部的更新状态),而不是静默失败;不要引入时间压力。

### 8.8 调试 App 页面的方法
手机 USB 连电脑,Chrome 打开 `chrome://inspect`,可以看到 WebView 的控制台报错。电脑上可用 Firefox 无头模式截图验证布局:`firefox --headless --screenshot out.png --window-size=844,390 <url>`。

---

## 9. 发布检查清单(用户要求发版时才用)

- [ ] 三个游戏测试通过
- [ ] `versionCode` 已递增,`versionName` / `package.json` 版本已更新
- [ ] `NOTES` 写了用户能看懂的更新说明
- [ ] `./deploy.sh` 输出「公网访问正常」「服务器内部检查通过」,桌面已出现新 APK
- [ ] 手机上首页底部版本号正确、能提示更新
- [ ] 代码已提交并推送

---

## 10. 项目内 Agent Skills 路由规则

Skill 全部安装在**项目目录** `.agents/skills/` 下(来源与版本见 `.agents/skills/README.md`),没有全局安装。Pi 会自动发现这些 Skill,也可用 `/skill:<name>` 强制加载。

| 任务类型 | 优先加载(路径相对 `.agents/skills/`) | 要点 |
|---|---|---|
| 游戏开发、新增玩法、关卡设计、物理/渲染逻辑、性能、试玩测试 | 1. `awesome-gamedev-agent-skills/router/SKILL.md`(路由,按它的指引再打开具体技能) 2. `html5-gamedev/game-dev/SKILL.md` | 路由后常用:`web-game-playtest`(浏览器真实输入试玩)、`level-design`、`game-feel`、`game-ui-ux`、`puzzle`、`physics-tuning`、`performance-optimization`、`game-visuals`。遵循 game-dev 的「一个模块一个模块地做 → 每个模块都在浏览器里验证过再算完成」闭环;本项目已有三款游戏,属于 game-dev Phase 0 的「已存在项目」情形,**不要**用它的脚手架覆盖现有代码 |
| 前端界面、按钮、弹窗、菜单、视觉风格、可访问性 | `ui-ux-pro-max-skill/ui-ux-pro-max/SKILL.md`(需要时再配合 `design-system`、`ui-styling`、`brand`) | 用它自带的本地检索:`python3 .agents/skills/ui-ux-pro-max-skill/ui-ux-pro-max/scripts/search.py "<关键词>" --domain style`;儿童游戏优先选 **Claymorphism / Memphis Design / Aurora UI** 等柔和、圆润、多彩的风格 |

冲突处理:上游 Skill 是通用建议,若与本文档冲突(§7 代码约定、§8 的坑、§8.7 儿童向交互、不引入时间压力、旧版 WebView 兼容),**以本文档为准**。不要为了用某个 Skill 而安装全局插件、修改用户主目录或引入新的框架依赖。
