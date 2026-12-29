import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { failingPairs, PAIRS, resolveTokens, tokenColor } from '../src/guidelines/contrast';
import { blankComments } from '../src/guidelines/css';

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
});
