# 小小汉堡工厂 (Little Burger Factory)

6-10 岁儿童的 2D 网格自动化流水线解谜游戏。零依赖：HTML5 Canvas + 原生 ES Modules，Node 内置测试。

## 运行

```bash
npm run dev        # http://localhost:5173
npm test           # 核心算法自检（node --test）
```

调试：`http://localhost:5173/#level=4` 直接进关；`dev/preview.html?level=5&solve=1&ticks=12` 用参考布局跑到第 N Tick。

## 目录

```
index.html              页面骨架
src/core/constants.js   方向、Tick、多重集合工具
src/core/parts.js       零件目录、配方表、零件运行时字段
src/core/levels.js      关卡 JSON（前 5 关）
src/core/engine.js      确定性 Tick 引擎 + 布局编辑 + 星级（纯逻辑，无 DOM）
src/render/art.js       调色板与矢量绘制（零件 / 食材 / 顾客怪兽）
src/render/renderer.js  Canvas 渲染：Tick 间插值、粒子、堵塞气泡、幽灵预览（顶视）
src/render/iso.js       等距 2.5D 投影：菱形地砖、零件挤出、按 (x+y) 排序遮挡
src/ui/app.js           控制器：工具栏、输入（拖拽铺带/旋转/长按删除）、Tick 循环、存档
src/audio/sfx.js        Web Audio 合成音效
tests/                  node:test 自检 + 参考布局
scripts/serve.js        静态服务器
```

## 核心算法（GDD 5.3，必须先自检）

`engine.step()` 严格七步：收集意图 → 冲突检测 → 同时提交 → 加工结算 → 分流/合流 → 组装机结算 → 堵塞计数 → 判定 VICTORY/STALLED。

- **确定性**：零件按行优先顺序遍历，无随机、无时间依赖；`tests/engine.test.js` 验证同一布局运行 3 次轨迹完全一致。
- **冲突**：两个物品抢同一网格格/十字通道 → 都停留并 `blocked+1`（测试用"两面包同时进同一格"验证）。带接收缓冲的机器（烤炉/切片机/组装机/合流器…）按 GDD 不参与"都停留"，而是按确定顺序填满容量。链式移动 A→B→C 在同一 Tick 完成。
- **组装机**：配方按多重集合匹配（顺序无关）；只认本关订单中的配方（否则单个面包会立刻合成"面包"而无法等待肉饼）。暂存最多 3 个物品，一个已合成的堆叠算 1 层、合成时展平——这样 4 层以上的配方通过"两级组装"实现。拒绝 `burnt`（弹回销毁）；停留超过 2 Tick 未成配方 → 奇怪的三明治。
- **原料预算**：spawner 产满 `budget` 停止；预算耗尽且未达标 → `STALLED`（软性停机，回 EDIT，布局保留）。另加两条防呆：预算尚有但全场连续 8 Tick 无任何移动（死路/对峙）也软性停机，提示"流水线堵住啦"。
- **星级**：1 星过关；2 星零件数 ≤ `starParts`；3 星"浪费食材"（被出货口拒绝 / 进垃圾桶 / 被组装机弹回）≤ floor(所需 × (starRatio−1))。GDD 原文"消耗 ≤ count×1.2"在原料口持续吐料时无法达成（第 5 个面包送达前第 6、7 个已经产出），故按"浪费"计算，保留 1.2 倍的精神。

## 里程碑状态

- [x] M1 网格 + 放置/旋转/删除 + 幽灵预览 + 撤销重做（30 步）
- [x] M2 Tick 引擎 + 传送带 + 冲突检测 + 插值动画 + 堵塞感叹号
- [x] M3 烤炉、切片机、组装机、出货口判定、EDIT/RUNNING/VICTORY/STALLED 流转
- [x] M4 前 5 关、订单栏、星级、原料预算与软性停机
- [x] M5 merger / crossing / sauce / splitter + 后 7 关（12 关均有参考解，`npm test` 覆盖）
- [x] M6 等距 2.5D 渲染层（工具栏 "2.5D" 切换，只换投影，引擎不变）、Web Audio 音效

## 关卡设计备忘（后 7 关）

- 4 层以上的配方通过"两级组装"实现：芝士番茄堡 = 经典汉堡 + 芝士 + 番茄片；至尊汉堡 = 生菜汉堡 → 酱料机 → + 芝士 + 番茄片。关卡用 `recipes` 字段声明组装机认识的中间配方。
- 组装机 3 个槽位 + 2 Tick 超时，意味着 3 条线汇入一台组装机时，到达节拍必须"两同一后一"。原料口支持 `interval` 与 `delay`（首次产料延迟），`dev/try.mjs <id> --trace` 可逐 Tick 查看组装机状态。

设计文档：`docs/GDD.md`
