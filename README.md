# Book-Quality Diagrams

Publication-grade 2D vector diagrams (SVG) exported as crisp 2× Retina PNGs for Markdown, with a policy that rejects raw `mermaid` / `xychart-beta` blocks. This repository ships two independent packages that share the same skill and scripts:

- **OpenCode V2 plugin** (`opencode/`): registers the `book-quality-diagrams` skill, a global prompt policy and the `/book-quality-diagrams` command.
- **DeepSeek Harness (DSH) Host bundle** (repository root): ships the skill and a prompt policy section for DSH.

![OpenCode 插件端到端工作流](./assets/diagrams/01-01-opencode-plugin-overview.png)

> **图 1-1**：*OpenCode 插件端到端工作流：注册技能与命令、生成 SVG、导出 2x PNG、逐张验收并校验链接* ｜ [查看矢量原图 SVG](./assets/diagrams/01-01-opencode-plugin-overview.svg)

## OpenCode plugin

The `opencode/` directory is a self-contained OpenCode V2 package (`opencode-book-quality-diagrams`). It registers:

- the `book-quality-diagrams` skill — body and scripts under `opencode/skill/`;
- a global prompt policy injected through the session `context` hook;
- the `/book-quality-diagrams` command, which instructs the agent to load the skill first.

### Install

```bash
cd opencode
npm install
ln -s "$(pwd)" ~/.config/opencode/plugins/book-quality-diagrams
```

For a single project, link it under `.opencode/plugins/book-quality-diagrams` instead, or add the absolute path of `opencode/` to the `plugins` array in `opencode.json(c)`.

### Use

Ask the agent to draw or upgrade a Markdown diagram, or invoke the command:

```text
/book-quality-diagrams
```

The skill scripts live in `opencode/skill/scripts/`:

```bash
node "<SKILL_BASE>/scripts/svg_to_png.mjs" docs/assets/diagrams --scale=2
node "<SKILL_BASE>/scripts/check_doc_links.mjs" docs/chapter-01.md
```

### Requirements

- Node.js 22.12+ for the kit scripts.
- A local Chromium-based browser: Google Chrome, Microsoft Edge, Chromium, or set `CHROME_PATH`.
- `puppeteer-core` is declared in `opencode/package.json` and installed by `npm install`; no browser download is performed.

See [`opencode/README.md`](./opencode/README.md) for the plugin-specific notes.

## DeepSeek Harness (DSH) bundle

The repository root is a DSH Host bundle that ships:

- the **`book-quality-diagrams` skill** — publication-grade 2D vector diagrams, exported as crisp 2× Retina PNGs, with a kit for flow/sequence/chart SVGs and a link checker;
- a **global prompt policy** — finished Markdown must not keep raw `mermaid` / `xychart-beta` blocks; diagrams go through SVG → 2× PNG into `assets/diagrams/`.

### Install

```sh
dsh plugin add dsh-book-quality-diagrams
```

Or from a local checkout, inside DSH:

```text
plugin_manager install_bundle target=/absolute/path/to/dsh-book-quality-diagrams
```

### Use

Ask the agent to draw or upgrade a Markdown diagram, or invoke the skill directly:

```text
/book-quality-diagrams
```

The skill prints its base directory on load; all kit scripts live under `skill/scripts/`:

```sh
node <skill-base>/scripts/svg_to_png.mjs docs/assets/diagrams --scale=2
node <skill-base>/scripts/check_doc_links.mjs docs/chapter-01.md
```

### Requirements

- DSH `>= 0.2.1`.
- A local Chromium-based browser: Google Chrome, Microsoft Edge, Chromium, or set `CHROME_PATH`.
- Node.js 20+ to run the kit scripts.

`puppeteer-core` is declared as a dependency, so no browser download is performed.

## Layout

- `opencode/` — independent OpenCode V2 plugin: `index.js`, `package.json`, `skill/`, `test/`, `README.md`.
- `index.js` — DSH bundle entry: registers the skill provider and the prompt policy section.
- `skill/SKILL.md` — DSH skill body; `skill/references/kit-api.md` — kit API cheat sheet; `skill/scripts/` — SVG kit, chart kit, exporter, checker.
- `assets/diagrams/` — README workflow diagram: editable `.svg` source and 2× `.png` export.
- `cordis.patch.yml` — inserts the `book-quality-diagrams` row.
- `docs/preview.svg` — detail-page preview; `assets/icon-180.png` — market card icon.

## License

MIT
