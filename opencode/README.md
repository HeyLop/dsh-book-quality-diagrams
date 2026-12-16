# Book-Quality Diagrams（OpenCode 插件）

独立的 OpenCode V2 插件，与仓库根目录的 DSH bundle 分开维护，互不依赖。

提供：

- 内置技能 `book-quality-diagrams`：出版物级 2D 矢量 SVG 配图，导出 2x Retina PNG；
- 全局 prompt 规则：最终 Markdown 不得保留 Mermaid / xychart-beta 代码块，必须走 SVG → 2x PNG 并逐张视觉验收；
- `/book-quality-diagrams` 命令（也可以 `@book-quality-diagrams` 提及技能）。

## 安装

需要 Node.js 22.12+、本地 Chrome / Edge / Chromium（或设置 `CHROME_PATH`）。

```bash
cd opencode
npm install
ln -s "$(pwd)" ~/.config/opencode/plugins/book-quality-diagrams
```

也可以在 `opencode.json(c)` 的 `plugins` 中直接写本目录的绝对路径。

## 使用

在会话中直接说“给这份文档画架构图 / 把 Mermaid 换成图片”，或显式调用：

```text
/book-quality-diagrams
```

技能脚本位于 `skill/scripts/`：

```bash
node "<SKILL_BASE>/scripts/svg_to_png.mjs" docs/assets/diagrams --scale=2
node "<SKILL_BASE>/scripts/check_doc_links.mjs" docs/chapter-01.md
```

## 目录

- `index.js` — 注册技能、全局规则与命令。
- `skill/SKILL.md` — OpenCode 版技能正文；`skill/references/kit-api.md` 为 kit API 速查；`skill/scripts/` 为 SVG kit、chart kit、导出器与链接检查器。
