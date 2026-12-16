// Book-quality vector SVG component kit (O'Reilly / DDIA / ByteByteGo inspired)

export const FONT_SANS = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';
export const FONT_MONO = '"SF Mono", Menlo, Monaco, Consolas, monospace';

export const TONES = {
  slate: { bg: '#F8FAFC', stroke: '#94A3B8', text: '#0F172A', sub: '#475569', headerBg: '#E2E8F0', accent: '#334155' },
  blue:  { bg: '#EFF6FF', stroke: '#2563EB', text: '#0F172A', sub: '#1E40AF', headerBg: '#DBEAFE', accent: '#1D4ED8' },
  indigo:{ bg: '#EEF2FF', stroke: '#4F46E5', text: '#0F172A', sub: '#3730A3', headerBg: '#E0E7FF', accent: '#4338CA' },
  green: { bg: '#ECFDF5', stroke: '#059669', text: '#064E3B', sub: '#047857', headerBg: '#D1FAE5', accent: '#059669' },
  amber: { bg: '#FFFBEB', stroke: '#D97706', text: '#78350F', sub: '#B45309', headerBg: '#FEF3C7', accent: '#D97706' },
  rose:  { bg: '#FFF1F2', stroke: '#E11D48', text: '#881337', sub: '#BE123C', headerBg: '#FFE4E6', accent: '#E11D48' },
  navy:  { bg: '#0F172A', stroke: '#0F172A', text: '#FFFFFF', sub: '#CBD5E1', headerBg: '#1E293B', accent: '#38BDF8' },
};

/** 把色名或 TONES.* 条目归一化为色名；未知值回退到 fallback。 */
function normalizeTone(tone, fallback = 'slate') {
  if (typeof tone === 'string' && TONES[tone]) return tone;
  if (tone && typeof tone === 'object') {
    for (const [name, value] of Object.entries(TONES)) {
      if (value === tone || (tone.stroke && tone.bg && value.stroke === tone.stroke && value.bg === tone.bg)) {
        return name;
      }
    }
  }
  return fallback;
}

