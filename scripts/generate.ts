/**
 * src/components（原本）から次を作る。
 *   - src/react-layer/            React + @layer 版の全体
 *   - src/web-components/tl-*.ts  埋め込み CSS の区間
 *   - src/web-components/lib/     React を使わない計算（date / motion / position / values）の写し
 *
 * --check を付けると書き込まず、差分があれば終了コード 1 で終わる。
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  fillStyleRegion,
  findClassProblems,
  findElementClassProblems,
  toLayeredCss,
  toLayeredTsx,
} from './lib/transform.ts';

const src = join(import.meta.dirname, '../src');
const from = join(src, 'components');
const layerDir = join(src, 'react-layer');
const elementDir = join(src, 'web-components');
const check = process.argv.includes('--check');

const NOTICE = 'src/components から `npm run generate` で生成。直接編集しない。';
const read = (path: string) => readFileSync(path, 'utf8');

const output = new Map<string, string>();
const problems: string[] = [];

for (const entry of readdirSync(from, { recursive: true, encoding: 'utf8' })) {
  const path = join(from, entry);
  if (entry.endsWith('.module.css')) {
    const component = entry.replace('.module.css', '');
    output.set(join(layerDir, `${component}.css`), `/* ${NOTICE} */\n${toLayeredCss(read(path), component)}`);
  } else if (/\.tsx?$/.test(entry)) {
    const component = entry.replace(/\.tsx?$/, '');
    const cssPath = join(from, `${component}.module.css`);
    const source = read(path);
    if (existsSync(cssPath)) problems.push(...findClassProblems(source, read(cssPath), component));
    output.set(join(layerDir, entry), `// ${NOTICE}\n${toLayeredTsx(source, component)}`);
  }
}

for (const file of readdirSync(elementDir).filter((name) => name.endsWith('.ts'))) {
  const next = fillStyleRegion(read(join(elementDir, file)), (component) =>
    read(join(from, `${component}.module.css`)),
  );
  problems.push(...findElementClassProblems(next, file));
  output.set(join(elementDir, file), next);
}

for (const name of ['date.ts', 'focusField.ts', 'motion.ts', 'position.ts', 'values.ts']) {
  output.set(join(elementDir, 'lib', name), `// ${NOTICE}\n${read(join(from, 'lib', name))}`);
}

if (problems.length > 0) {
  console.error(`クラス名の不整合があります。\n${problems.map((problem) => `  - ${problem}`).join('\n')}`);
  process.exit(1);
}

const changed = [...output].filter(([path, text]) => !existsSync(path) || read(path) !== text);
const stale = existsSync(layerDir)
  ? readdirSync(layerDir, { recursive: true, encoding: 'utf8' })
      .filter((entry) => /\.(css|tsx?)$/.test(entry))
      .map((entry) => join(layerDir, entry))
      .filter((path) => !output.has(path))
  : [];

if (check) {
  if (changed.length + stale.length > 0) {
    const files = [...changed.map(([path]) => path), ...stale];
    console.error(`生成物が古くなっています。npm run generate を実行してください。\n  ${files.join('\n  ')}`);
    process.exit(1);
  }
  console.log(`生成物は最新です（${output.size} ファイル）`);
} else {
  for (const [path, text] of changed) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  for (const path of stale) rmSync(path);
  console.log(`${changed.length} ファイルを更新、${stale.length} ファイルを削除しました`);
}
