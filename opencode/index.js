/**
 * OpenCode V2 plugin for the `book-quality-diagrams` skill.
 *
 * 注册三部分：
 *  - 内置技能 `book-quality-diagrams`（正文与资源位于 `skill/`）；
 *  - 全局 prompt 规则（禁止最终 Markdown 保留 Mermaid，SVG -> 2x PNG，逐张视觉验收）；
 *  - `/book-quality-diagrams` 命令。
 */
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const SKILL_ID = 'book-quality-diagrams'
const SKILL_BODY_URL = new URL('./skill/SKILL.md', import.meta.url)
const SKILL_BODY_PATH = fileURLToPath(SKILL_BODY_URL)

const DESCRIPTION =
  'Generate publication-grade 2D vector SVG diagrams and convert them to crisp 2x Retina PNGs for Markdown documentation. Always use this skill whenever creating or upgrading architecture diagrams, flowcharts, state machines, sequence diagrams, decision trees, or quantitative charts in Markdown files instead of leaving raw Mermaid blocks. 当需要在 Markdown 文档中新建或升级架构图、流程图、状态机、时序图、决策树或数据图表时，不要保留 Mermaid 源码，改用本技能。'

const POLICY = `# 文档配图规则（book-quality-diagrams）

适用于所有 Markdown 写作、改写、审校任务。

1. **禁止保留图表源码**：最终文档中不得出现 Mermaid、xychart-beta 或 xychart 代码块，必须输出图片。
2. **先加载技能**：任何新建或升级配图之前，先加载 \`book-quality-diagrams\` 技能，按其流程执行。
3. **SVG → 2x PNG**：每张图先用该技能的 svg_kit / chart_kit 生成 SVG，再用 svg_to_png.mjs --scale=2 导出 PNG；两者都放进文档旁的 assets/diagrams/，保留 SVG 作为可编辑源文件。
4. **画布规格**：宽 1120–1200px，高 460–620px，宽高比 1.8–2.5；禁止又窄又高的长条图。
5. **二维布局**：S 形网格、左右分栏、分层堆叠或瀑布式跨距；不要把 5 个以上盒子串成一条直线。
6. **语义换行**：中文文案逐行给出，不依赖自动换行；字号遵守技能中的阶梯。
7. **编号与链接**：图题统一 \`图 X-Y\`；每张图同时给 PNG 图片和 \`[查看矢量原图 SVG](...)\` 链接。
8. **逐张验收**：交付前用 read 工具打开每一张 PNG，检查溢出、碰撞、裁切与清晰度；发现问题改 SVG 重新导出。
9. **链接校验**：交付前运行技能自带的 check_doc_links.mjs，0 error 才算完成。`

/** 去掉 SKILL.md 头部的 YAML frontmatter，正文由 OpenCode 按技能内容注入。 */
function stripFrontmatter(markdown) {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '')
}

export default {
  id: 'book-quality-diagrams',

  async setup(ctx) {
    const skillContent = stripFrontmatter(await readFile(SKILL_BODY_URL, 'utf8'))

    await ctx.skill.transform((editor) => {
      editor.add({
        id: SKILL_ID,
        name: 'Book-Quality Diagrams',
        description: DESCRIPTION,
        autoinvoke: true,
        path: SKILL_BODY_PATH,
        content: skillContent,
      })
    })

    await ctx.session.hook('context', (event) => {
      event.system.push({ type: 'text', text: POLICY })
    })

    await ctx.command.transform((editor) => {
      editor.add({
        name: SKILL_ID,
        description: '生成出版物级 SVG 配图并导出 2x PNG，替换 Markdown 中的 Mermaid 源码',
        execute: async ({ sessionID, prompt, delivery }) => {
          const extra = typeof prompt?.text === 'string' ? prompt.text.trim() : ''
          await ctx.session.prompt({
            ...prompt,
            sessionID,
            delivery,
            text:
              `请先加载 \`${SKILL_ID}\` 技能，然后按其流程执行。` +
              (extra ? `\n\n用户补充说明：${extra}` : ''),
          })
        },
      })
    })
  },
}
