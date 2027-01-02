import { TlElement } from '../tl-base';
import {
  describePoint, formatTick, formatValue, isValue, layoutChart, movePoint, pointAt, type ChartReference, type ChartSeries,
} from './chart';
import { h, patch, type Child } from './render';

const SVG = 'http://www.w3.org/2000/svg';

/** グラフの線。`h()` は HTML の要素だけを作るので、SVG はここで作る。 */
function svg(attributes: Record<string, string>, paths: Array<Record<string, string>>): SVGSVGElement {
  const root = document.createElementNS(SVG, 'svg');
  for (const [name, value] of Object.entries({ 'aria-hidden': 'true', ...attributes })) root.setAttribute(name, value);
  for (const path of paths) {
    const el = root.appendChild(document.createElementNS(SVG, 'path'));
    for (const [name, value] of Object.entries(path)) el.setAttribute(name, value);
  }
  return root;
}

/** `<tl-bar-chart>` と `<tl-line-chart>` の共通部分。 */
export abstract class TlChart extends TlElement {
  declare caption: string;
  declare hideCaption: boolean;
  declare categories: string[];
  declare categoryLabel: string;
  declare series: ChartSeries[];
  declare unit: string;
  declare format: ((value: number) => string) | null;
  declare reference: ChartReference | null;
  declare size: 'sm' | 'md' | 'lg';
  declare hideTable: boolean;
  declare empty: string;
  private active: number | null = null;

  protected template() {
    return '<figure class="tl-chart-frame" part="base" aria-labelledby="caption"></figure>';
  }

  private activate(index: number | null) {
    if (index === this.active) return;
    this.active = index;
    this.redraw();
  }

  private onKeyDown(event: KeyboardEvent, current: number | null) {
    if (event.key === 'Escape') return this.activate(null);
    const next = movePoint(event.key, current ?? (event.key.startsWith('Arrow') ? -1 : 0), this.categories.length);
    if (next === null) return;
    event.preventDefault();
    this.activate(next);
  }

