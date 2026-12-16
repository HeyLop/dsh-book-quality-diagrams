#!/usr/bin/env node
/**
 * Batch SVG -> 2x Retina PNG exporter using a local Chrome/Edge/Chromium.
 *
 * Usage:
 *   node svg_to_png.mjs <svg_file_or_directory> [--out=<out_dir>] [--scale=2] [--chrome=<path>]
 *
 * Notes:
 *   - Output PNG is written next to the SVG unless --out is given.
 *   - --scale=2 produces a 2x PNG (double pixel size, same CSS size).
 *   - Fails loudly when no browser is found, and exits non-zero if any SVG fails.
 *   - Set CHROME_PATH to force a specific browser binary.
 */
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const HOME = process.env.HOME || '';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  path.join(HOME, 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  path.join(HOME, 'Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'),
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/snap/bin/chromium',
].filter(Boolean);

function findChrome(explicit) {
  const candidates = explicit ? [explicit, ...CHROME_CANDIDATES] : CHROME_CANDIDATES;
  for (const p of candidates) {
    try {
      if (p && fs.existsSync(p)) return p;
    } catch {
      /* ignore unreadable candidate */
    }
  }
  throw new Error(
    'Chrome/Chromium executable not found. Install Google Chrome, or pass --chrome=<path>, or set CHROME_PATH.',
  );
}

function parseSvgSize(svgText) {
  const wm = svgText.match(/\bwidth="(\d+(?:\.\d+)?)(?:px)?"/);
  const hm = svgText.match(/\bheight="(\d+(?:\.\d+)?)(?:px)?"/);
  if (wm && hm) return { w: Math.ceil(Number(wm[1])), h: Math.ceil(Number(hm[1])) };
  const vb = svgText.match(/\bviewBox="[^"]*?\s(\d+(?:\.\d+)?)\s(\d+(?:\.\d+)?)"/);
  if (vb) return { w: Math.ceil(Number(vb[1])), h: Math.ceil(Number(vb[2])) };
  return { w: 1200, h: 600 };
}

/** Inline SVGs without width/height would otherwise render at the 300x150 default. */
function ensureSvgSize(svgText, w, h) {
  const hasW = /\bwidth="(\d+(?:\.\d+)?)(?:px)?"/.test(svgText);
  const hasH = /\bheight="(\d+(?:\.\d+)?)(?:px)?"/.test(svgText);
  if (hasW && hasH) return svgText;
  return svgText.replace(/<svg\b/, `<svg width="${w}" height="${h}"`);
}

async function main() {
  const args = process.argv.slice(2);
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: node svg_to_png.mjs <svg_file_or_dir> [--out=<dir>] [--scale=2] [--chrome=<path>]');
    process.exit(1);
  }
  const flag = (name) => args.find((a) => a.startsWith(`--${name}=`));
  const outArg = flag('out');
  const scaleRaw = flag('scale');
  const chromeArg = flag('chrome');
  const scale = scaleRaw ? Number(scaleRaw.split('=')[1]) : 2;
  if (!Number.isFinite(scale) || scale < 1 || scale > 4) {
    console.error(`Invalid --scale=${scaleRaw?.split('=')[1]}; expected 1..4`);
    process.exit(1);
  }

  const absTarget = path.resolve(target);
  const stat = fs.statSync(absTarget);
  const svgFiles = stat.isDirectory()
    ? fs
        .readdirSync(absTarget)
        .filter((f) => f.toLowerCase().endsWith('.svg'))
        .sort()
        .map((f) => path.join(absTarget, f))
    : [absTarget];

  if (svgFiles.length === 0) {
    console.error('No .svg files found in:', absTarget);
    process.exit(1);
  }

  const outDir = outArg ? path.resolve(outArg.split('=')[1]) : stat.isDirectory() ? absTarget : path.dirname(absTarget);
  fs.mkdirSync(outDir, { recursive: true });

  const chromePath = findChrome(chromeArg ? chromeArg.split('=')[1] : undefined);
  console.log(`Using browser: ${chromePath}`);

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=none'],
  });

  const failures = [];
  try {
    const page = await browser.newPage();
    for (let i = 0; i < svgFiles.length; i++) {
      const svgFile = svgFiles[i];
      const label = `[${i + 1}/${svgFiles.length}] ${path.basename(svgFile)}`;
      try {
        const raw = fs.readFileSync(svgFile, 'utf8');
        const { w, h } = parseSvgSize(raw);
        const svgText = ensureSvgSize(raw, w, h);
        const outPng = path.join(outDir, path.basename(svgFile, '.svg') + '.png');

        await page.setViewport({ width: w, height: h, deviceScaleFactor: scale });
        await page.setContent(
          `<!doctype html><html><body style="margin:0;padding:0;background:#fff;"><style>svg{display:block}</style>${svgText}</body></html>`,
        );
        const handle = await page.$('svg');
        if (!handle) throw new Error('no <svg> element found in file');
        await handle.screenshot({ path: outPng, type: 'png' });

        const bytes = fs.statSync(outPng).size;
        console.log(`${label} (${w}x${h}) -> ${path.basename(outPng)} (${bytes} bytes, @${scale}x)`);
      } catch (err) {
        failures.push({ file: svgFile, error: String(err && err.message ? err.message : err) });
        console.error(`${label} FAILED: ${err && err.message ? err.message : err}`);
      }
    }
  } finally {
    await browser.close();
  }

  if (failures.length > 0) {
    console.error(`\n${failures.length} SVG(s) failed to export:`);
    for (const f of failures) console.error(` - ${f.file}: ${f.error}`);
    process.exit(1);
  }
  console.log(`\nDone: ${svgFiles.length} PNG(s) written to ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
