# svg_kit / chart_kit API 速查

导入（绝对路径）：

```js
import { createCanvas, buildSequenceSvg, TONES, FONT_SANS } from '<SKILL_BASE>/scripts/svg_kit.mjs'
import { buildBarChartSvg, buildLineChartSvg } from '<SKILL_BASE>/scripts/chart_kit.mjs'
```

## createCanvas(width, height, badge, title, subtitle = '')

返回画布对象；自带淡色背景、顶部标题栏（高 58px）与 badge 圆角标签。

```js
const c = createCanvas(1180, 560, '第 3 章 · 检索链路', '混合检索流水线', '查询 → 召回 → 融合 → 重排')
```

方法（坐标均为 1x CSS 像素）：

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `add` | `add(svgEl)` | 追加任意 SVG 片段 |
| `group` | `group(x, y, w, h, label, tone, opts = {})` | 分组框 + 左上 pill 标签；`opts.dashed`、`opts.fill` |
| `card` | `card(x, y, w, h, lines, tone, opts = {})` | 卡片；`lines` 为字符串数组或 `{text, mono}`；`opts.rx`、`strokeWidth`、`dashed`、`leftStripe` |
| `diamond` | `diamond(cx, cy, w, h, lines, tone)` | 判断菱形，`lines` 同上 |
| `arrow` | `arrow(pts, label, opts = {})` | `pts` 为 `[[x,y], ...]` 折线点；`label` 字符串或数组；`opts.tone`、`dashed`、`noHead`、`both`、`width`、`lx`、`ly` |
| `note` | `note(x, y, w, h, text, tone)` | 注释块；`text` 可传字符串数组实现多行 |
| `build` | `build()` | 返回完整 `<svg>…</svg>` 字符串 |

字体与配色：

- `FONT_SANS`（系统中文字体栈）、`FONT_MONO`
- `TONES` = `{ blue, indigo, green, amber, rose, navy, slate }`，每个条目含 `bg / stroke / text / sub / headerBg / accent`。一张图建议 ≤4 个语义色。
- `group` / `card` / `diamond` / `note` 的 `tone` 参数与 `arrow` 的 `opts.tone` 同时接受色名字符串（如 `'blue'`）和 `TONES.*` 对象（如 `TONES.blue`）；`chart_kit` 的 `color` 还接受十六进制/CSS 颜色。

## buildSequenceSvg({ ... })

```js
buildSequenceSvg({
  width = 1180, height = 560,
  badge, title, subtitle,
  actors: [{ name, x?, tone? }],   // 顶部参与者
  boxes:  [{ ... }],               // 激活条/分组
  steps:  [{ from, to, label, tone?, dashed? }],
  footerNote,
})
```

适合请求链路、时序、消息传递。参与者不要超过 5 个；步骤超过 8 步时拆图。

## buildBarChartSvg({ ... })

```js
buildBarChartSvg({
  width = 1120, height = 460,
  badge, title, subtitle, yLabel,
  yMin = 0, yMax = 30, yTicks = [0, 5, 10, 15, 20, 25, 30],  // 数组：刻度值
  valueSuffix = '%',
  data: [{ label, value, sub, tag, color, highlight }],
  footerNote,
})
```

- 数据列 ≤ 8 组；`highlight` 用于强调主结论，其余用 slate 灰。
- `color` 可传 `TONES.blue` 或字符串 `'blue'`/`'#2563EB'`（已归一化）。
- 数值标签自动放在柱顶并追加 `valueSuffix`（默认 `%`）；非百分比数据传 `valueSuffix: ''` 或 `'ms'`。
- `sub` 是柱下小字说明，`tag` 是柱上角标。

## buildLineChartSvg({ ... })

```js
buildLineChartSvg({
  width = 1120, height = 480,
  badge, title, subtitle, yLabel,
  yMin = 0, yMax = 100, yTicks = [0, 20, 40, 60, 80, 100],  // 数组：刻度值
  valueSuffix = '%',
  series: [{
    name, color,
    points: [{ xLabel, value, dx, dy }],
    dashed, fillArea, labelBelow, hidePointLabels,
  }],
  refLines: [{ value, label, tone? }],
  annotations: [{ x, y, text }],
  footerNote,
})
```

- 多序列（>1）时自动在绘图区上方 `y=78` 画图例，避免压数据。
- 点标签可用 `dx`/`dy` 微调避让；`labelBelow: true` 放点下方。
- 序列 ≤ 4 条；`color` 同样接受 `TONES.*` / tone 名 / 十六进制；`refLines` 用于阈值/基线。
- 多序列点标签会自动上下避让；仍嫌拥挤时用点的 `dx` / `dy` 手动微调。
- 数值标签与坐标轴默认加 `%`，非百分比数据传 `valueSuffix: ''` / `'ms'`。

## 生成器脚本骨架

```js
import fs from 'node:fs'
import { createCanvas, TONES } from '<SKILL_BASE>/scripts/svg_kit.mjs'

const c = createCanvas(1180, 560, '第 2 章 · 架构', '训练数据管道', '采集 → 清洗 → 标注 → 入库')

c.group(40, 90, 1100, 200, '离线阶段', TONES.blue)
c.card(80, 130, 220, 120, ['采集', '多源抓取 + 去重'], TONES.blue)
c.card(360, 130, 220, 120, ['清洗', '规则 + 模型过滤'], TONES.indigo)
c.arrow([[300, 190], [360, 190]], '原始数据', { tone: TONES.slate })

c.group(40, 320, 1100, 190, '在线阶段', TONES.green)
c.card(80, 360, 220, 120, ['召回', 'BM25 + 向量'], TONES.green)
c.card(360, 360, 220, 120, ['重排', 'Cross-Encoder'], TONES.amber)
c.arrow([[300, 420], [360, 420]], 'Top-K', { tone: TONES.slate })

fs.writeFileSync('assets/diagrams/02-01-pipeline.svg', c.build())
```

导出：

```bash
node "<SKILL_BASE>/scripts/svg_to_png.mjs" assets/diagrams --scale=2
```
