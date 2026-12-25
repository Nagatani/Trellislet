/**
 * 必要なファイルだけを別プロジェクトへ書き出す。
 *
 *   npm run export -- button modal --format modules --out ../my-app/src/trellislet
 *
 *   --format  modules（既定） | layer | elements
 *   --out     書き出し先。既定は exports/<format>
 *   --js      elements を、ビルドなしで読み込める .js にする
 *   --force   既存のファイルを上書きする
 *   部品名を省くと、すべての部品を書き出す
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { collectFiles, FORMAT_DIR, type Format } from '../src/docs/lib/files.ts';
import { toKebab } from './lib/transform.ts';

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    format: { type: 'string', default: 'modules' },
    out: { type: 'string' },
    js: { type: 'boolean', default: false },
    force: { type: 'boolean', default: false },
  },
});
if (!(values.format in FORMAT_DIR)) {
  fail(`--format は ${Object.keys(FORMAT_DIR).join(' / ')} のどれかを指定してください`);
}
const format = values.format as Format;
if (values.js && format !== 'elements') fail('--js は --format elements と一緒に使ってください');

const src = join(import.meta.dirname, '../src');
const out = resolve(values.out ?? join('exports', format));
const dir = FORMAT_DIR[format];

const sources = Object.fromEntries(
  [dir, 'theme'].flatMap((folder) =>
    readdirSync(join(src, folder), { recursive: true, encoding: 'utf8' })
      .filter((name) => /\.(css|tsx?)$/.test(name))
      .map((name) => {
        const path = `${folder}/${name.replaceAll('\\', '/')}`;
        return [path, readFileSync(join(src, path), 'utf8')];
      }),
  ),
);

/** `button` / `text-input` / `tl-input` のような指定名と、入口のファイルの対応。 */
const available = new Map(
  Object.keys(sources).flatMap((path): Array<[string, string]> => {
    const name = path.match(format === 'elements' ? /^[^/]+\/tl-([\w-]+)\.ts$/ : /^[^/]+\/(\w+)\.tsx$/)?.[1];
    return name && name !== 'base' ? [[toKebab(name), path]] : [];
  }),
);

const entries = positionals.length
  ? positionals.map(
      (name) =>
        available.get(toKebab(name).replace(/^tl-/, '')) ??
        fail(`${name} はこの形式にありません。\n使える名前: ${[...available.keys()].join(', ')}`),
    )
  : [`${dir}/index.ts`];

/** import に拡張子を補い、型を取り除く。 */
const toJs = (code: string) =>
  stripTypeScriptTypes(code).replace(/(\b(?:from|import)\s+'\.[^']+)'/g, "$1.js'").replace(/[ \t]+$/gm, '');

const files = collectFiles(entries, sources).map((path) => {
  const code = sources[path]!;
  return values.js && path.endsWith('.ts')
    ? { target: join(out, path.replace(/\.ts$/, '.js')), code: toJs(code) }
    : { target: join(out, path), code };
});

let written = 0;
let skipped = 0;
for (const { target, code } of files) {
  if (existsSync(target) && !values.force && readFileSync(target, 'utf8') !== code) {
    console.warn(`変更済みのため残しました: ${relative(process.cwd(), target)}（上書きするには --force）`);
    skipped++;
    continue;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, code);
  written++;
}
console.log(`${written} ファイルを ${relative(process.cwd(), out) || '.'} に書き出しました${skipped ? `（${skipped} ファイルは維持）` : ''}`);
if (skipped) process.exitCode = 1;
