# 项目级 Agent Skills

本目录下的所有 Skill 都**只安装在本项目内**（未写入 `~/.agents`、`~/.claude`、`~/.cursor` 等全局目录）。
Pi 会递归扫描 `.agents/skills/` 下任何含 `SKILL.md` 的目录；其他 Agent（Claude Code / Cursor / Codex）同样支持该位置。

| 目录 | 来源仓库 | 上游 commit | 内容 |
|---|---|---|---|
| `awesome-gamedev-agent-skills/` | https://github.com/gamedev-skills/awesome-gamedev-agent-skills | `2edd54a` (2026-12-21) | 路由 skill `router/` + 82 个游戏开发技能（引擎 / 学科 / 类型 / 工作流），按官方建议扁平放在同一目录 |
| `html5-gamedev/game-dev/` | https://github.com/Sudhanshu5669/Html5-Gamedev-Skill | `f547b80` (2026-08-23) | HTML5 2D 网页游戏「分模块构建 → 浏览器验证 → 试玩」闭环 |
| `ui-ux-pro-max-skill/` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | `6232af2` (2026-12-27) | `ui-ux-pro-max` 主 skill 及其 6 个配套 skill（`design` / `design-system` / `ui-styling` / `brand` / `banner-design` / `slides`） |

安装时已移除各仓库的 `.git`，不会干扰本项目的 Git 管理。更新方式：重新 `git clone` 上游仓库，用对应目录覆盖即可。

## 路由约定（详见根目录 `AGENTS.md` §10）

- 游戏开发 / 关卡设计 / 物理渲染 / 试玩测试 → 先读 `awesome-gamedev-agent-skills/router/SKILL.md`，由它指向具体技能；本项目是 HTML5 Canvas / DOM 游戏，常用 `web-game-playtest`、`level-design`、`game-feel`、`game-ui-ux`、`puzzle`、`physics-tuning`、`performance-optimization`，并遵循 `html5-gamedev/game-dev` 的分模块验证闭环。
- 前端界面 / 按钮 / 弹窗 / 视觉风格 → `ui-ux-pro-max-skill/ui-ux-pro-max/SKILL.md`（本地检索工具 `python3 scripts/search.py "<关键词>" --domain style`，儿童游戏优先 Claymorphism / Memphis Design / Aurora UI）。

## 注意

- 上游技能中的脚本/资源一律用**相对于 skill 目录**的路径引用，运行时请用 skill 目录的绝对路径（见各 `SKILL.md` 说明）。
- 上游 skill 里的通用建议若与本项目 `AGENTS.md` 冲突（如旧版 WebView 兼容、儿童向交互、不引入时间压力），以本项目 `AGENTS.md` 为准。
