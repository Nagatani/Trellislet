/** 色のトークンの組み合わせと、コントラスト比の計算。 */
import { parseCss, splitTop } from './css.ts';

export type Rgb = [number, number, number];

/** 不透明な色だけを読む。読めないものは null。 */
export function parseColor(value: string): Rgb | null {
  const text = value.trim().toLowerCase();
  if (text === 'white') return [255, 255, 255];
  if (text === 'black') return [0, 0, 0];
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/.exec(text)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((char) => char + char).join('') : hex;
    return [0, 2, 4].map((at) => Number.parseInt(full.slice(at, at + 2), 16)) as Rgb;
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*\)$/.exec(text);
  return rgb ? ([Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] as Rgb) : null;
}

export const toHex = (rgb: Rgb) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

export interface Pair {
  fg: string;
  bg: string;
  min: number;
}

const SURFACES = ['bg', 'surface', 'surface-raised', 'surface-sunken'];
const TONES = ['accent', 'success', 'warning', 'danger', 'info'];
const pair = (min: number) => ([fg, bg]: readonly [string, string]): Pair => ({ fg: `--tl-${fg}`, bg: `--tl-${bg}`, min });

/** 重ねて使う色の組。文字は 4.5:1、入力欄の輪郭・塗り・フォーカスの枠は 3:1 以上にする。 */
export const PAIRS: readonly Pair[] = [
  ...[
    ...[...SURFACES, 'accent-soft'].flatMap((bg) => [['text', bg], ['text-muted', bg]] as const),
    ...TONES.flatMap((tone) => [
      [`on-${tone}`, tone],
      [`${tone}-text`, `${tone}-soft`],
      [`${tone}-text`, 'surface'],
      [`${tone}-text`, 'bg'],
      ['text', `${tone}-soft`],
    ] as const),
    ['text', 'selected'],
    ['text', 'marker'],
    ['on-accent', 'accent-hover'],
    ['on-danger', 'danger-hover'],
    ['on-inverse', 'inverse'],
  ].map((names) => pair(4.5)(names as [string, string])),
  ...SURFACES.slice(0, 3)
    .flatMap((bg) => ['border-strong', 'focus', 'accent', 'danger'].map((fg) => [fg, bg] as const))
    .map(pair(3)),
];

/**
 * `<html data-theme data-mode>` に当たるセレクタなら詳細度を、当たらないか読めなければ null を返す。
 * トークンの宣言に使う書き方（`:root` `html` 属性 `:where()` `:is()` `:not()`）だけを読む。
 */
export function matchRoot(selector: string, attributes: Readonly<Record<string, string>>): number | null {
  let best: number | null = null;
  for (const item of splitTop(selector, /,/)) {
    const score = matchCompound(item, attributes);
    if (score !== null) best = Math.max(best ?? 0, score);
  }
  return best;
}

function matchCompound(selector: string, attributes: Readonly<Record<string, string>>): number | null {
  let rest = selector;
  let score = 0;
  while (rest) {
    const simple = /^(?::root|(html)|\*|\[([\w-]+)(?:=(?:'([^']*)'|"([^"]*)"|([\w-]+)))?\])/.exec(rest);
    if (simple) {
      const [all, html, name] = simple;
      if (name) {
        const expected = simple[3] ?? simple[4] ?? simple[5];
        const actual = attributes[name];
        if (actual === undefined || (expected !== undefined && actual !== expected)) return null;
      }
      score += html ? 1 : all === '*' ? 0 : 10;
      rest = rest.slice(all.length);
      continue;
    }
    const call = /^:(where|is|not)\(/.exec(rest);
    if (!call) return null;
    let end = call[0].length;
    for (let depth = 1; depth > 0; end += 1) {
      if (end >= rest.length) return null;
      if (rest[end] === '(') depth += 1;
      if (rest[end] === ')') depth -= 1;
    }
    const inner = matchRoot(rest.slice(call[0].length, end - 1), attributes);
    if (call[1] === 'not' ? inner !== null : inner === null) return null;
    if (call[1] === 'is') score += inner!;
    if (call[1] === 'not') score += 10;
    rest = rest.slice(end);
  }
  return score;
}

export interface TokenSource {
  path: string;
  /** コメントを消した CSS。 */
  css: string;
}

export interface TokenValue {
  value: string;
  path: string;
  index: number;
}

/**
 * その属性の html 要素で有効になるトークンを、宣言の場所と一緒に返す。
 * `@media` や `@layer` の中は読まない（`@layer` の宣言は、レイヤーに入っていない tokens.css に負ける）。
 */
export function resolveTokens(sources: readonly TokenSource[], attributes: Readonly<Record<string, string>>): Map<string, TokenValue> {
  const found = new Map<string, TokenValue & { score: number }>();
  for (const { path, css } of sources) {
    for (const { selectors, at, declarations } of parseCss(css)) {
      if (at.length > 0 || selectors.length !== 1) continue;
      const custom = declarations.filter(({ prop }) => prop.startsWith('--'));
      if (custom.length === 0) continue;
      const score = matchRoot(selectors[0]!, attributes);
      if (score === null) continue;
      for (const { prop, value, index } of custom) {
        if ((found.get(prop)?.score ?? 0) <= score) found.set(prop, { value, path, index, score });
      }
    }
  }
  return found;
}

/** `var()` をたどって色を求める。 */
export function tokenColor(tokens: ReadonlyMap<string, TokenValue>, name: string, depth = 0): Rgb | null {
  const value = tokens.get(name)?.value;
  if (value === undefined || depth > 8) return null;
  const reference = /^var\(\s*(--[\w-]+)\s*\)$/.exec(value)?.[1];
  return reference ? tokenColor(tokens, reference, depth + 1) : parseColor(value);
}

export interface PairFailure extends Pair {
  ratio: number;
}

export function failingPairs(tokens: ReadonlyMap<string, TokenValue>, pairs: readonly Pair[] = PAIRS): PairFailure[] {
  return pairs.flatMap((item) => {
    const fg = tokenColor(tokens, item.fg);
    const bg = tokenColor(tokens, item.bg);
    if (!fg || !bg) return [];
    const ratio = contrast(fg, bg);
    return ratio < item.min ? [{ ...item, ratio }] : [];
  });
}

/**
 * すべての画面で基準を満たす、いちばん近い色を探す。黒か白へ少しずつ寄せ、見つからなければ null。
 */
export function nearestPassing(name: string, contexts: ReadonlyArray<ReadonlyMap<string, TokenValue>>): string | null {
  const start = contexts[0] && tokenColor(contexts[0], name);
  if (!start) return null;
  const against = contexts.flatMap((tokens) =>
    PAIRS.flatMap(({ fg, bg, min }) => {
      const other = fg === name ? bg : bg === name ? fg : null;
      const color = other && tokenColor(tokens, other);
      return color ? [{ color, min }] : [];
    }),
  );
  for (let step = 1; step <= 50; step += 1) {
    for (const end of [0, 255]) {
      const mixed = start.map((channel) => Math.round(channel + ((end - channel) * step) / 50)) as Rgb;
      if (against.every(({ color, min }) => contrast(mixed, color) >= min)) return toHex(mixed);
    }
  }
  return null;
}