function resolveTone(tone, fallback = 'slate') {
  return TONES[normalizeTone(tone, fallback)] || TONES[fallback];
}

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createCanvas(width, height, badge, title, subtitle = '') {
  const parts = [];
  const defs = `
  <defs>
    <filter id="cardShadow" x="-4%" y="-6%" width="108%" height="116%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#0F172A" flood-opacity="0.06"/>
    </filter>
    <marker id="arr-slate" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569"/>
    </marker>
    <marker id="arr-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2563EB"/>
    </marker>
    <marker id="arr-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#059669"/>
    </marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#D97706"/>
    </marker>
    <marker id="arr-rose" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#E11D48"/>
    </marker>
    <marker id="arr-indigo" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#4F46E5"/>
    </marker>
    <marker id="arr-navy" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0F172A"/>
    </marker>
  </defs>`;

  parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF" rx="12"/>`);
  parts.push(`<rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="none" stroke="#E2E8F0" stroke-width="1.5" rx="12"/>`);

  parts.push(`<rect x="1" y="1" width="${width - 2}" height="58" fill="#F8FAFC" rx="11"/>`);
  parts.push(`<rect x="1" y="48" width="${width - 2}" height="11" fill="#F8FAFC"/>`);
  parts.push(`<line x1="1" y1="59" x2="${width - 1}" y2="59" stroke="#E2E8F0" stroke-width="1.2"/>`);

  const badgeW = Math.max(66, badge.length * 10 + 22);
  parts.push(`<rect x="24" y="16" width="${badgeW}" height="26" rx="6" fill="#1E3A8A"/>`);
  parts.push(`<text x="${24 + badgeW / 2}" y="33.5" text-anchor="middle" font-family='${FONT_SANS}' font-size="13" font-weight="700" fill="#FFFFFF">${esc(badge)}</text>`);

  const titleX = 24 + badgeW + 14;
  parts.push(`<text x="${titleX}" y="35" font-family='${FONT_SANS}' font-size="18.5" font-weight="700" fill="#0F172A">${esc(title)}</text>`);
  if (subtitle) {
    parts.push(`<text x="${width - 24}" y="34" text-anchor="end" font-family='${FONT_SANS}' font-size="13" font-weight="500" fill="#64748B">${esc(subtitle)}</text>`);
  }

  return {
    width,
    height,
    add(el) { parts.push(el); },
    group(x, y, w, h, label, tone = 'slate', opts = {}) {
      const toneName = normalizeTone(tone, 'slate');
      const t = TONES[toneName];
      const dashed = opts.dashed ? 'stroke-dasharray="6,4"' : '';
      const fill = opts.fill || (toneName === 'slate' ? '#F8FAFC' : t.bg);
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" fill-opacity="0.55" stroke="${t.stroke}" stroke-width="1.4" ${dashed}/>`);
      if (label) {
        const pillW = Math.min(w - 24, estimateTextWidth(label, 13.5) + 22);
        parts.push(`<rect x="${x + 12}" y="${y - 11}" width="${pillW}" height="22" rx="5" fill="#FFFFFF" stroke="${t.stroke}" stroke-width="1.2"/>`);
        parts.push(`<text x="${x + 12 + pillW / 2}" y="${y + 4}" text-anchor="middle" font-family='${FONT_SANS}' font-size="13" font-weight="700" fill="${t.sub}">${esc(label)}</text>`);
      }
    },
    card(x, y, w, h, lines, tone = 'blue', opts = {}) {
      const t = resolveTone(tone, 'blue');
      const rx = opts.rx ?? 9;
      const strokeW = opts.strokeWidth ?? 1.6;
      const dashed = opts.dashed ? 'stroke-dasharray="5,4"' : '';
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${t.bg}" stroke="${t.stroke}" stroke-width="${strokeW}" ${dashed} filter="url(#cardShadow)"/>`);
      if (opts.leftStripe) {
        parts.push(`<rect x="${x}" y="${y}" width="5" height="${h}" rx="2.5" fill="${t.stroke}"/>`);
      }
      renderLines(parts, x + w / 2, y + h / 2, lines, t, opts);
    },
    diamond(cx, cy, w, h, lines, tone = 'amber') {
      const t = resolveTone(tone, 'amber');
      const hw = w / 2, hh = h / 2;
      parts.push(`<polygon points="${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.6" filter="url(#cardShadow)"/>`);
      renderLines(parts, cx, cy, lines, t, { titleSize: 13.5, subSize: 12 });
    },
    arrow(pts, label = '', opts = {}) {
      const tone = normalizeTone(opts.tone, 'slate');
      const colorMap = { slate: '#475569', blue: '#2563EB', indigo: '#4F46E5', green: '#059669', amber: '#D97706', rose: '#E11D48', navy: '#0F172A' };
      const stroke = colorMap[tone] || '#475569';
      const dashed = opts.dashed ? 'stroke-dasharray="5,4"' : '';
      const markerEnd = opts.noHead ? '' : `marker-end="url(#arr-${tone})"`;
      const markerStart = opts.both ? `marker-start="url(#arr-${tone})"` : '';
      const d = roundedOrthoPath(pts, opts.radius ?? 8);
      parts.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${opts.width ?? 1.8}" ${dashed} ${markerStart} ${markerEnd}/>`);
      if (label) {
        const lx = opts.lx ?? midpoint(pts).x;
        const ly = opts.ly ?? midpoint(pts).y;
        const labelLines = Array.isArray(label) ? label : [label];
        const maxW = Math.max(...labelLines.map(l => estimateTextWidth(l, 12))) + 14;
        const boxH = labelLines.length * 16 + 6;
        parts.push(`<rect x="${lx - maxW / 2}" y="${ly - boxH / 2}" width="${maxW}" height="${boxH}" rx="4" fill="#FFFFFF" fill-opacity="0.94" stroke="#E2E8F0" stroke-width="0.8"/>`);
        labelLines.forEach((line, idx) => {
          const ty = ly - ((labelLines.length - 1) * 16) / 2 + idx * 16 + 4;
          parts.push(`<text x="${lx}" y="${ty}" text-anchor="middle" font-family='${FONT_SANS}' font-size="12" font-weight="600" fill="${stroke}">${esc(line)}</text>`);
        });
      }
    },
    note(x, y, w, h, text, tone = 'slate') {
      const t = resolveTone(tone, 'slate');
      parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1" stroke-dasharray="4,3"/>`);
      const lines = Array.isArray(text) ? text : [text];
      lines.forEach((line, idx) => {
        const ty = y + h / 2 - ((lines.length - 1) * 17) / 2 + idx * 17 + 4.5;
        parts.push(`<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-family='${FONT_SANS}' font-size="12.5" font-weight="500" fill="${t.sub}">${esc(line)}</text>`);
      });
    },
    build() {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n${defs}\n${parts.join('\n')}\n</svg>`;
    }
  };
}

function estimateTextWidth(str, fontSize) {
  let w = 0;
  for (const ch of String(str)) {
    w += /[\u4e00-\u9fff\uff00-\uffef]/.test(ch) ? fontSize * 1.02 : fontSize * 0.58;
  }
  return w;
}

function renderLines(parts, cx, cy, lines, tone, opts = {}) {
  const arr = Array.isArray(lines) ? lines : [lines];
  const titleSize = opts.titleSize ?? 14.5;
  const subSize = opts.subSize ?? 12.5;
  const gap = opts.lineGap ?? 19;
  const totalH = (arr.length - 1) * gap;
  arr.forEach((line, i) => {
    const isTitle = i === 0 && arr.length > 1;
    const isMono = typeof line === 'object' && line.mono;
    const txt = typeof line === 'object' ? line.text : line;
    const size = isTitle ? titleSize : (arr.length === 1 ? titleSize : subSize);
    const weight = isTitle || arr.length === 1 ? '700' : '500';
    const fill = isTitle || arr.length === 1 ? tone.text : tone.sub;
    const ff = isMono ? FONT_MONO : FONT_SANS;
    const y = cy - totalH / 2 + i * gap + size * 0.35;
    parts.push(`<text x="${cx}" y="${y.toFixed(1)}" text-anchor="middle" font-family='${ff}' font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(txt)}</text>`);
  });
}

function roundedOrthoPath(pts, r = 8) {
  if (pts.length < 2) return '';
  if (pts.length === 2) return `M ${pts[0][0]} ${pts[0][1]} L ${pts[1][0]} ${pts[1][1]}`;
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const d1 = Math.hypot(cx - px, cy - py);
    const d2 = Math.hypot(nx - cx, ny - cy);
    const rad = Math.min(r, d1 / 2, d2 / 2);
    if (rad < 1) {
      d += ` L ${cx} ${cy}`;
      continue;
    }
    const ax = cx - ((cx - px) / d1) * rad;
    const ay = cy - ((cy - py) / d1) * rad;
    const bx = cx + ((nx - cx) / d2) * rad;
    const by = cy + ((ny - cy) / d2) * rad;
    d += ` L ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${cx} ${cy} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last[0]} ${last[1]}`;
  return d;
}

function midpoint(pts) {
  let bestLen = -1;
  let best = { x: pts[0][0], y: pts[0][1] };
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    if (len > bestLen) {
      bestLen = len;
      best = { x: (pts[i][0] + pts[i + 1][0]) / 2, y: (pts[i][1] + pts[i + 1][1]) / 2 };
    }
  }
  return best;
}

export function buildSequenceSvg({ width = 1180, height = 560, badge, title, subtitle = '', actors, boxes = [], steps, footerNote = '' }) {
  const c = createCanvas(width, height, badge, title, subtitle);
  const marginX = 56;
  const usableW = width - marginX * 2;
  const boxW = Math.min(168, Math.max(120, usableW / actors.length - 14));
  const firstX = marginX + boxW / 2;
  const lastX = width - marginX - boxW / 2;
  const ax = actors.map((_, i) => (actors.length === 1 ? width / 2 : firstX + (i * (lastX - firstX)) / (actors.length - 1)));

  const topY = 82;
  const botY = height - (footerNote ? 82 : 58);

  for (const b of boxes) {
    const t = resolveTone(b.tone, 'slate');
    c.add(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${t.bg}" fill-opacity="0.45" stroke="${t.stroke}" stroke-width="1.2" stroke-dasharray="5,4"/>`);
    const tagW = estimateTextWidth(b.tag, 12) + 18;
    c.add(`<rect x="${b.x}" y="${b.y}" width="${tagW}" height="22" rx="4" fill="${t.stroke}"/>`);
    c.add(`<text x="${b.x + tagW / 2}" y="${b.y + 15}" text-anchor="middle" font-family='${FONT_SANS}' font-size="12" font-weight="700" fill="#FFFFFF">${esc(b.tag)}</text>`);
    if (b.label) {
      c.add(`<text x="${b.x + tagW + 10}" y="${b.y + 15}" font-family='${FONT_SANS}' font-size="12.5" font-weight="700" fill="${t.sub}">${esc(b.label)}</text>`);
    }
  }

  ax.forEach((x) => {
    c.add(`<line x1="${x}" y1="${topY + 42}" x2="${x}" y2="${botY}" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="5,4"/>`);
  });

  actors.forEach((a, i) => {
    const x = ax[i];
    const tone = a.tone || 'blue';
    c.card(x - boxW / 2, topY, boxW, 42, a.label, tone, { rx: 8, titleSize: 13.5, subSize: 11.5, lineGap: 16 });
    c.card(x - boxW / 2, botY, boxW, 38, a.label, tone, { rx: 8, titleSize: 13, subSize: 11, lineGap: 15 });
  });

  steps.forEach((s) => {
    const y = s.y;
    if (s.type === 'note') {
      const cx = (ax[s.from] + ax[s.to ?? s.from]) / 2;
      const nw = s.w || 260;
      c.note(cx - nw / 2, y - 15, nw, 30, s.text, s.tone || 'amber');
      return;
    }
    const x1 = ax[s.from];
    const x2 = ax[s.to];
    const tone = s.tone || (s.dashed ? 'slate' : 'blue');
    const dir = x2 >= x1 ? 1 : -1;
    const pts = x1 === x2
      ? [[x1, y - 10], [x1 + 56, y - 10], [x1 + 56, y + 14], [x1 + 4, y + 14]]
      : [[x1 + dir * 2, y], [x2 - dir * 4, y]];
    const lx = x1 === x2 ? x1 + 64 : (x1 + x2) / 2;
    const ly = x1 === x2 ? y + 2 : y - 14;
    const labelTxt = s.num ? `${s.num}. ${s.text}` : s.text;
    c.arrow(pts, labelTxt, { tone, dashed: s.dashed, radius: 4, lx, ly });
  });

  if (footerNote) {
    c.note(40, height - 36, width - 80, 26, footerNote, 'slate');
  }

  return c.build();
}
