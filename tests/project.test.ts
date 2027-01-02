// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  className,
  fillStyleRegion,
  findClassProblems,
  toLayeredCss,
  toLayeredTsx,
} from '../scripts/lib/transform';

const read = (path: string) => readFileSync(path, 'utf8');
const filesIn = (dir: string) =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((name) => /\.(tsx?|css)$/.test(name));

describe('依存ゼロの維持', () => {
  it('package.json に dependencies がない', () => {
    expect(JSON.parse(read('package.json'))).not.toHaveProperty('dependencies');
  });

  it.each([
    ['src/components', /^(react|react-dom)$/],
    ['src/react-layer', /^(react|react-dom)$/],
    ['src/web-components', /^$/],
  ])('%s が外部パッケージを import していない', (dir, allowed) => {
    const external = filesIn(dir).flatMap((file) =>
      [...read(`${dir}/${file}`).matchAll(/(?:\bfrom|^import) '([^.'][^']*)'/gm)]
        .map((match) => match[1]!)
        .filter((name) => !allowed.test(name)),
    );
    expect(external).toEqual([]);
  });

  it('コンポーネントが使うトークンは、すべて tokens.css に定義されている', () => {
    const defined = new Set(read('src/theme/tokens.css').match(/--tl-[\w-]+(?=:)/g));
    const used = ['src/components', 'src/web-components'].flatMap((dir) =>
      filesIn(dir).flatMap((file) => read(`${dir}/${file}`).match(/(?<=var\()--tl-[\w-]+/g) ?? []),
    );
    expect([...new Set(used)].filter((name) => !defined.has(name))).toEqual([]);
  });
});

describe('テーマごとの動き', () => {
  const css = read('src/theme/tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = new Map(
    [...css.matchAll(/\[data-motion='(\w+)'\]\) \{([^}]*)\}/g)].map(([, name, body]) => [
      name!,
      new Map([...body!.matchAll(/(--tl-[\w-]+): ([^;]+);/g)].map(([, token, value]) => [token!, value!])),
    ]),
  );
  const themes = [...new Set([...css.matchAll(/\[data-theme='(\w+)'\]/g)].map(([, name]) => name!))];

  it.each(themes)('%s に、同じ種類のトークンがそろっている', (theme) => {
    expect([...blocks.get(theme)!.keys()]).toEqual([...blocks.get('minimal')!.keys()]);
  });

  it.each(themes)('%s の長さは --tl-duration への倍率（動きを減らす設定で 0 になる）', (theme) => {
    for (const phase of ['enter', 'exit']) {
      expect(blocks.get(theme)!.get(`--tl-${phase}-duration`)).toMatch(/^(calc\(var\(--tl-duration\) \* [\d.]+\)|var\(--tl-duration\))$/);
    }
  });

  it.each(themes)('%s の Drawer の緩急は行きすぎない', (theme) => {
    const ease = blocks.get(theme)!.get('--tl-slide-ease')!;
    const [, y1, , y2] = [...ease.matchAll(/[\d.-]+(?=[,)])/g)].map(([value]) => Number(value));
    if (ease.startsWith('cubic-bezier')) expect([y1! >= 0 && y1! <= 1, y2! >= 0 && y2! <= 1]).toEqual([true, true]);
    else expect(ease).toMatch(/^(steps\(\d+, end\)|var\(--tl-ease\))$/);
  });
});

it('React の部品には、すべて Web Components 版がある', () => {
  // 名前の違うもの、要素ではなく setIcons() で受け持つもの、中だけで使うもの
  const renamed: Record<string, string> = { ChartFrame: 'bar-chart', IconButton: 'button', TextInput: 'input', ProgressBar: 'progress', IconSetProvider: 'base', LocaleProvider: 'base' };
  const elements = filesIn('src/web-components');
  const missing = filesIn('src/components')
    .filter((name) => /^\w+\.tsx$/.test(name))
    .map((name) => name.replace('.tsx', ''))
    .filter((name) => !elements.includes(`tl-${renamed[name] ?? name.replace(/(?<=[a-z])[A-Z]/g, '-$&').toLowerCase()}.ts`));
  expect(missing).toEqual([]);
});

describe('形式の変換', () => {
  const css = `/* .root の説明 */
.root {
  padding: 0.5rem;
}

@media (min-width: 40.5rem) {
  .root:has(.iconBox) > .label {
    gap: 1.5em;
  }
}
`;

  it('クラス名に接頭辞を付け、小数や @ルールには触れない', () => {
    const out = toLayeredCss(css, 'TextInput');
    expect(out).toMatch(/^@layer trellislet \{\n/);
    expect(out).toContain('.tl-text-input:has(.tl-text-input__icon-box) > .tl-text-input__label {');
    expect(out).toContain('@media (min-width: 40.5rem) {');
    expect(out).toContain('padding: 0.5rem;');
    expect(className('Button', 'root')).toBe('tl-button');
  });

  it('TSX の import とクラス参照を置き換える', () => {
    const tsx = `import styles from './Tag.module.css';\n<b className={styles.root}><i className={cx(styles.icon, x)} /></b>`;
    expect(toLayeredTsx(tsx, 'Tag')).toBe(
      `import './Tag.css';\n<b className="tl-tag"><i className={cx('tl-tag__icon', x)} /></b>`,
    );
  });

  it('クラスの過不足を検出する', () => {
    expect(findClassProblems('styles.root styles.missing', css, 'X')).toEqual([
      'X: .missing が CSS にない',
      'X: .iconBox が TSX で使われていない',
      'X: .label が TSX で使われていない',
    ]);
  });

  it('Web Components の区間を埋めても、二度目で変わらない', () => {
    const source = 'a\n// #region styles: Tag\n// #endregion\nb';
    const once = fillStyleRegion(source, () => css);
    expect(once).toContain('.tl-tag:has(');
    expect(fillStyleRegion(once, () => css)).toBe(once);
  });
});

it('部品の CSS に、文字の大きさと行間の固定値を書いていない', () => {
  const fixed = filesIn('src/components')
    .filter((file) => file.endsWith('.css'))
    .flatMap((file) => [...read(`src/components/${file}`).matchAll(/font-size: [\d.]+(?:rem|px);|line-height: (?:1|1\.25|1\.4|1\.5|1\.6|1\.8);/g)].map(([found]) => `${file}: ${found}`));
  expect(fixed).toEqual([]);
});

it('利用者のプロジェクトに入るコードは、ES2022 までの機能で書いている', () => {
  const found = ['src/components', 'src/web-components', 'src/templates'].flatMap((dir) =>
    filesIn(dir)
      .filter((file) => /\.tsx?$/.test(file))
      .flatMap((file) => [...read(`${dir}/${file}`).matchAll(/\.(?:findLast|findLastIndex|toSorted|toReversed|toSpliced|with)\(/g)].map(([use]) => `${dir}/${file}: ${use}`)),
  );
  expect(found).toEqual([]);
});
