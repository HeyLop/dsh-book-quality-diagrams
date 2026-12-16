import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dirname, basename } from 'node:path'
import plugin from '../index.js'

function createMockCtx() {
  const state = {
    skill: null,
    hooks: new Map(),
    command: null,
    prompts: [],
  }
  const ctx = {
    skill: {
      async transform(cb) {
        cb({ add: (skill) => (state.skill = skill) })
      },
    },
    session: {
      async hook(name, callback) {
        state.hooks.set(name, callback)
      },
      async prompt(input) {
        state.prompts.push(input)
      },
    },
    command: {
      async transform(cb) {
        cb({ add: (command) => (state.command = command) })
      },
    },
  }
  return { ctx, state }
}

test('setup 注册技能、全局规则与命令', async () => {
  const { ctx, state } = createMockCtx()
  assert.equal(plugin.id, 'book-quality-diagrams')
  await plugin.setup(ctx)

  assert.equal(state.skill.id, 'book-quality-diagrams')
  assert.match(state.skill.description, /publication-grade/)
  assert.equal(basename(state.skill.path), 'SKILL.md')
  assert.doesNotMatch(state.skill.content, /^---/)
  assert.match(state.skill.content, /工具映射/)

  const skillDir = dirname(state.skill.path)
  for (const file of [
    'scripts/svg_kit.mjs',
    'scripts/chart_kit.mjs',
    'scripts/svg_to_png.mjs',
    'scripts/check_doc_links.mjs',
    'references/kit-api.md',
  ]) {
    assert.ok(existsSync(`${skillDir}/${file}`), `缺少技能资源: ${file}`)
  }

  const hook = state.hooks.get('context')
  assert.ok(hook, '未注册 context hook')
  const event = { system: [] }
  hook(event)
  assert.equal(event.system.length, 1)
  assert.equal(event.system[0].type, 'text')
  assert.match(event.system[0].text, /book-quality-diagrams/)
  assert.match(event.system[0].text, /read 工具/)

  assert.equal(state.command.name, 'book-quality-diagrams')
  await state.command.execute({
    sessionID: 'ses_test',
    prompt: { text: '重画第 3 章架构图', files: [], agents: [], skills: [] },
    delivery: 'queue',
  })
  assert.equal(state.prompts.length, 1)
  assert.equal(state.prompts[0].sessionID, 'ses_test')
  assert.equal(state.prompts[0].delivery, 'queue')
  assert.match(state.prompts[0].text, /book-quality-diagrams/)
  assert.match(state.prompts[0].text, /重画第 3 章架构图/)
})

test('SKILL.md 仍保留 frontmatter 元数据', async () => {
  const raw = await readFile(new URL('../skill/SKILL.md', import.meta.url), 'utf8')
  assert.match(raw, /^---\nname: book-quality-diagrams\n/)
  assert.match(raw, /description: /)
})
