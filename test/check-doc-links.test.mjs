import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../skill/scripts/check_doc_links.mjs', import.meta.url));

// 最小 PNG 头：签名 + 1x1 尺寸，足够让 pngSize 校验通过。
const TINY_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
]);

function makeWorkspace(t) {
  const dir = mkdtempSync(join(tmpdir(), 'bqd-check-doc-links-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'assets/diagrams'), { recursive: true });
  return dir;
}

function writeDiagram(dir, name) {
  writeFileSync(join(dir, 'assets/diagrams', `${name}.png`), TINY_PNG);
  writeFileSync(join(dir, 'assets/diagrams', `${name}.svg`), '<svg xmlns="http://www.w3.org/2000/svg"/>');
}

function writeDoc(dir, filename, diagram, assetPrefix = './assets/diagrams') {
  const file = join(dir, filename);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `![图](${assetPrefix}/${diagram}.png)\n\n> **图** ｜ [查看矢量原图 SVG](${assetPrefix}/${diagram}.svg)\n`,
  );
}

function run(target, strict = true) {
  const args = [SCRIPT, target];
  if (strict) args.push('--strict');
  return spawnSync(process.execPath, args, { encoding: 'utf8' });
}

test('多文档共享 assets/diagrams 时 strict 模式不误报孤儿文件', (t) => {
  const dir = makeWorkspace(t);
  writeDiagram(dir, '01-a');
  writeDiagram(dir, '02-b');
  writeDoc(dir, 'a.md', '01-a');
  writeDoc(dir, 'b.md', '02-b');

  const result = run(dir);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Summary: 2 doc\(s\), 0 error\(s\), 0 warning\(s\) \[strict\]/);
  assert.match(result.stdout, /no orphan files/);
  assert.doesNotMatch(result.stderr, /orphan file/);
});

test('单文档检查时同目录兄弟 Markdown 的引用可豁免孤儿文件', (t) => {
  const dir = makeWorkspace(t);
  writeDiagram(dir, '01-a');
  writeDiagram(dir, '02-b');
  writeDoc(dir, 'a.md', '01-a');
  writeDoc(dir, 'b.md', '02-b');

  const result = run(join(dir, 'a.md'));
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Summary: 1 doc\(s\), 0 error\(s\), 0 warning\(s\) \[strict\]/);
  assert.doesNotMatch(result.stderr, /orphan file/);
});

test('单文档检查时以 .git 根扫描跨目录共享配图目录的引用', (t) => {
  const dir = makeWorkspace(t);
  mkdirSync(join(dir, '.git'));
  writeDiagram(dir, '01-a');
  writeDiagram(dir, '02-b');
  writeDoc(dir, 'README.md', '01-a');
  writeDoc(dir, 'docs/nested/chapter.md', '02-b', '../../assets/diagrams');

  const result = run(join(dir, 'README.md'));
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Summary: 1 doc\(s\), 0 error\(s\), 0 warning\(s\) \[strict\]/);
  assert.doesNotMatch(result.stderr, /orphan file/);
});

test('单文档检查时无 .git 则以 package.json 所在目录为项目根', (t) => {
  const dir = makeWorkspace(t);
  writeFileSync(join(dir, 'package.json'), '{}');
  writeDiagram(dir, '01-a');
  writeDiagram(dir, '02-b');
  writeDoc(dir, 'README.md', '01-a');
  writeDoc(dir, 'docs/chapter.md', '02-b', '../assets/diagrams');

  const result = run(join(dir, 'README.md'));
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Summary: 1 doc\(s\), 0 error\(s\), 0 warning\(s\) \[strict\]/);
  assert.doesNotMatch(result.stderr, /orphan file/);
});

test('真正未引用的图在 strict 模式仍报错，非 strict 仅警告', (t) => {
  const dir = makeWorkspace(t);
  writeDiagram(dir, '01-a');
  writeDiagram(dir, '99-unused');
  writeDoc(dir, 'a.md', '01-a');

  const strict = run(dir);
  assert.equal(strict.status, 1, strict.stdout + strict.stderr);
  assert.match(strict.stderr, /orphan file .*99-unused\.png/);
  assert.match(strict.stderr, /orphan file .*99-unused\.svg/);
  assert.match(strict.stdout, /Summary: 1 doc\(s\), 2 error\(s\), 0 warning\(s\) \[strict\]/);

  const relaxed = run(dir, false);
  assert.equal(relaxed.status, 0, relaxed.stdout + relaxed.stderr);
  assert.match(relaxed.stderr, /WARN  orphan file .*99-unused\.png/);
  assert.match(relaxed.stdout, /Summary: 1 doc\(s\), 0 error\(s\), 2 warning\(s\)/);
});
