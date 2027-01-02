import { TlChart } from './lib/chart-frame';
import type { ChartReference, ChartSeries } from './lib/chart';

// #region styles: ChartFrame
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
/* 位置と長さは割合で決めるので、幅が変わっても計算し直さない */
.tl-chart-frame {
  --_color: var(--tl-text-muted);
  --_height: 14rem; /* lib/chart.ts の HEIGHTS と同じにする */
  --_radius: min(4px, var(--tl-radius-sm));

  box-sizing: border-box;
  min-width: 0;
  margin: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-snug);
  container-type: inline-size;
}

.tl-chart-frame[data-size='sm'] {
  --_height: 9rem;
}

.tl-chart-frame[data-size='lg'] {
  --_height: 20rem;
}

.tl-chart-frame__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 var(--tl-space-3);
}

.tl-chart-frame__caption {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: var(--tl-text-md);
  font-weight: var(--tl-weight-bold);
}

/* 見た目からは隠し、読み上げには残す */
.tl-chart-frame__caption[data-hidden] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.tl-chart-frame__unit {
  margin-inline-start: auto;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
}

.tl-chart-frame__legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tl-space-1) var(--tl-space-4);
  margin: var(--tl-space-2) 0 0;
  padding: 0;
  list-style: none;
}

.tl-chart-frame__item {
  display: inline-flex;
  align-items: center;
  gap: var(--tl-space-2);
}

.tl-chart-frame__swatch,
.tl-chart-frame__key {
  flex: none;
}

.tl-chart-frame__swatch {
  width: 0.75rem;
  height: 0.75rem;
  border-radius: min(2px, var(--tl-radius-sm));
}

.tl-chart-frame__key {
  width: 1.75rem;
  height: 0.5rem;
}

.tl-chart-frame__key,
.tl-chart-frame__lines {
  overflow: visible;
  fill: none;
  stroke: var(--_color);
  stroke-width: 2;
  stroke-linejoin: round;
}

.tl-chart-frame__lines path {
  stroke: var(--_color);
  stroke-dasharray: var(--_dash, none);
  vector-effect: non-scaling-stroke;
}

.tl-chart-frame__key {
  stroke-dasharray: var(--_dash, none);
}

.tl-chart-frame__key[data-reference] {
  --_dash: 5 4;
  stroke-width: 1.5;
}

.tl-chart-frame__empty {
  display: grid;
  place-items: center;
  min-height: var(--_height);
  margin: 0;
  color: var(--tl-text-muted);
}

.tl-chart-frame__body {
  display: grid;
  grid-template: var(--_height) auto / auto minmax(0, 1fr) auto;
  column-gap: var(--tl-space-2);
  padding-block-start: var(--tl-space-4);
}

.tl-chart-frame__ticks {
  display: flex;
  flex-direction: column-reverse;
  justify-content: space-between;
}

.tl-chart-frame__tick {
  height: 0;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
  font-variant-numeric: tabular-nums;
  line-height: 0;
  text-align: end;
  white-space: nowrap;
}

.tl-chart-frame__plot {
  position: relative;
  display: flex;
  cursor: default;
  touch-action: pan-y;
}

.tl-chart-frame__plot:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-chart-frame__line {
  position: absolute;
  inset-inline: 0;
  height: 1px;
  background: var(--tl-border);
}

.tl-chart-frame__line[data-zero] {
  background: var(--tl-border-strong);
}

.tl-chart-frame__band {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
}

.tl-chart-frame[data-kind='bar'] .tl-chart-frame__band[data-active] {
  background: color-mix(in srgb, var(--tl-text) 6%, transparent);
}

.tl-chart-frame[data-kind='line'] .tl-chart-frame__band[data-active] {
  background: linear-gradient(var(--tl-border-strong), var(--tl-border-strong)) center / 1px 100% no-repeat;
}

.tl-chart-frame__marks {
  position: relative;
  display: flex;
  justify-content: center;
  gap: 2px;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
}

.tl-chart-frame[data-kind='bar'] .tl-chart-frame__marks {
  padding-inline: 10%;
}

.tl-chart-frame__slot {
  position: relative;
  flex: 1 1 0;
  max-width: 1.5rem;
}

.tl-chart-frame__swatch,
.tl-chart-frame__bar {
  background-color: var(--_color);
  print-color-adjust: exact;
}

.tl-chart-frame__bar {
  position: absolute;
  inset-inline: 0;
  box-sizing: border-box;
  min-height: 1px;
  /* 積み上げの隙間は、内側の余白で作る。長さの割合は変えない */
  background-clip: content-box;
}

.tl-chart-frame__bar[data-end='max'] {
  border-radius: var(--_radius) var(--_radius) 0 0;
}

