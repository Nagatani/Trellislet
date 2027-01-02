import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { colorDifference } from '../src/guidelines/color-vision';
import { contrast, failingPairs, PAIRS, resolveTokens, tokenColor } from '../src/guidelines/contrast';
import { blankComments } from '../src/guidelines/css';
import { MORE_PAIRS } from '../src/guidelines/high-contrast';

const path = 'src/theme/tokens.css';
const css = blankComments(readFileSync(path, 'utf8'), { line: false });

describe.each(['minimal', 'soft', 'brutal', 'formal', 'classic', 'cyber', 'wa', 'showa'])('%s', (theme) => {
  it.each(['light', 'dark'])('%s のコントラスト比が基準を満たす', (mode) => {
    const tokens = resolveTokens([{ path, css }], { 'data-theme': theme, 'data-mode': mode });
    // 読めない色があると検査から漏れるので、先に確かめる
    const names = new Set(PAIRS.flatMap(({ fg, bg }) => [fg, bg]));
    expect([...names].filter((name) => !tokenColor(tokens, name))).toEqual([]);
    expect(failingPairs(tokens).map(({ fg, bg, ratio, min }) => `${fg} / ${bg}: ${ratio.toFixed(2)}（基準 ${min}）`)).toEqual([]);
  });

  it.each(['light', 'dark'])('%s の高コントラストで、文字は 7:1、枠と塗りは 4.5:1 以上になる', (mode) => {
    const attributes = { 'data-theme': theme, 'data-mode': mode };
    const more = resolveTokens([{ path, css }], { ...attributes, 'data-contrast': 'more' });
    expect(failingPairs(more, MORE_PAIRS).map(({ fg, bg, ratio, min }) => `${fg} / ${bg}: ${ratio.toFixed(2)}（基準 ${min}）`)).toEqual([]);
    // OS の設定で切り替わる色も同じ
    const auto = css.slice(css.indexOf('@media (prefers-contrast: more) {')).replace(/^.*\n/, '').replace(/\}\s*$/, '');
    const switched = resolveTokens([{ path, css: css.slice(0, css.indexOf('@media (prefers-contrast: more) {')) }, { path, css: auto }], { ...attributes, 'data-contrast': 'auto' });
    expect([...switched].map(([name, { value }]) => [name, value])).toEqual([...more].map(([name, { value }]) => [name, value]));
  });

  it('data-contrast を付けなければ、色は変わらない', () => {
    const attributes = { 'data-theme': theme, 'data-mode': 'light' };
    const without = resolveTokens([{ path, css: css.slice(0, css.indexOf("[data-contrast='more']")) }], attributes);
    for (const setting of [{}, { 'data-contrast': 'normal' }] as Array<Record<string, string>>) expect(resolveTokens([{ path, css }], { ...attributes, ...setting }).get('--tl-border')?.value).toBe(without.get('--tl-border')?.value);
  });
});

describe.each(['minimal', 'soft', 'brutal', 'formal', 'classic', 'cyber', 'wa', 'showa'])('%s のグラフの色', (theme) => {
  const SURFACES = ['bg', 'surface', 'surface-raised', 'surface-sunken'];
  describe.each(['light', 'dark'])('%s', (mode) => {
    const tokens = resolveTokens([{ path, css }], { 'data-theme': theme, 'data-mode': mode });
    const colors = (name: string, count: number) => Array.from({ length: count }, (_, i) => tokenColor(tokens, `--tl-chart-${name}${i + 1}`)!);
    const all = [...colors('', 8), ...colors('seq-', 5), ...colors('div-', 5)];

    it('どの面の上でも 3:1 以上になる', () => {
      const ratios = all.flatMap((color) => SURFACES.map((name) => contrast(color, tokenColor(tokens, `--tl-${name}`)!)));
      expect(ratios).toHaveLength(72);
      expect(Math.min(...ratios)).toBeGreaterThanOrEqual(3);
    });

    it('隣り合う色と、先頭の 4 色どうしは、色の見え方が違っても区別できる', () => {
      const palette = colors('', 8);
      const pairs = palette.flatMap((a, i) => palette.slice(i + 1).flatMap((b, j) => (j === 0 || i + 1 + j < 4 ? [[a, b] as const] : [])));
      const closest = (vision: 'normal' | 'protan' | 'deutan' | 'tritan') => Math.min(...pairs.map(([a, b]) => colorDifference(a, b, vision)));
      expect(closest('normal')).toBeGreaterThanOrEqual(0.15);
      for (const vision of ['protan', 'deutan'] as const) expect(closest(vision), vision).toBeGreaterThanOrEqual(0.08);
      expect(closest('tritan')).toBeGreaterThanOrEqual(0.06);
    });

    it('順序の色は、番号が大きいほど背景から離れ、正負の色は中間から両端へ強くなる', () => {
      const surface = tokenColor(tokens, '--tl-surface')!;
      const seq = colors('seq-', 5).map((color) => contrast(color, surface));
      expect(seq).toEqual([...seq].sort((a, b) => a - b));
      const [a, b, , d, e] = colors('div-', 5);
      expect(contrast(a!, surface)).toBeGreaterThan(contrast(b!, surface));
      expect(contrast(e!, surface)).toBeGreaterThan(contrast(d!, surface));
      for (const vision of ['protan', 'deutan'] as const) expect(colorDifference(b!, d!, vision), vision).toBeGreaterThan(0.08);
    });
  });
});

describe('色の見え方の違い', () => {
  it('赤と緑は、1 型と 2 型では近づき、3 型では離れたまま', () => {
    const [red, green] = [[200, 60, 50], [95, 130, 40]] as const;
    const difference = (vision: 'normal' | 'protan' | 'deutan' | 'tritan') => colorDifference([...red], [...green], vision);
    expect(difference('deutan')).toBeLessThan(difference('normal') / 2);
    expect(difference('protan')).toBeLessThan(difference('normal') / 1.5);
    expect(difference('tritan')).toBeGreaterThan(difference('normal') / 1.5);
    expect(colorDifference([1, 2, 3], [1, 2, 3], 'deutan')).toBe(0);
  });

  it('意味色は、色の見え方によっては区別できない組がある（だから、形か文字を必ず添える）', () => {
    const tokens = resolveTokens([{ path, css }], { 'data-theme': 'minimal', 'data-mode': 'light' });
    expect(colorDifference(tokenColor(tokens, '--tl-warning')!, tokenColor(tokens, '--tl-danger')!, 'deutan')).toBeLessThan(0.05);
  });
});

describe('強制カラー', () => {
  /** 背景がなくても分かることを、画像で確かめたもの。 */
  const REVIEWED: Record<string, string> = {
    Checkbox: 'チェックの印と枠が残る',
    RadioGroup: '選んだものは枠が太くなる',
    DataTable: '行の先頭のチェックボックスで分かる',
  };
  const STATE = /:checked|aria-(?:selected|current|pressed)|data-(?:active|selected|state)/;

  it.each(readdirSync('src/components').filter((name) => name.endsWith('.module.css')))('%s は、背景の色だけで状態を示さない', (file) => {
    const name = file.replace('.module.css', '');
    const source = blankComments(readFileSync(`src/components/${file}`, 'utf8'), { line: false });
    const byColor = [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(([, selector, body]) => STATE.test(selector!) && /(?:^|;)\s*background\s*:/.test(body!));
    if (byColor && !REVIEWED[name]) expect(source).toContain('forced-colors: active');
  });
});
