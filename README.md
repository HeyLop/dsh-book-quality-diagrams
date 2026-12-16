# Book-Quality Diagrams（OpenCode 插件）

`opencode-book-quality-diagrams` 是一个独立的 OpenCode V2 插件：让 Markdown 文档里的架构图、流程图、状态机、时序图、决策树与数据图表达到出版物级排版——使用 2D SVG 生成、导出 2× Retina PNG，并拒绝在最终文档中保留 `mermaid` / `xychart-beta` 源码。

![OpenCode 插件端到端工作流](./assets/diagrams/01-01-opencode-plugin-overview.png)

> **图 1-1**：*OpenCode 插件端到端工作流：注册技能与命令、生成 SVG、导出 2x PNG、逐张验收并校验链接* ｜ [查看矢量原图 SVG](./assets/diagrams/01-01-opencode-plugin-overview.svg)

## 插件做什么

安装后注册三部分：

- **内置技能 `book-quality-diagrams`**：提供 SVG kit、chart kit、2× PNG 导出器与文档链接检查器；约束画布规格（宽 1120–1200px、高 460–620px、宽高比 1.8–2.5）、二维布局、逐行中文换行与配色。
- **全局 prompt 规则**：通过会话 `context` hook 注入；Markdown 最终稿不得保留 Mermaid / xychart-beta 代码块，配图必须走 SVG → 2× PNG，并在交付前逐张打开 PNG 检查溢出、碰撞与清晰度。
- **`/book-quality-diagrams` 命令**：把用户补充说明包装为“先加载 `book-quality-diagrams` 技能，再按其流程执行”，再发送给当前会话。

## 安装

要求：

- Node.js 22.12+
- 本地 Chromium 内核浏览器（Google Chrome、Microsoft Edge、Chromium），或通过 `CHROME_PATH` 指定浏览器路径

在插件仓库根目录执行：

```bash
npm install
ln -s "$(pwd)" ~/.config/opencode/plugins/book-quality-diagrams
```

单项目安装：在目标项目的 `.opencode/plugins/` 下创建指向本仓库的 `book-quality-diagrams` 软链，或在 `opencode.json(c)` 的 `plugins` 数组中写入本仓库的绝对路径。

## 用法

直接在会话里提出配图需求，例如：

```text
给 docs/chapter-03.md 画一张检索链路架构图
把 README 里的 Mermaid 流程图换成 PNG 图片
```

或显式调用命令并附上补充说明：

```text
/book-quality-diagrams 重画第 3 章架构图，突出召回与重排
```

技能脚本位于 `skill/scripts/`；技能加载后会给出 `<SKILL_BASE>` 路径（即本仓库的 `skill/` 目录）：

```bash
node "<SKILL_BASE>/scripts/svg_to_png.mjs" docs/assets/diagrams --scale=2
node "<SKILL_BASE>/scripts/check_doc_links.mjs" docs/chapter-01.md
```

典型流程：

1. 用 `svg_kit.mjs` / `chart_kit.mjs` 生成 SVG 到文档旁的 `assets/diagrams/`；
2. 用 `svg_to_png.mjs --scale=2` 导出 2× PNG（SVG 保留为可编辑源文件）；
3. 逐张打开 PNG 做视觉验收，并在 Markdown 中同时给出 PNG 图片与 `查看矢量原图 SVG` 链接；
4. 用 `check_doc_links.mjs` 校验链接、PNG 尺寸、重复引用与未引用文件，0 error 后交付。

`svg_kit` 的 `tone` / `opts.tone` 参数同时接受色名字符串（如 `'blue'`）与 `TONES.*` 对象（如 `TONES.blue`），完整 API 见 `skill/references/kit-api.md`。

## 目录

- `index.js` — 插件入口：注册内置技能、全局规则与 `/book-quality-diagrams` 命令。
- `skill/SKILL.md` — 技能正文；`skill/references/kit-api.md` — kit API 速查；`skill/scripts/` — SVG kit、chart kit、PNG 导出器与链接检查器。
- `test/` — `node:test` 测试：插件注册、`SKILL.md` frontmatter 与 `svg_kit` 色板解析。
- `assets/diagrams/` — README 流程图的 SVG 源文件与 2× PNG。

## 开发

```bash
npm install
npm test
```

## License

MIT
