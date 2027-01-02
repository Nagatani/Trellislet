/**
 * 高コントラスト（`data-contrast="more"`）の色を、元のテーマの色から計算する。
 * 色味は保ち、基準に届くまで黒か白へ寄せる。`npm run generate` が tokens.css に書き出す。
 */
import { contrast, PAIRS, toHex, tokenColor, type Pair, type Rgb, type TokenValue } from './contrast.ts';

/** 文字は 7:1、枠・塗り・フォーカスの枠は 4.5:1 以上にする。飾りの区切り線も見えるようにする。 */
export const MORE_PAIRS: readonly Pair[] = [
  ...PAIRS.map((pair) => ({ ...pair, min: pair.min === 4.5 ? 7 : 4.5 })),
  ...['bg', 'surface', 'surface-raised'].map((bg) => ({ fg: '--tl-border', bg: `--tl-${bg}`, min: 4.5 })),
];

const FILLS = ['accent', 'success', 'warning', 'danger', 'info'];
const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

const mix = (from: Rgb, to: Rgb, step: number) => from.map((channel, i) => Math.round(channel + ((to[i]! - channel) * step) / 100)) as Rgb;

/** 変わった色だけを、トークンの名前と 16 進表記で返す。 */
export function moreContrast(tokens: ReadonlyMap<string, TokenValue>): Map<string, string> {
  const colors = new Map<string, Rgb>();
  const get = (name: string) => colors.get(name) ?? tokenColor(tokens, name)!;
  const passes = (color: Rgb, rules: ReadonlyArray<readonly [other: string, min: number]>) => rules.every(([other, min]) => contrast(color, get(other)) >= min);
  const rulesOf = (name: string) => MORE_PAIRS.flatMap(({ fg, bg, min }) => (fg === name ? [[bg, min] as const] : bg === name ? [[fg, min] as const] : []));
  /** 近いほうから試し、最初に届いた色を返す。 */
  const nearest = (name: string, rules = rulesOf(name)): { color: Rgb; step: number } | null => {
    for (let step = 0; step <= 100; step += 1) {
      for (const end of [BLACK, WHITE]) {
        const color = mix(get(name), end, step);
        if (passes(color, rules)) return { color, step };
      }
    }
    return null;
  };
  const set = (name: string, color: Rgb | undefined) => {
    if (!color) throw new Error(`${name} の、高コントラストの色が見つかりません`);
    if (toHex(color) !== toHex(get(name))) colors.set(name, color);
  };

  // 面の色は変えない。面の上に載る色だけを動かす
  for (const name of ['--tl-text', '--tl-text-muted', '--tl-border', '--tl-border-strong', '--tl-focus', '--tl-on-inverse']) set(name, nearest(name)?.color);
  for (const tone of FILLS) {
    set(`--tl-${tone}-text`, nearest(`--tl-${tone}-text`)?.color);
    // 塗りと、その上の文字は組で決める。文字の色を変えないと届かないテーマでは、白か黒に替える
    const [fill, on, hover] = [`--tl-${tone}`, `--tl-on-${tone}`, `--tl-${tone}-hover`];
    const others = rulesOf(fill).filter(([other]) => other !== on);
    const candidates = [get(on), WHITE, BLACK].flatMap((text) => {
      const before = colors.get(on);
      colors.set(on, text);
      const found = nearest(fill, [...others, [on, 7]]);
      if (before) colors.set(on, before);
      else colors.delete(on);
      return found ? [{ ...found, text }] : [];
    });
    const best = candidates.reduce<(typeof candidates)[number] | undefined>((a, b) => (a && a.step <= b.step ? a : b), undefined);
    set(fill, best?.color);
    set(on, best?.text);
    if (!tokens.has(hover)) continue;
    // 押せることが分かるよう、塗りとの違いを残す
    const away = contrast(WHITE, best!.text) > contrast(BLACK, best!.text) ? WHITE : BLACK;
    const moved = passes(get(hover), [[on, 7]]) && toHex(get(hover)) !== toHex(best!.color) ? get(hover) : mix(best!.color, away, 22);
    set(hover, passes(moved, [[on, 7]]) ? moved : mix(best!.color, away, 40));
  }
  return new Map([...colors].map(([name, color]) => [name, toHex(color)]));
}
