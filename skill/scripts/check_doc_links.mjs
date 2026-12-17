#!/usr/bin/env node
/**
 * Verify the Markdown side of the diagram contract.
 *
 * Usage:
 *   node check_doc_links.mjs <doc.md|doc_dir> [--diagrams=assets/diagrams] [--strict]
 *
 * Exit code 1 when a hard problem exists:
 *   - an image / SVG link points at a missing or empty file
 *   - the document still contains a raw Mermaid / xychart-beta block
 * 0 otherwise; warnings (duplicate image, PNG without SVG link, orphan files)
 * only fail the run when --strict is passed.
 */
import fs from 'node:fs';
import path from 'node:path';

const IMAGE_RE = /!\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^\s)"']+))(?:\s+["'][^"']*["'])?\s*\)/g;
const LINK_RE = /(?<!!)\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)"']+))(?:\s+["'][^"']*["'])?\s*\)/g;
const SKIP_PREFIX = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i;

function walkMarkdown(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const out = [];
  const visit = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        visit(p);
      } else if (entry.name.endsWith('.md')) {
        out.push(p);
      }
    }
  };
  visit(target);
  return out.sort();
}

function findProjectRoot(startDir) {
  const fallback = path.resolve(startDir);
  let dir = fallback;
  while (true) {
    if (fs.existsSync(path.join(dir, '.git')) || fs.existsSync(path.join(dir, 'package.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return fallback;
    dir = parent;
  }
}

function walkFiles(dir, predicate) {
  const out = [];
  const visit = (d) => {
    let entries;
    try {
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (entry.name.startsWith('.')) continue;
        visit(p);
      } else if (predicate(entry.name)) {
        out.push(p);
      }
    }
  };
  visit(dir);
  return out.sort();
}

function pngSize(file) {
  try {
    const buf = fs.readFileSync(file);
    if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) return null;
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), bytes: buf.length };
  } catch {
    return null;
  }
}