.tl-chart-frame__bar[data-end='min'] {
  border-radius: 0 0 var(--_radius) var(--_radius);
}

.tl-chart-frame__bar[data-gap='max'] {
  padding-block-start: 2px;
}

.tl-chart-frame__bar[data-gap='min'] {
  padding-block-end: 2px;
}

.tl-chart-frame__value {
  position: absolute;
  inset-inline-start: 50%;
  margin-block-end: 2px;
  font-size: var(--tl-text-xs);
  font-variant-numeric: tabular-nums;
  line-height: var(--tl-leading-tight);
  white-space: nowrap;
  translate: -50% 0;
}

.tl-chart-frame__dot {
  position: absolute;
  inset-inline-start: 50%;
  z-index: 1;
  box-sizing: content-box;
  width: 8px;
  height: 8px;
  border: 2px solid var(--tl-surface);
  border-radius: 50%;
  background: var(--_color);
  pointer-events: none;
  translate: -50% 50%;
}

.tl-chart-frame__lines {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.tl-chart-frame__reference {
  position: absolute;
  inset-inline: 0;
  border-block-start: 1.5px dashed var(--tl-text-muted);
  pointer-events: none;
}

.tl-chart-frame__ends {
  display: grid;
  grid-column: 3;
}

.tl-chart-frame__end {
  position: relative;
  grid-area: 1 / 1;
  align-self: end;
  height: 0;
  line-height: 0;
  white-space: nowrap;
}

.tl-chart-frame__labels {
  display: flex;
  grid-column: 2;
  padding-block-start: var(--tl-space-1);
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
}

.tl-chart-frame__label {
  display: flex;
  flex: 1 1 0;
  justify-content: center;
  min-width: 0;
  overflow-wrap: anywhere;
  text-align: center;
}

.tl-chart-frame__labels[data-skip] .tl-chart-frame__label {
  white-space: nowrap;
}

.tl-chart-frame__label[data-hide] {
  visibility: hidden;
}

.tl-chart-frame__tooltip {
  position: absolute;
  inset-block-start: 0;
  z-index: 2;
  display: grid;
  gap: 0.125rem;
  box-sizing: border-box;
  width: max-content;
  max-width: 16rem;
  padding: var(--tl-space-2) var(--tl-space-3);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-md);
  pointer-events: none;
}

.tl-chart-frame__tooltip[data-side='after'] {
  inset-inline-start: calc(100% + 0.25rem);
}

.tl-chart-frame__tooltip[data-side='before'] {
  inset-inline-end: calc(100% + 0.25rem);
}

.tl-chart-frame__tooltip-title {
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
  font-weight: var(--tl-weight-regular);
}

.tl-chart-frame__row {
  display: flex;
  align-items: center;
  gap: var(--tl-space-2);
}

.tl-chart-frame__name {
  flex: 1;
  min-width: 0;
}

.tl-chart-frame__number {
  font-variant-numeric: tabular-nums;
  font-weight: var(--tl-weight-bold);
  white-space: nowrap;
}

