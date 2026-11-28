/**
 * Host plugin for the `book-quality-diagrams` skill bundle.
 *
 * Registers:
 *  - a bundled skill provider whose body lives in `skill/SKILL.md` and whose
 *    resources (kit scripts, API reference) live beside it;
 *  - a global prompt section that enforces the diagram policy in every agent
 *    (no raw Mermaid in final Markdown, SVG -> 2x PNG, visual QA).
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const PROVIDER_NAME = 'book-quality-diagrams'
const SKILL_BODY_URL = new URL('./skill/SKILL.md', import.meta.url)
const SKILL_BASE = fileURLToPath(new URL('./skill/', import.meta.url))

const RESOURCE_BASE = { kind: 'directory', path: SKILL_BASE }
const INVOCATION = { modelInvocable: true, userInvocable: true }

const DESCRIPTION = 'Generate publication-grade 2D vector SVG diagrams and convert them to crisp 2x Retina PNGs for Markdown documentation. Always use this skill whenever creating or upgrading architecture diagrams, flowcharts, state machines, sequence diagrams, decision trees, or quantitative charts in Markdown files instead of leaving raw Mermaid blocks. 当需要在 Markdown 文档中新建或升级架构图、流程图、状态机、时序图、决策树或数据图表时，不要保留 Mermaid 源码，改用本技能。'

const CANDIDATE = {
  name: 'book-quality-diagrams',
  description: DESCRIPTION,
  invocation: INVOCATION,
  provider: PROVIDER_NAME,
  source: 'bundled',
  resourceBase: RESOURCE_BASE,
  // Same rank as the other bundled skills (BUNDLED_SKILL_RANK); user and
  // project roots still take precedence over this provider.
  rank: 600,
  locator: SKILL_BODY_URL,
}

const provider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([CANDIDATE]),
  async get() {
    return {
      name: CANDIDATE.name,
      description: CANDIDATE.description,
      invocation: CANDIDATE.invocation,
      provider: CANDIDATE.provider,
      source: CANDIDATE.source,
      resourceBase: RESOURCE_BASE,
      content: await readFile(SKILL_BODY_URL, 'utf8'),
    }
  },
}

const POLICY = `# 文档配图规则（book-quality-diagrams）

适用于所有 Markdown 写作、改写、审校任务。

1. **禁止保留图表源码**：最终文档中不得出现 Mermaid、xychart-beta 或 xychart 代码块，必须输出图片。
2. **先加载技能**：任何新建或升级配图之前，先加载 \`book-quality-diagrams\` 技能，按其流程执行。
3. **SVG → 2x PNG**：每张图先用该技能的 svg_kit / chart_kit 生成 SVG，再用 svg_to_png.mjs --scale=2 导出 PNG；两者都放进文档旁的 assets/diagrams/，保留 SVG 作为可编辑源文件。
4. **画布规格**：宽 1120–1200px，高 460–620px，宽高比 1.8–2.5；禁止又窄又高的长条图。
5. **二维布局**：S 形网格、左右分栏、分层堆叠或瀑布式跨距；不要把 5 个以上盒子串成一条直线。
6. **语义换行**：中文文案逐行给出，不依赖自动换行；字号遵守技能中的阶梯。
7. **编号与链接**：图题统一 \`图 X-Y\`；每张图同时给 PNG 图片和 \`[查看矢量原图 SVG](...)\` 链接。
8. **逐张验收**：交付前用 read_image 打开每一张 PNG，检查溢出、碰撞、裁切与清晰度；发现问题改 SVG 重新导出。
9. **链接校验**：交付前运行技能自带的 check_doc_links.mjs，0 error 才算完成。`

/** Cordis plugin name. */
export const name = 'book-quality-diagrams'

/** The skill registry must exist before this plugin activates. */
export const inject = ['skills']

/**
 * Register the bundled skill provider, and the diagram policy once the
 * system-prompt service is available (it is optional so the skill still works
 * in compositions without a prompt service).
 */
export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)

  ctx.inject(['systemPrompt'], (child) => {
    child.systemPrompt.section({
      name: 'book-quality-diagrams:policy',
      order: 9500,
      text: POLICY,
    })
  })
}
