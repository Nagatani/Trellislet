// src/components から `npm run generate` で生成。直接編集しない。
/** グラフの計算。画面には触れない。位置は、描く範囲の下端（横向きの棒では左端）を 0、反対の端を 100 とする割合で返す。 */

export interface ChartSeries {
  name: string;
  /** `categories` と同じ順の値。ない所は `null` にする（0 とは区別される）。 */
  values: ReadonlyArray<number | null>;
  /** `--tl-chart-1`〜`8` の番号。省くと並び順。絞り込みで系列が減るときは、色が変わらないように指定する。 */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
}

import type { Translate } from './locale';

/** 目標や平均など、比べる基準の線。 */
export interface ChartReference {
  label: string;
  value: number;
}

export interface ChartBar {
  series: number;
  value: number;
  from: number;
  size: number;
  /** 角を丸める端。積み上げの途中は `null`。 */
  end: 'max' | 'min' | null;
  /** 積み上げで、隣との間に隙間を空ける側。 */
  gap: 'max' | 'min' | null;
}

const clean = (value: number) => Number(value.toPrecision(12));

/** 切りのよい目盛り。最小と最大は、必ず目盛りの上に来る。 */
export function niceTicks(min: number, max: number, count: number): number[] {
  const span = max - min || Math.abs(max) || 1;
  const power = 10 ** Math.floor(Math.log10(span / count));
  const step = [1, 2, 2.5, 5, 10].map((unit) => unit * power).find((unit) => span / unit <= count)!;
  const first = Math.floor(clean(min / step));
  const last = Math.max(first + 1, Math.ceil(clean(max / step)));
  return Array.from({ length: last - first + 1 }, (_, i) => clean((first + i) * step));
}

export interface ChartInput {
  kind: 'bar' | 'line';
  categories: readonly string[];
  series: readonly ChartSeries[];
  stacked: boolean;
  zero: boolean;
  reference?: ChartReference | null | undefined;
  size: 'sm' | 'md' | 'lg';
}

const TICKS = { sm: 3, md: 4, lg: 5 };
/** 描く範囲の高さ（rem）。ChartFrame.module.css の `--_height` と同じにする。 */
const HEIGHTS = { sm: 9, md: 14, lg: 20 };

export const isValue = (value: number | null | undefined): value is number => typeof value === 'number' && Number.isFinite(value);

export function layoutChart({ kind, categories, series, stacked, zero, reference, size }: ChartInput) {
  const count = categories.length;
  const at = (index: number, category: number) => {
    const value = series[index]!.values[category];
    return isValue(value) ? value : null;
  };
  const columns = categories.map((_, category) => series.map((_, index) => at(index, category)));
  const sum = (values: Array<number | null>, sign: 1 | -1) => values.reduce<number>((total, value) => (value !== null && value * sign > 0 ? total + value : total), 0);
  const stack = kind === 'bar' && stacked;
  const extremes = columns.flatMap((values) => (stack ? [sum(values, 1), sum(values, -1)] : values.filter(isValue)));
  const empty = !columns.some((values) => values.some((value) => value !== null));
  if (reference) extremes.push(reference.value);
  // 棒は長さで比べるので、必ず 0 から描く
  if (kind === 'bar' || zero || extremes.length === 0) extremes.push(0);
  const ticks = niceTicks(extremes.reduce((a, b) => Math.min(a, b)), extremes.reduce((a, b) => Math.max(a, b)), TICKS[size]);
  const [min, max] = [ticks[0]!, ticks.at(-1)!];
  const place = (value: number) => clean(((value - min) / (max - min)) * 100);

  const bands = columns.map((values) => {
    if (kind === 'line') return [];
    if (!stack) {
      return values.map((value, index): ChartBar[] => {
        if (!value) return [];
        const [from, to] = [place(Math.min(0, value)), place(Math.max(0, value))];
        return [{ series: index, value, from, size: clean(to - from), end: value > 0 ? 'max' : 'min', gap: null }];
      });
    }
    const last = { max: values.map((value) => value !== null && value > 0).lastIndexOf(true), min: values.map((value) => value !== null && value < 0).lastIndexOf(true) };
    const total = { max: 0, min: 0 };
    return [
      values.flatMap((value, index): ChartBar[] => {
        if (!value) return [];
        const side = value > 0 ? 'max' : 'min';
        const before = total[side];
        total[side] += value;
        const [from, to] = [place(Math.min(before, total[side])), place(Math.max(before, total[side]))];
        const outer = last[side] === index;
        return [{ series: index, value, from, size: clean(to - from), end: outer ? side : null, gap: outer ? null : side }];
      }),
    ];
  });

  // 文字の幅は、全角 1・半角 0.6 として見積もる。項目の少ない棒グラフは、間引かずに名前を折り返す
  const widest = Math.max(0, ...categories.map((name) => [...name].reduce((width, char) => width + (/[\u0020-\u007e]/.test(char) ? 0.6 : 1), 0)));
  const skip = (most: number, room: number) => Math.ceil(Math.max(count / most, kind === 'line' || count > 6 ? (count * (widest + 0.8)) / room : 0));

  const x = (category: number) => clean(((category + 0.5) / count) * 100);
  const lines = series.map((_, index) => {
    if (kind === 'bar') return { path: '', dots: [], last: null };
    const points = categories.map((_, category) => {
      const value = at(index, category);
      return value === null ? null : { category, y: place(value) };
    });
    // 値のない所は線を切る。0 に落ちたようにも、つながっているようにも見せない
    const path = points.map((point, i) => (point ? `${points[i - 1] ? 'L' : 'M'}${x(i)} ${clean(100 - point.y)}` : '')).join('');
    const last = points.filter((point) => point !== null).at(-1) ?? null;
    // 前後に値のない点は線にならないので、丸で示す
    const dots = points.filter((point, i) => point !== null && (point === last || (!points[i - 1] && !points[i + 1]))).map((point) => point!);
    return { path, dots, last };
  });

  // 線の名前は、右端で重ならないときだけ添える。重なるときは凡例だけで示す
  const ends = lines.flatMap(({ last }, index) => (last && last.category === count - 1 ? [{ series: index, y: last.y }] : []));
  const sorted = ends.map(({ y }) => y).sort((a, b) => a - b);
  const apart = sorted.every((y, i) => i === 0 || ((y - sorted[i - 1]!) / 100) * HEIGHTS[size] >= 1.4);

  return {
    empty,
    ticks: ticks.map((value) => ({ value, at: place(value) })),
    bands,
    /** 積み上げは合計、そうでなければ棒ごとの値。 */
    totals: columns.map((values) => (stack ? [values.reduce<number>((a, b) => a + (b ?? 0), 0)] : values)),
    lines,
    ends: series.length > 1 && series.length <= 4 && ends.length === series.length && apart ? ends : [],
    reference: reference ? place(reference.value) : null,
    place,
    /** 横軸の文字を何個おきに出すか。狭い所では減らす。 */
    every: { wide: skip(12, 28), narrow: skip(6, 15) },
  };
}