/* ---------- 横向きの棒。行の高さは、名前の長さに合わせる ---------- */
.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__body {
  grid-template-columns: fit-content(40%) minmax(0, 1fr) auto;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__labels {
  display: contents;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__label {
  grid-column: 1;
  align-items: center;
  justify-content: flex-start;
  color: var(--tl-text);
  font-size: var(--tl-text-sm);
  text-align: start;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__plot {
  display: grid;
  grid-template-rows: subgrid;
  grid-column: 2;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__ticks {
  flex-direction: row;
  grid-area: -2 / 2;
  height: 1.5em;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__tick {
  display: flex;
  align-items: end;
  justify-content: center;
  width: 0;
  height: auto;
  line-height: var(--tl-leading-none);
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__line {
  inset-block: 0;
  inset-inline: auto;
  width: 1px;
  height: auto;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__band {
  display: grid;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__marks {
  flex-direction: column;
  padding: 0.25rem 0;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__slot {
  max-width: none;
  max-height: 1.25rem;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__bar {
  inset-block: 0;
  inset-inline: auto;
  min-width: 1px;
  min-height: 0;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__bar[data-end='max'] {
  border-radius: 0 var(--_radius) var(--_radius) 0;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__bar[data-end='min'] {
  border-radius: var(--_radius) 0 0 var(--_radius);
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__bar[data-gap] {
  padding: 0;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__bar[data-gap='max'] {
  padding-inline-end: 2px;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__bar[data-gap='min'] {
  padding-inline-start: 2px;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__value {
  inset-block-start: 50%;
  margin: 0 0 0 0.375rem;
  translate: 0 -50%;
}

/* 棒の先の値が、枠の外へ出る分 */
.tl-chart-frame[data-direction='horizontal'][data-values] .tl-chart-frame__body {
  padding-inline-end: 3.5rem;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__reference {
  inset-block: 0;
  inset-inline: auto;
  border-block-start: 0;
  border-inline-start: 1.5px dashed var(--tl-text-muted);
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__tooltip {
  inset-inline: 0 auto;
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__tooltip[data-side='after'] {
  inset-block-start: calc(100% + 0.25rem);
}

.tl-chart-frame[data-direction='horizontal'] .tl-chart-frame__tooltip[data-side='before'] {
  inset-block: auto calc(100% + 0.25rem);
}

/* ---------- 表 ---------- */
.tl-chart-frame__details {
  margin-block-start: var(--tl-space-2);
}

.tl-chart-frame__summary {
  width: fit-content;
  padding-block: 0.25rem;
  color: var(--tl-text-muted);
  cursor: pointer;
}

.tl-chart-frame__summary:hover {
  color: var(--tl-text);
}

.tl-chart-frame__summary:focus-visible,
.tl-chart-frame__scroll:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-chart-frame__scroll {
  margin-block-start: var(--tl-space-1);
  overflow-x: auto;
}

.tl-chart-frame__table {
  width: 100%;
  border-collapse: collapse;
}

.tl-chart-frame__cell {
  padding: 0.375em 0.75em;
  border-block-end: var(--tl-border-width) solid var(--tl-border);
  font-weight: var(--tl-weight-regular);
  text-align: start;
}

.tl-chart-frame__table thead .tl-chart-frame__cell {
  border-color: var(--tl-border-strong);
  color: var(--tl-text-muted);
  white-space: nowrap;
}

.tl-chart-frame__cell[data-number] {
  font-variant-numeric: tabular-nums;
  text-align: end;
  white-space: nowrap;
}

/* ---------- 狭い所 ---------- */
@container (width < 26rem) {
  .tl-chart-frame__ends {
    display: none;
  }

  .tl-chart-frame__labels[data-skip-narrow] .tl-chart-frame__label {
    white-space: nowrap;
  }

  .tl-chart-frame__label[data-hide] {
    visibility: visible;
  }

  .tl-chart-frame__label[data-hide-narrow] {
    visibility: hidden;
  }

  /* 左右に出すと枠からはみ出すので、描く範囲の上に出す */
  .tl-chart-frame:not([data-direction='horizontal']) .tl-chart-frame__band {
    position: static;
  }

  .tl-chart-frame__tooltip[data-side] {
    max-width: 100%;
  }

  .tl-chart-frame:not([data-direction='horizontal']) .tl-chart-frame__tooltip[data-side] {
    inset: auto 0 100%;
    width: auto;
  }
}

/* ---------- 系列ごとの色・線の種類・模様 ---------- */
.tl-chart-frame [data-series='1'] {
  --_color: var(--tl-chart-1);
}

.tl-chart-frame [data-series='2'] {
  --_color: var(--tl-chart-2);
  --_dash: 8 4;
}

.tl-chart-frame [data-series='3'] {
  --_color: var(--tl-chart-3);
  --_dash: 2 4;
}

.tl-chart-frame [data-series='4'] {
  --_color: var(--tl-chart-4);
  --_dash: 8 3 2 3;
}

.tl-chart-frame [data-series='5'] {
  --_color: var(--tl-chart-5);
  --_dash: 14 4;
}

.tl-chart-frame [data-series='6'] {
  --_color: var(--tl-chart-6);
  --_dash: 4 4;
}

.tl-chart-frame [data-series='7'] {
  --_color: var(--tl-chart-7);
  --_dash: 14 3 2 3;
}

.tl-chart-frame [data-series='8'] {
  --_color: var(--tl-chart-8);
  --_dash: 8 3 2 3 2 3;
}

.tl-chart-frame {
  --_ink: var(--tl-surface);
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='2'] {
  background-image: repeating-linear-gradient(45deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='3'] {
  background-image: repeating-linear-gradient(-45deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='4'] {
  background-image: repeating-linear-gradient(45deg, var(--_ink) 0 1.5px, transparent 1.5px 7px), repeating-linear-gradient(-45deg, var(--_ink) 0 1.5px, transparent 1.5px 7px);
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='5'] {
  background-image: radial-gradient(circle, var(--_ink) 1.25px, transparent 1.75px);
  background-size: 6px 6px;
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='6'] {
  background-image: repeating-linear-gradient(0deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='7'] {
  background-image: repeating-linear-gradient(90deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
}

.tl-chart-frame[data-patterns] :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='8'] {
  background-image: repeating-linear-gradient(0deg, var(--_ink) 0 1.5px, transparent 1.5px 7px), repeating-linear-gradient(90deg, var(--_ink) 0 1.5px, transparent 1.5px 7px);
}

/* 強制カラーモードでは背景の色が消えるので、模様で見分ける */
@media (forced-colors: active) {
  .tl-chart-frame {
    --_ink: Canvas;
  }

  .tl-chart-frame__bar,
  .tl-chart-frame__swatch,
  .tl-chart-frame__dot {
    background-color: CanvasText;
    forced-color-adjust: none;
  }

  .tl-chart-frame__lines path,
  .tl-chart-frame__key {
    stroke: CanvasText;
  }

  .tl-chart-frame__line {
    background: GrayText;
    forced-color-adjust: none;
  }

  .tl-chart-frame__band[data-active] {
    outline: 1px solid Highlight;
    outline-offset: -1px;
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='2'] {
    background-image: repeating-linear-gradient(45deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='3'] {
    background-image: repeating-linear-gradient(-45deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='4'] {
    background-image: repeating-linear-gradient(45deg, var(--_ink) 0 1.5px, transparent 1.5px 7px), repeating-linear-gradient(-45deg, var(--_ink) 0 1.5px, transparent 1.5px 7px);
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='5'] {
    background-image: radial-gradient(circle, var(--_ink) 1.25px, transparent 1.75px);
    background-size: 6px 6px;
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='6'] {
    background-image: repeating-linear-gradient(0deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='7'] {
    background-image: repeating-linear-gradient(90deg, var(--_ink) 0 1.5px, transparent 1.5px 6px);
  }

  :is(.tl-chart-frame__bar, .tl-chart-frame__swatch)[data-series='8'] {
    background-image: repeating-linear-gradient(0deg, var(--_ink) 0 1.5px, transparent 1.5px 7px), repeating-linear-gradient(90deg, var(--_ink) 0 1.5px, transparent 1.5px 7px);
  }
}
`;
// #endregion

/**
 * ```html
 * <tl-bar-chart caption="月ごとの売上" unit="万円" category-label="月" categories='["4月","5月","6月"]'
 *   series='[{"name":"売上","values":[120,98,134]}]'></tl-bar-chart>
 * ```
 *
 * - 値のない所は `null`。`series` の `color`（1〜8）を指定すると、系列が減っても色が変わらない
 * - `direction="horizontal"` は、名前が長いときに使う。`stacked` は、合計と内訳を見せる
 */
export class TlBarChart extends TlChart {
  static override props = {
    caption: '', hideCaption: false, categoryLabel: '項目', unit: '', size: 'md', hideTable: false, empty: 'データがありません', direction: 'vertical', stacked: false, showValues: false, patterns: false,
  };
  static override data = { categories: [], series: [], reference: null, format: null };
  static override styles = `${styles}
:host { display: block; min-width: 0; }`;

  /** グラフの題名。何の値かを書く。 */
  declare caption: string;
  /** 題名を見た目から隠し、読み上げだけに残す。 */
  declare hideCaption: boolean;
  /** 横軸の名前。月や商品名など。 */
  declare categories: string[];
  /** 表の 1 列目の見出し。「月」「商品」など。 */
  declare categoryLabel: string;
  /** 値の組。8 つまで。 */
  declare series: ChartSeries[];
  declare unit: string;
  /** 値の書き方（プロパティで渡すときだけ使える）。 */
  declare format: ((value: number) => string) | null;
  /** 目標や平均など、比べる基準の線。 */
  declare reference: ChartReference | null;
  declare size: 'sm' | 'md' | 'lg';
  /** 「表で見る」を付けない。同じ内容の表を、すぐ近くに置くときだけ使う。 */
  declare hideTable: boolean;
  declare empty: string;
  /** `horizontal` は棒を横に伸ばす。 */
  declare direction: 'vertical' | 'horizontal';
  /** 系列を積み上げて、合計と内訳を見せる。 */
  declare stacked: boolean;
  /** 棒の先に値を書く（積み上げでは合計）。棒が 12 本を超えると書かない。 */
  declare showValues: boolean;
  /** 色に模様を重ねる。白黒で印刷するときに使う。 */
  declare patterns: boolean;

  protected update() {
    this.draw('bar', { horizontal: this.direction === 'horizontal', stacked: this.stacked, showValues: this.showValues, patterns: this.patterns });
  }
}

TlBarChart.define('tl-bar-chart');

declare global {
  interface HTMLElementTagNameMap {
    'tl-bar-chart': TlBarChart;
  }
}
