---
name: book-quality-diagrams
description: Generate publication-grade 2D vector SVG diagrams and convert them to crisp 2x Retina PNGs for Markdown documentation. Always use this skill whenever creating or upgrading architecture diagrams, flowcharts, state machines, sequence diagrams, decision trees, or quantitative charts in Markdown files instead of leaving raw Mermaid blocks. 中文文档中的架构图、流程图、时序图、决策树或数据图表同样适用。
---

# Book-Quality Diagrams

目标：Markdown 文档中的图必须像正式出版物——二维布局、中文不溢出、无碰撞、2x 清晰 PNG，并保留可编辑的 SVG 源文件。

## 何时使用

- 新建或重写文档里的架构图、流程图、状态机、时序图、决策树、柱状图、折线图。
- 文档里还有 ` ```mermaid ` / ` ```xychart-beta ` 源码块，需要替换成图片。
- 图被指出"挤压、文字溢出、连线穿过卡片、模糊"。

不适用：纯截图、照片、简单表格（表格用 Markdown 表格）。

## 硬性排版规范

1. **单屏画布**：宽 1120–1200px，高 460–620px，宽高比 1.8–2.5。禁止又窄又高的长条。
2. **二维空间布局**：至少两行或有左右分栏；优先 S 形 2×3 网格、左右双列、分层堆叠、瀑布式跨距。禁止一条直线串 5 个以上盒子。
3. **显式中文换行**：所有文案用数组逐行给出（如 `['第一行', '第二行']`），不依赖自动换行。字号阶梯：标题 18.5px / 分组 pill 13px / 卡片标题 14.5px / 卡片副文 12.5px / 连线标签 12px。
4. **无碰撞**：连线不穿卡片，绕行保持 16–24px 间距；图例在绘图区上方（`y=78` 附近），不压数据；文字不压线、不互相重叠。
5. **配色**：统一用 `TONES`（blue / indigo / green / amber / rose / navy / slate），一张图不超过 4 个语义色。

## 工作流程（OpenCode）

工具映射：写文件用 `write`，跑命令用 `bash`，看图用 `read`（直接读取 PNG 文件路径）。

### 1. 规划与去重
先读目标文档，列出已有图与编号（`图 X-Y`）。同主题已存在就升级旧图，不重复新建。确定每张图的语义色、分组、阅读顺序。

### 2. 生成 SVG
用本技能的 `svg_kit.mjs` / `chart_kit.mjs`，**绝对路径 import**：

```js
import { createCanvas, card, arrow } from '<SKILL_BASE>/scripts/svg_kit.mjs'
```

`<SKILL_BASE>` 是技能加载后给出的 base directory，直接用它，不要硬编码路径。API 速查见 `references/kit-api.md`。

把生成器脚本写到项目临时位置（如 `scripts/diagrams/01-flow.mjs`），运行 `node` 输出 SVG 到文档旁的 `assets/diagrams/`，命名 `NN-MM-kebab-name.svg`（NN=章号，MM=图序号）。

### 3. 导出 2x PNG

```bash
node "<SKILL_BASE>/scripts/svg_to_png.mjs" <docs>/assets/diagrams --scale=2
```

- 必须 `--scale=2`：像素尺寸是 SVG 的 2 倍（如 1180×560 → 2360×1120）。
- 默认输出到 SVG 同目录；用 `--out=<dir>` 可改。
- 报错找不到浏览器时，用 `--chrome=<path>` 或设置 `CHROME_PATH`。

### 4. 逐张视觉验收（不可跳过）
用 `read` 打开每个 PNG，检查：文字有无溢出/截断、连线是否穿卡片、标签是否压线、分组是否清楚、留白是否均匀、中文是否乱码。发现问题改 SVG 后重新导出，直到全部通过。

### 5. 嵌入 Markdown

```markdown
![中文标题](./assets/diagrams/01-01-example.png)

> **图 1-1**：*标题* ｜ [查看矢量原图 SVG](./assets/diagrams/01-01-example.svg)
```

- 图片路径相对当前文档；编号与正文引用一致。
- 保留 SVG 链接，便于后续修改；PNG 是交付物，SVG 是源文件。

### 6. 链接与规范校验

```bash
node "<SKILL_BASE>/scripts/check_doc_links.mjs" <doc.md> [--strict]
```

检查：图片/SVG 链接存在且非空、无残留 Mermaid、PNG 尺寸可读、重复引用、孤儿文件（按项目内全部 Markdown 的引用综合判定；单文档模式以最近的 `.git` 或 `package.json` 所在目录为项目根；`--strict` 时孤儿也算失败）。有 ERROR 必须修完再交付。

## 交付前自检清单

- [ ] 文档里没有任何 Mermaid / xychart-beta 代码块
- [ ] 每张图都有 PNG + SVG 两个链接，路径可打开、非空
- [ ] 每张图都通过 `read` 人工看过，无溢出错位
- [ ] 画布宽高比在 1.8–2.5，不是长条
- [ ] 编号 `图 X-Y` 连续、与正文引用一致
- [ ] `check_doc_links.mjs` 0 error

## 常见坑

- SVG 有 `viewBox` 但缺 `width`/`height` 时内联渲染会缩成 300×150；用 `createCanvas` 生成即可避免。
- 导出后仍模糊：忘了 `--scale=2`，或预览器把 2x 图当 1x 显示。
- 中文显示为方框：系统缺中文字体；macOS 上 Chrome 正常，Linux 需安装 Noto Sans CJK。
- 图表 `yTicks` 传刻度数组（如 `[40,55,70,85,100]`），不是刻度个数；默认给数值加 `%`，非百分比数据传 `valueSuffix: ''`。
- 顺序图/复杂图不要硬塞进 560px 高；拆成两张比压扁更好。