function stripFenced(text) {
  const lines = text.split(/\r?\n/);
  const kept = [];
  const rawBlocks = [];
  let fence = null;
  lines.forEach((line, index) => {
    const m = line.match(/^\s*(```+|~~~+)\s*([^\s`]*)/);
    if (fence) {
      const close = line.match(/^\s*(```+|~~~+)\s*$/);
      if (close && close[1][0] === fence.ch) {
        fence = null;
        kept.push(' '.repeat(line.length));
        return;
      }
      if (fence.lang && /^(mermaid|xychart-beta|xychart)$/i.test(fence.lang)) rawBlocks.push({ line: fence.line, lang: fence.lang });
      kept.push(' '.repeat(line.length));
      return;
    }
    if (m) {
      fence = { ch: m[1][0], lang: m[2] || '', line: index + 1 };
      kept.push(' '.repeat(line.length));
      return;
    }
    kept.push(line);
  });
  return { masked: kept.join('\n'), rawBlocks };
}

function collectRefs(text, docDir) {
  const refs = [];
  for (const m of text.matchAll(IMAGE_RE)) {
    const raw = (m[2] || m[3] || '').trim();
    if (!raw || SKIP_PREFIX.test(raw)) continue;
    refs.push({ raw, absolute: path.resolve(docDir, decodeURI(raw)), kind: 'image' });
  }
  for (const m of text.matchAll(LINK_RE)) {
    const raw = (m[1] || m[2] || '').trim();
    if (!raw || SKIP_PREFIX.test(raw)) continue;
    if (!/\.(?:svg|png|jpe?g|webp)$/i.test(raw)) continue;
    refs.push({ raw, absolute: path.resolve(docDir, decodeURI(raw)), kind: 'link' });
  }
  return refs;
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const diagramArg = args.find((a) => a.startsWith('--diagrams='));
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: node check_doc_links.mjs <doc.md|doc_dir> [--diagrams=assets/diagrams] [--strict]');
    process.exit(1);
  }

  const targetPath = path.resolve(target);
  const docs = walkMarkdown(targetPath);
  if (docs.length === 0) {
    console.error('No .md files found in', target);
    process.exit(1);
  }

  let errors = 0;
  let warnings = 0;
  const referenced = new Set();

  // 先收集全部引用再统一检查：多份文档共用 assets/diagrams 时，
  // 逐文档检查会把后面文档引用的图片误报为孤儿文件。
  const entries = [];
  for (const doc of docs) {
    const docDir = path.dirname(doc);
    const text = fs.readFileSync(doc, 'utf8');
    const { masked, rawBlocks } = stripFenced(text);
    const refs = collectRefs(masked, docDir);
    for (const ref of refs) referenced.add(ref.absolute);
    entries.push({ doc, docDir, rel: path.relative(process.cwd(), doc) || doc, rawBlocks, refs });
  }

  // 单文档检查时，项目内其他 Markdown 共用 diagrams 目录的引用只用于孤儿豁免，
  // 不检查这些文档自身的链接和格式。项目根取最近的 .git 或 package.json 所在目录。
  if (fs.statSync(targetPath).isFile()) {
    const projectRoot = findProjectRoot(path.dirname(targetPath));
    for (const doc of walkMarkdown(projectRoot)) {
      if (doc === targetPath) continue;
      const docDir = path.dirname(doc);
      const { masked } = stripFenced(fs.readFileSync(doc, 'utf8'));
      for (const ref of collectRefs(masked, docDir)) referenced.add(ref.absolute);
    }
  }

  const checkedDiagramsDirs = new Set();
  for (const { docDir, rel, rawBlocks, refs } of entries) {
    console.log(`\n== ${rel} ==`);

    if (rawBlocks.length > 0) {
      errors += rawBlocks.length;
      for (const b of rawBlocks) console.error(`  ERROR raw ${b.lang} block at line ${b.line}: replace it with an SVG -> PNG diagram`);
    }

    const seen = new Map();
    const svgTargets = new Set();

    for (const ref of refs) {
      if (ref.kind === 'link') svgTargets.add(ref.absolute);
      const prev = seen.get(ref.absolute);
      if (prev) {
        warnings++;
        console.warn(`  WARN  duplicate reference (${prev.kind}/${ref.kind}) -> ${ref.raw}`);
        continue;
      }
      seen.set(ref.absolute, ref);

      if (!fs.existsSync(ref.absolute)) {
        errors++;
        console.error(`  ERROR missing file (${ref.kind}) -> ${ref.raw}`);
        continue;
      }
      const size = fs.statSync(ref.absolute).size;
      if (size === 0) {
        errors++;
        console.error(`  ERROR empty file (${ref.kind}) -> ${ref.raw}`);
        continue;
      }
      if (ref.absolute.toLowerCase().endsWith('.png')) {
        const dim = pngSize(ref.absolute);
        if (!dim) {
          errors++;
          console.error(`  ERROR not a valid PNG -> ${ref.raw}`);
        } else {
          console.log(`  OK    png ${dim.w}x${dim.h} (${(dim.bytes / 1024).toFixed(0)} KB) -> ${ref.raw}`);
        }
        const svgPath = ref.absolute.replace(/\.png$/i, '.svg');
        if (!fs.existsSync(svgPath)) {
          warnings++;
          console.warn(`  WARN  missing source SVG for ${path.basename(ref.absolute)} (expected ${path.basename(svgPath)})`);
        }
      } else {
        console.log(`  OK    file ${(size / 1024).toFixed(1)} KB -> ${ref.raw}`);
      }
    }

    for (const svg of [...svgTargets]) {
      if (!fs.existsSync(svg)) continue;
      const png = svg.replace(/\.svg$/i, '.png');
      if (!seen.has(png)) {
        warnings++;
        console.warn(`  WARN  SVG linked without its PNG -> ${path.relative(process.cwd(), svg)}`);
      }
    }

    const diagramsDir = path.resolve(docDir, diagramArg ? diagramArg.split('=')[1] : 'assets/diagrams');
    if (!checkedDiagramsDirs.has(diagramsDir) && fs.existsSync(diagramsDir) && fs.statSync(diagramsDir).isDirectory()) {
      checkedDiagramsDirs.add(diagramsDir);
      const files = walkFiles(diagramsDir, (name) => /\.(?:png|svg)$/i.test(name));
      const orphans = files.filter((f) => !referenced.has(f));
      if (orphans.length > 0) {
        const msg = (f) => `  WARN  orphan file in ${path.relative(process.cwd(), diagramsDir)} -> ${path.relative(diagramsDir, f)}`;
        if (strict) {
          errors += orphans.length;
          orphans.forEach((f) => console.error(msg(f)));
        } else {
          warnings += orphans.length;
          orphans.forEach((f) => console.warn(msg(f)));
        }
      } else if (files.length > 0) {
        console.log(`  OK    no orphan files in ${path.relative(process.cwd(), diagramsDir) || diagramsDir}`);
      }
    }
  }

  console.log(`\nSummary: ${docs.length} doc(s), ${errors} error(s), ${warnings} warning(s)${strict ? ' [strict]' : ''}`);
  process.exit(errors > 0 ? 1 : 0);
}

main();
