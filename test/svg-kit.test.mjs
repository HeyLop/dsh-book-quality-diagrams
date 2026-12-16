import test from 'node:test'
import assert from 'node:assert/strict'
import { createCanvas, buildSequenceSvg, TONES } from '../skill/scripts/svg_kit.mjs'

test('svg_kit 的 tone 同时接受色名与 TONES 对象', () => {
  const c = createCanvas(1180, 560, '测试', '色板解析')
  c.group(40, 90, 500, 200, '分组', TONES.blue)
  c.card(80, 130, 220, 120, ['卡片', 'TONES 对象'], TONES.indigo)
  c.diamond(700, 200, 180, 100, ['判断'], 'amber')
  c.note(40, 360, 420, 48, ['注释', 'TONES 对象'], TONES.green)
  c.arrow([[300, 190], [360, 190]], '色名', { tone: 'rose' })
  c.arrow([[300, 240], [360, 240]], '对象', { tone: TONES.indigo })
  const svg = c.build()

  assert.match(svg, /fill="#EEF2FF"[^>]*stroke="#4F46E5"/)
  assert.match(svg, /fill="#EFF6FF"[^>]*stroke="#2563EB"/)
  assert.match(svg, /fill="#FFFBEB"[^>]*stroke="#D97706"/)
  assert.match(svg, /fill="#ECFDF5"[^>]*stroke="#059669"/)
  assert.match(svg, /stroke="#4F46E5" stroke-width="1\.8"\s+marker-end="url\(#arr-indigo\)"/)
  assert.doesNotMatch(svg, /\[object Object\]/)
})

test('buildSequenceSvg 接受 TONES 对象作为 tone', () => {
  const svg = buildSequenceSvg({
    badge: '测试',
    title: '时序',
    actors: [{ label: ['客户端', '发起请求'], tone: TONES.blue }, { label: ['服务端', '返回结果'], tone: TONES.indigo }],
    boxes: [{ x: 80, y: 150, w: 260, h: 80, tag: '阶段', label: '处理中', tone: TONES.green }],
    steps: [
      { from: 0, to: 1, y: 180, text: '请求', tone: TONES.indigo },
      { from: 1, to: 0, y: 240, text: '响应', tone: 'green' },
    ],
  })

  assert.match(svg, /fill="#EFF6FF"[^>]*stroke="#2563EB"/)
  assert.match(svg, /fill="#ECFDF5"[^>]*stroke="#059669"/)
  assert.match(svg, /marker-end="url\(#arr-indigo\)"/)
  assert.doesNotMatch(svg, /\[object Object\]/)
})