const writers = new Map<string, { full: Intl.NumberFormat; compact: Intl.NumberFormat }>();
/** 作るのに時間がかかるので、言語ごとに使い回す。 */
const writerOf = (lang: string) => {
  if (!writers.has(lang)) {
    writers.set(lang, { full: new Intl.NumberFormat(lang, { maximumFractionDigits: 20 }), compact: new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 2 }) });
  }
  return writers.get(lang)!;
};

export const formatValue = (value: number, format?: ((value: number) => string) | null, unit = '', lang = 'ja-JP') => `${format ? format(value) : writerOf(lang).full.format(value)}${unit}`;
/** 目盛りの文字。1 万以上は「120万」のように短くする。 */
export const formatTick = (value: number, largest: number, format?: ((value: number) => string) | null, lang = 'ja-JP') =>
  format ? format(value) : writerOf(lang)[largest >= 10000 ? 'compact' : 'full'].format(value);

/** その位置のすべての値を、読み上げ用の 1 文にする。 */
export const describePoint = (category: string, series: readonly ChartSeries[], index: number, write: (value: number) => string, t: Translate) =>
  [category, ...series.map(({ name, values }) => `${name} ${isValue(values[index]) ? write(values[index]) : t('値なし')}`)].join(t('、'));

/** 矢印キーなどで動いた先の位置。関係のないキーは `null`。 */
export function movePoint(key: string, index: number, count: number): number | null {
  const last = count - 1;
  const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[key];
  return next === undefined ? null : Math.min(last, Math.max(0, next));
}

/** 指している位置の番号。どれにも当たらなければ `null`。 */
export function pointAt(plot: Element, x: number, y: number, horizontal: boolean): number | null {
  const index = [...plot.querySelectorAll('[data-index]')].findIndex((band) => {
    const { left, right, top, bottom } = band.getBoundingClientRect();
    return horizontal ? y >= top && y < bottom : x >= left && x < right;
  });
  return index < 0 ? null : index;
}

/** 小さな折れ線。幅 100、高さ 100 の枠に収める。 */
export function layoutSparkline(values: ReadonlyArray<number | null>, zero: boolean) {
  const known = values.filter(isValue);
  const all = zero ? [0, ...known] : known;
  const [min, max] = [Math.min(...all), Math.max(...all)];
  const place = (value: number) => (max === min ? 50 : clean(((value - min) / (max - min)) * 100));
  const x = (index: number) => (values.length < 2 ? 50 : clean((index / (values.length - 1)) * 100));
  const step = (value: number, i: number) => `${i > 0 && isValue(values[i - 1]) ? 'L' : 'M'}${x(i)} ${clean(100 - place(value))}`;
  const last = values.map(isValue).lastIndexOf(true);
  // 塗りは、値が続く区間ごとに下端まで閉じる
  let from = 0;
  const area = values.map((value, i) => {
    if (!isValue(value)) return '';
    if (i === 0 || !isValue(values[i - 1])) from = i;
    return step(value, i) + (isValue(values[i + 1]) ? '' : `L${x(i)} 100L${x(from)} 100Z`);
  }).join('');
  return {
    path: values.map((value, i) => (isValue(value) ? step(value, i) : '')).join(''),
    area,
    last: last < 0 ? null : { x: x(last), y: place(values[last]!) },
    bars: values.map((value) => {
      if (!isValue(value)) return null;
      const [from, to] = [place(Math.min(0, value)), place(Math.max(0, value))];
      return { from, size: clean(to - from) };
    }),
  };
}

/** 小さなグラフの内容を、読み上げ用の 1 文にする。 */
export function describeSparkline(label: string, values: ReadonlyArray<number | null>, write: (value: number) => string, t: Translate): string {
  const known = values.filter(isValue);
  if (known.length === 0) return t('{label}：値なし', { label });
  return t('{label}：最初 {first}、最新 {last}、最小 {min}、最大 {max}', {
    label, first: write(known[0]!), last: write(known.at(-1)!), min: write(Math.min(...known)), max: write(Math.max(...known)),
  });
}