  protected draw(kind: 'bar' | 'line', { horizontal = false, stacked = false, showValues = false, patterns = false, zero = false }) {
    const { caption, categories, series, unit, format, reference, size } = this;
    const count = categories.length;
    const chart = layoutChart({ kind, categories, series, stacked, zero, reference, size });
    const current = this.active === null ? null : Math.min(this.active, count - 1);
    const slot = (index: number) => series[index]!.color ?? index + 1;
    const write = (value: number) => formatValue(value, format, unit, this.locale);
    const largest = Math.max(...chart.ticks.map(({ value }) => Math.abs(value)));
    const start = (at: number) => `${horizontal ? 'inset-inline-start' : 'bottom'}: ${at}%`;
    const values = showValues && (stacked ? count : count * series.length) <= 12;
    const key = (type: typeof kind | 'reference', index?: number): Child =>
      type === 'bar'
        ? h('span', { class: 'tl-chart-frame__swatch', 'data-series': index })
        : svg({ class: 'tl-chart-frame__key', viewBox: '0 0 28 8', ...(index ? { 'data-series': String(index) } : { 'data-reference': '' }) }, [{ d: 'M1 4H27' }]);
    const point = (event: PointerEvent) => this.activate(pointAt(event.currentTarget as Element, event.clientX, event.clientY, horizontal));

    const frame = this.$('figure');
    Object.assign(frame.dataset, { kind, direction: horizontal ? 'horizontal' : 'vertical', size });
    frame.toggleAttribute('data-patterns', patterns);
    frame.toggleAttribute('data-values', values);
    patch(frame, [
      h('figcaption', { class: 'tl-chart-frame__head' },
        h('span', { id: 'caption', class: 'tl-chart-frame__caption', 'data-hidden': this.hideCaption }, caption),
        unit && h('span', { class: 'tl-chart-frame__unit' }, this.t('単位：{unit}', { unit }))),
      (series.length > 1 || reference) && !chart.empty && h('ul', { class: 'tl-chart-frame__legend', role: 'list' },
        series.length > 1 && series.map(({ name }, index) => h('li', { class: 'tl-chart-frame__item' }, key(kind, slot(index)), name)),
        reference && h('li', { class: 'tl-chart-frame__item' }, key('reference'), `${reference.label} ${write(reference.value)}`)),
      chart.empty && h('p', { class: 'tl-chart-frame__empty' }, this.empty),
      !chart.empty && h('div', {
        class: 'tl-chart-frame__body',
        style: horizontal ? `grid-template-rows: repeat(${count}, minmax(${stacked ? 2.25 : Math.max(2.25, series.length * 1.125 + 0.75)}rem, auto)) auto` : undefined,
      },
        h('div', { class: 'tl-chart-frame__ticks', 'aria-hidden': 'true' },
          chart.ticks.map(({ value }) => h('span', { class: 'tl-chart-frame__tick' }, formatTick(value, largest, format, this.locale)))),
        h('div', {
          class: 'tl-chart-frame__plot', part: 'plot', role: 'slider', tabindex: 0, 'aria-label': this.t('{caption}の値', { caption }),
          'aria-orientation': horizontal ? 'vertical' : 'horizontal', 'aria-valuemin': 1, 'aria-valuemax': count, 'aria-valuenow': (current ?? 0) + 1,
          'aria-valuetext': describePoint(categories[current ?? 0]!, series, current ?? 0, write, this.t),
          style: horizontal ? `grid-row: 1 / span ${count}` : undefined,
          onkeydown: (event: KeyboardEvent) => this.onKeyDown(event, current),
          onpointerdown: point,
          onpointermove: point,
          onpointerleave: (event: PointerEvent) => event.pointerType === 'mouse' && this.activate(null),
          onfocus: () => this.activate(this.active ?? 0),
          onblur: () => this.activate(null),
        },
          chart.ticks.map(({ value, at }) => h('span', { class: 'tl-chart-frame__line', 'data-zero': value === 0, style: start(at) })),
          categories.map((category, index) => h('div', { class: 'tl-chart-frame__band', 'data-index': index, 'data-active': index === current },
            h('div', { class: 'tl-chart-frame__marks' },
              chart.bands[index]!.map((bars, place) => {
                const total = chart.totals[index]![place];
                return h('div', { class: 'tl-chart-frame__slot' },
                  bars.map((bar) => h('span', {
                    class: 'tl-chart-frame__bar', 'data-series': slot(bar.series), 'data-end': bar.end, 'data-gap': bar.gap,
                    style: `${start(bar.from)}; ${horizontal ? 'width' : 'height'}: ${bar.size}%`,
                  })),
                  values && isValue(total) && h('span', {
                    class: 'tl-chart-frame__value', style: start(Math.max(0, ...bars.map(({ from, size: length }) => from + length), chart.place(0))),
                  }, formatValue(total, format, '', this.locale)));
              }),
              kind === 'line' && series.map(({ values: all }, place) => {
                const value = all[index];
                return isValue(value) && (index === current || chart.lines[place]!.dots.some((dot) => dot.category === index))
                  && h('span', { class: 'tl-chart-frame__dot', 'data-series': slot(place), style: start(chart.place(value)) });
              })),
            index === current && h('div', { class: 'tl-chart-frame__tooltip', 'data-side': index < count / 2 ? 'after' : 'before' },
              h('strong', { class: 'tl-chart-frame__tooltip-title' }, category),
              series.map(({ name, values: all }, place) => {
                const value = all[index];
                return h('span', { class: 'tl-chart-frame__row' },
                  series.length > 1 && key(kind, slot(place)),
                  h('span', { class: 'tl-chart-frame__name' }, name),
                  h('span', { class: 'tl-chart-frame__number' }, isValue(value) ? write(value) : '—'));
              })))),
          kind === 'line' && svg({ class: 'tl-chart-frame__lines', viewBox: '0 0 100 100', preserveAspectRatio: 'none' },
            chart.lines.map(({ path }, index) => ({ 'data-series': String(slot(index)), d: path }))),
          chart.reference !== null && h('span', { class: 'tl-chart-frame__reference', style: start(chart.reference) })),
        chart.ends.length > 0 && h('div', { class: 'tl-chart-frame__ends', 'aria-hidden': 'true' },
          chart.ends.map(({ series: index, y }) => h('span', { class: 'tl-chart-frame__end', style: `bottom: ${y}%` }, series[index]!.name))),
        h('div', { class: 'tl-chart-frame__labels', 'data-skip': chart.every.wide > 1, 'data-skip-narrow': chart.every.narrow > 1, 'aria-hidden': 'true' },
          categories.map((category, index) => h('span', {
            class: 'tl-chart-frame__label', 'data-hide': !horizontal && index % chart.every.wide !== 0, 'data-hide-narrow': !horizontal && index % chart.every.narrow !== 0,
            style: horizontal ? `grid-row: ${index + 1}` : undefined,
          }, h('span', null, category))))),
      !this.hideTable && !chart.empty && h('details', { class: 'tl-chart-frame__details' },
        h('summary', { class: 'tl-chart-frame__summary' }, this.t('表で見る')),
        h('div', { class: 'tl-chart-frame__scroll', role: 'region', 'aria-label': this.t('{caption}の表', { caption }), tabindex: 0 },
          h('table', { class: 'tl-chart-frame__table' },
            h('thead', null, h('tr', null,
              h('th', { scope: 'col', class: 'tl-chart-frame__cell' }, this.categoryLabel),
              series.map(({ name }) => h('th', { scope: 'col', class: 'tl-chart-frame__cell', 'data-number': true }, name)))),
            h('tbody', null, categories.map((category, row) => h('tr', null,
              h('th', { scope: 'row', class: 'tl-chart-frame__cell' }, category),
              series.map(({ values: all }) => {
                const value = all[row];
                return h('td', { class: 'tl-chart-frame__cell', 'data-number': true }, isValue(value) ? formatValue(value, format, '', this.locale) : '—');
              }))))))),
    ]);
  }
}
