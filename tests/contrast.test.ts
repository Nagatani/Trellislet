import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/theme/tokens.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** その属性の html 要素に当たるルールを、記述順に重ねた結果を返す（:where なので詳細度は全部 0）。 */
function resolveTokens(theme: string, mode: string): Record<string, string> {
  const root = document.createElement('html');
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  const doc = document.implementation.createHTMLDocument();
  doc.replaceChild(root, doc.documentElement);
  const tokens: Record<string, string> = {};
  const withoutMedia = css.replace(/@media[^{]+\{[\s\S]*?\}\s*\}/g, '');
  for (const [, selector, body] of withoutMedia.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!root.matches(selector!.trim())) continue;
    for (const [, name, value] of body!.matchAll(/(--[\w-]+):\s*([^;]+);/g)) tokens[name!] = value!.trim();
  }
  return tokens;
}

function luminance(hex: string): number {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(`16 進 6 桁ではない色: ${hex}`);
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

const SURFACES = ['bg', 'surface', 'surface-raised', 'surface-sunken'];
const TONES = ['accent', 'success', 'warning', 'danger', 'info'];

const TEXT_PAIRS: Array<[string, string]> = [
  ...[...SURFACES, 'accent-soft'].flatMap((bg): Array<[string, string]> => [['text', bg], ['text-muted', bg]]),
  ...TONES.flatMap((tone): Array<[string, string]> => [
    [`on-${tone}`, tone],
    [`${tone}-text`, `${tone}-soft`],
    [`${tone}-text`, 'surface'],
    [`${tone}-text`, 'bg'],
    ['text', `${tone}-soft`],
  ]),
  ['text', 'selected'],
  ['text', 'marker'],
  ['on-accent', 'accent-hover'],
  ['on-danger', 'danger-hover'],
  ['on-inverse', 'inverse'],
];
const UI_PAIRS: Array<[string, string]> = [
  ...SURFACES.slice(0, 3).flatMap((bg): Array<[string, string]> => [
    ['border-strong', bg],
    ['focus', bg],
    ['accent', bg],
    ['danger', bg],
  ]),
];

describe.each(['minimal', 'soft', 'brutal', 'formal', 'classic', 'cyber', 'wa', 'showa'])('%s', (theme) => {
  it.each(['light', 'dark'])('%s のコントラスト比が基準を満たす', (mode) => {
    const tokens = resolveTokens(theme, mode);
    const failures = [
      ...TEXT_PAIRS.map((pair) => ({ pair, min: 4.5 })),
      ...UI_PAIRS.map((pair) => ({ pair, min: 3 })),
    ].flatMap(({ pair: [fg, bg], min }) => {
      const ratio = contrast(tokens[`--tl-${fg}`]!, tokens[`--tl-${bg}`]!);
      return ratio < min ? [`${fg} / ${bg}: ${ratio.toFixed(2)}（基準 ${min}）`] : [];
    });
    expect(failures).toEqual([]);
  });
});
