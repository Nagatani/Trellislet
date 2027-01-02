import { TlElement } from './tl-base';
import { describeSparkline, formatValue, layoutSparkline } from './lib/chart';

// #region styles: Sparkline
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-sparkline {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  gap: 1px;
  box-sizing: border-box;
  width: 6rem;
  height: 1.75rem;
  color: var(--tl-chart-1);
  vertical-align: middle;
}

.tl-sparkline[data-color='2'] {
  color: var(--tl-chart-2);
}

.tl-sparkline[data-color='3'] {
  color: var(--tl-chart-3);
}

.tl-sparkline[data-color='4'] {
  color: var(--tl-chart-4);
}

.tl-sparkline[data-color='5'] {
  color: var(--tl-chart-5);
}

.tl-sparkline[data-color='6'] {
  color: var(--tl-chart-6);
}

.tl-sparkline[data-color='7'] {
  color: var(--tl-chart-7);
}

.tl-sparkline[data-color='8'] {
  color: var(--tl-chart-8);
}

.tl-sparkline[data-size='sm'] {
  width: 4rem;
  height: 1.125rem;
}

.tl-sparkline[data-size='lg'] {
  width: 10rem;
  height: 3rem;
}

.tl-sparkline[data-full-width] {
  display: flex;
  width: 100%;
}

.tl-sparkline__line {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.tl-sparkline__stroke {
  fill: none;
  stroke: currentcolor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

.tl-sparkline__area {
  fill: currentcolor;
  fill-opacity: 0.12;
}

.tl-sparkline__dot {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentcolor;
  translate: -50% 50%;
}

.tl-sparkline__slot {
  position: relative;
  flex: 1;
}

.tl-sparkline__bar {
  position: absolute;
  inset-inline: 0;
  min-height: 1px;
  background: currentcolor;
  print-color-adjust: exact;
}

@media (forced-colors: active) {
  .tl-sparkline__dot,
  .tl-sparkline__bar {
    background: CanvasText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/**
 * `<tl-sparkline label="売上の推移" values="[98,104,101,120]" unit="万円"></tl-sparkline>`
 *
 * 数値の横に添える、軸のない小さなグラフ。値は古い順。ない所は `null`。
 */
export class TlSparkline extends TlElement {
  static override props = { label: '', variant: 'line', color: 1, size: 'md', fullWidth: false, unit: '' };
  static override data = { values: [], format: null };
  static override styles = `${styles}
:host { display: inline-block; vertical-align: middle; }
:host([full-width]) { display: block; }`;

  /** 何の値か。読み上げに使う（「売上の推移」など）。 */
  declare label: string;
  declare values: Array<number | null>;
  declare variant: 'line' | 'area' | 'bar';
  /** `--tl-chart-1`〜`8` の番号。 */
  declare color: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  declare size: 'sm' | 'md' | 'lg';
  declare fullWidth: boolean;
  /** 値の単位。読み上げに使う。 */
  declare unit: string;
  /** 値の書き方（プロパティで渡すときだけ使える）。 */
  declare format: ((value: number) => string) | null;

  protected template() {
    return '<span class="tl-sparkline" part="base" role="img"></span>';
  }

  protected update() {
    const { values, variant, format, unit } = this;
    const { path, area, last, bars } = layoutSparkline(values, variant === 'bar');
    const base = this.$('.tl-sparkline');
    Object.assign(base.dataset, { variant, size: this.size, color: this.color });
    base.toggleAttribute('data-full-width', this.fullWidth);
    base.setAttribute('aria-label', describeSparkline(this.label, values, (value) => formatValue(value, format, unit, this.locale), this.t));
    // 中身は計算した数だけなので、そのまま HTML にできる
    base.innerHTML = variant === 'bar'
      ? bars.map((bar) => `<span class="tl-sparkline__slot">${bar ? `<span class="tl-sparkline__bar" style="bottom: ${bar.from}%; height: ${bar.size}%"></span>` : ''}</span>`).join('')
      : `<svg class="tl-sparkline__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${variant === 'area' ? `<path class="tl-sparkline__area" d="${area}"/>` : ''}<path class="tl-sparkline__stroke" d="${path}"/></svg>${
          last ? `<span class="tl-sparkline__dot" style="inset-inline-start: ${last.x}%; bottom: ${last.y}%"></span>` : ''}`;
  }
}

TlSparkline.define('tl-sparkline');

declare global {
  interface HTMLElementTagNameMap {
    'tl-sparkline': TlSparkline;
  }
}
