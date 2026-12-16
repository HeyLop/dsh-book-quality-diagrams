import { createCanvas, esc, FONT_SANS, TONES } from './svg_kit.mjs';

/** Accept a tone name ('blue'), a TONES entry, or a raw CSS color. */
function paintColor(v) {
  if (!v) return null;
  if (typeof v === 'string') {
    const t = TONES[v];
    return t ? { fill: t.stroke, stroke: t.accent } : { fill: v, stroke: v };
  }
  if (typeof v === 'object' && v.stroke) return { fill: v.stroke, stroke: v.accent || v.stroke };
  return null;
}

const seriesColor = (s) => paintColor(s.color)?.fill || '#2563EB';

export function buildBarChartSvg({
  width = 1120,
  height = 460,
  badge,
  title,
  subtitle = '',
  yLabel = '',
  yMin = 0,
  yMax = 30,
  yTicks = [0, 5, 10, 15, 20, 25, 30],
  valueSuffix = '%',
  data,
  footerNote = '',
}) {
  const c = createCanvas(width, height, badge, title, subtitle);
  const padL = 84, padR = 48, padT = 96, padB = footerNote ? 92 : 68;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  yTicks.forEach((v) => {
    const y = padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;
    c.add(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${v === yMin ? '#64748B' : '#E2E8F0'}" stroke-width="${v === yMin ? 1.5 : 1}" ${v === yMin ? '' : 'stroke-dasharray="4,4"'}/>`);
    c.add(`<text x="${padL - 12}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-family='${FONT_SANS}' font-size="13" font-weight="600" fill="#64748B">${v}${valueSuffix}</text>`);
  });

  if (yLabel) {
    c.add(`<text x="24" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 24 ${padT + plotH / 2})" font-family='${FONT_SANS}' font-size="13.5" font-weight="600" fill="#475569">${esc(yLabel)}</text>`);
  }

  const slotW = plotW / data.length;
  const barW = Math.min(108, slotW * 0.56);

  data.forEach((d, i) => {
    const cx = padL + slotW * (i + 0.5);
    const barH = ((d.value - yMin) / (yMax - yMin)) * plotH;
    const x = cx - barW / 2;
    const y = padT + plotH - barH;
    const paint = paintColor(d.color);
    const fill = paint ? paint.fill : d.highlight ? '#1D4ED8' : '#60A5FA';
    const stroke = paint ? paint.stroke : d.highlight ? '#1E3A8A' : '#2563EB';
    c.add(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.2" filter="url(#cardShadow)"/>`);
    c.add(`<text x="${cx.toFixed(1)}" y="${(y - 10).toFixed(1)}" text-anchor="middle" font-family='${FONT_SANS}' font-size="15.5" font-weight="700" fill="#0F172A">${d.value}${valueSuffix}</text>`);
    if (d.tag) {
      c.add(`<text x="${cx.toFixed(1)}" y="${(y - 30).toFixed(1)}" text-anchor="middle" font-family='${FONT_SANS}' font-size="11.5" font-weight="600" fill="#1D4ED8">${esc(d.tag)}</text>`);
    }
    c.add(`<text x="${cx.toFixed(1)}" y="${padT + plotH + 22}" text-anchor="middle" font-family='${FONT_SANS}' font-size="13.5" font-weight="700" fill="#0F172A">${esc(d.label)}</text>`);
    if (d.sub) {
      c.add(`<text x="${cx.toFixed(1)}" y="${padT + plotH + 40}" text-anchor="middle" font-family='${FONT_SANS}' font-size="12" font-weight="500" fill="#64748B">${esc(d.sub)}</text>`);
    }
  });

  if (footerNote) {
    c.note(padL, height - 40, plotW, 28, footerNote, 'slate');
  }
  return c.build();
}

export function buildLineChartSvg({
  width = 1120,
  height = 480,
  badge,
  title,
  subtitle = '',
  yLabel = '',
  yMin = 0,
  yMax = 100,
  yTicks = [0, 20, 40, 60, 80, 100],
  valueSuffix = '%',
  series,
  refLines = [],
  annotations = [],
  footerNote = '',
}) {
  const c = createCanvas(width, height, badge, title, subtitle);
  const hasLegend = series.length > 1;
  const padL = 86, padR = 54;
  const padT = hasLegend ? 116 : 92;
  const padB = footerNote ? 88 : 64;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const yPos = (v) => padT + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  if (hasLegend) {
    let lx = padL;
    const ly = 78;
    series.forEach((s) => {
      const tw = s.name.length * 11 + 46;
      c.add(`<rect x="${lx}" y="${ly - 12}" width="${tw}" height="24" rx="5" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1"/>`);
      c.add(`<line x1="${lx + 10}" y1="${ly}" x2="${lx + 34}" y2="${ly}" stroke="${seriesColor(s)}" stroke-width="3" ${s.dashed ? 'stroke-dasharray="6,4"' : ''}/>`);
      c.add(`<text x="${lx + 40}" y="${ly + 4.5}" font-family='${FONT_SANS}' font-size="12.5" font-weight="700" fill="#0F172A">${esc(s.name)}</text>`);
      lx += tw + 14;
    });
  }

  yTicks.forEach((v) => {
    const y = yPos(v);
    c.add(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${v === yMin ? '#64748B' : '#E2E8F0'}" stroke-width="${v === yMin ? 1.5 : 1}" ${v === yMin ? '' : 'stroke-dasharray="4,4"'}/>`);
    c.add(`<text x="${padL - 12}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-family='${FONT_SANS}' font-size="13" font-weight="600" fill="#64748B">${v}${valueSuffix}</text>`);
  });

  if (yLabel) {
    c.add(`<text x="24" y="${padT + plotH / 2}" text-anchor="middle" transform="rotate(-90 24 ${padT + plotH / 2})" font-family='${FONT_SANS}' font-size="13.5" font-weight="600" fill="#475569">${esc(yLabel)}</text>`);
  }

  refLines.forEach((rf) => {
    const y = yPos(rf.value);
    const col = rf.color || '#DC2626';
    c.add(`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="1.6" stroke-dasharray="6,4"/>`);
    const lw = rf.label.length * 11.5 + 18;
    c.add(`<rect x="${width - padR - lw}" y="${(y - 25).toFixed(1)}" width="${lw}" height="20" rx="4" fill="#FFF1F2" stroke="${col}" stroke-width="0.9"/>`);
    c.add(`<text x="${width - padR - lw / 2}" y="${(y - 11).toFixed(1)}" text-anchor="middle" font-family='${FONT_SANS}' font-size="11.5" font-weight="700" fill="${col}">${esc(rf.label)}</text>`);
  });

  const mainPts = series[0].points;
  const xPos = (i) => padL + (i * plotW) / (mainPts.length - 1);

  mainPts.forEach((p, i) => {
    const x = xPos(i);
    c.add(`<line x1="${x.toFixed(1)}" y1="${padT + plotH}" x2="${x.toFixed(1)}" y2="${padT + plotH + 6}" stroke="#64748B" stroke-width="1.2"/>`);
    c.add(`<text x="${x.toFixed(1)}" y="${padT + plotH + 24}" text-anchor="middle" font-family='${FONT_SANS}' font-size="13" font-weight="600" fill="#0F172A">${esc(p.xLabel)}</text>`);
  });

  series.forEach((s) => {
    const coords = s.points.map((p, i) => [xPos(i), yPos(p.value)]);
    if (s.fillArea) {
      const areaD = `M ${coords[0][0].toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
        coords.map(([x, y]) => `L ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') +
        ` L ${coords[coords.length - 1][0].toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
      c.add(`<path d="${areaD}" fill="${seriesColor(s)}" fill-opacity="0.10"/>`);
    }
    const lineD = coords.map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    c.add(`<path d="${lineD}" fill="none" stroke="${seriesColor(s)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${s.dashed ? 'stroke-dasharray="7,5"' : ''}/>`);
    const seriesIdx = series.indexOf(s);
    coords.forEach(([x, y], idx) => {
      const pt = s.points[idx];
      c.add(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="#FFFFFF" stroke="${seriesColor(s)}" stroke-width="2.6"/>`);
      if (!s.hidePointLabels) {
        const dx = idx === 0 ? (pt.dx ?? 18) : (pt.dx ?? 0);
        let dy = pt.dy ?? (s.labelBelow ? 20 : -12);
        if (pt.dy == null && series.length > 1) {
          const rivalVals = series.filter((o) => o !== s).map((o) => o.points[idx].value);
          const crowded = rivalVals.some((rv) => Math.abs(yPos(rv) - y) < 22);
          if (crowded) dy = pt.value >= Math.max(...rivalVals) ? -14 : 24;
        }
        c.add(`<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-family='${FONT_SANS}' font-size="12.5" font-weight="700" fill="${seriesColor(s)}">${pt.value}${valueSuffix}</text>`);
      }
    });
  });

  annotations.forEach((a) => {
    const pt = series[a.seriesIdx].points[a.ptIdx];
    const x = xPos(a.ptIdx);
    const y = yPos(pt.value);
    const bx = x + (a.dx || 0);
    const by = y + (a.dy || -36);
    c.arrow([[x, y], [bx, by]], '', { tone: a.tone || 'amber', width: 1.4, dashed: true });
    c.note(bx - (a.w || 160) / 2, by - 14, a.w || 160, 28, a.text, a.tone || 'amber');
  });

  if (footerNote) {
    c.note(padL, height - 38, plotW, 26, footerNote, 'slate');
  }
  return c.build();
}
