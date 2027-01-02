import { act } from 'react';
import { describe, expect, it } from 'vitest';
import { BarChart, LineChart, Sparkline } from '../src/components';
import { describeSparkline, formatTick, layoutChart, layoutSparkline, niceTicks, type ChartInput } from '../src/components/lib/chart';
import { ja, translator } from '../src/components/lib/locale';
import '../src/web-components';
import { $, $$, mount, press, render } from './helpers';

const input = (over: Partial<ChartInput>): ChartInput => ({ kind: 'bar', categories: ['a', 'b'], series: [], stacked: false, zero: false, size: 'md', ...over });

describe('グラフの計算', () => {
  it.each([
    [0, 156, [0, 50, 100, 150, 200]], [-8, 12, [-10, -5, 0, 5, 10, 15]], [0, 0, [0, 0.25, 0.5, 0.75, 1]], [0.1, 0.3, [0.1, 0.15, 0.2, 0.25, 0.3]],
    [5, 5, [4, 6]], [0, 1_234_567, [0, 500_000, 1_000_000, 1_500_000]],
  ])('%s〜%s の目盛りは切りがよく、端の値を含む', (min, max, expected) => {
    const ticks = niceTicks(min, max, 4);
    expect(ticks[0]).toBeLessThanOrEqual(min);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
    if (min !== max) expect(ticks).toEqual(expected);
  });

  it('棒は必ず 0 から描き、負の値は 0 の反対側へ伸ばす', () => {
    const { ticks, bands } = layoutChart(input({ series: [{ name: 's', values: [80, 100] }] }));
    expect(ticks[0]!.value).toBe(0);
    expect(bands[0]![0]![0]).toMatchObject({ from: 0, size: 80, end: 'max' });
    const signed = layoutChart(input({ series: [{ name: 's', values: [10, -10] }] }));
    expect(signed.bands.map((slots) => slots[0]![0])).toMatchObject([{ from: 50, size: 50, end: 'max' }, { from: 0, size: 50, end: 'min' }]);
  });

  it('積み上げは正と負を別に重ね、外側だけを丸める。合計は差し引きにする', () => {
    const { bands, totals } = layoutChart(input({ stacked: true, categories: ['a'], series: [30, -20, 20, null, 0].map((value, i) => ({ name: `${i}`, values: [value] })) }));
    expect(bands[0]![0]!.map(({ series, end, gap }) => [series, end, gap])).toEqual([[0, null, 'max'], [1, 'min', null], [2, 'max', null]]);
    expect(totals).toEqual([[30]]);
  });

  it('値のない所で線を切り、ひとりだけの点は丸で残す', () => {
    const { lines } = layoutChart(input({ kind: 'line', categories: ['a', 'b', 'c', 'd', 'e'], series: [{ name: 's', values: [1, 2, null, 3, null] }] }));
    expect(lines[0]!.path.match(/[ML]/g)).toEqual(['M', 'L', 'M']);
    expect(lines[0]!.dots.map(({ category }) => category)).toEqual([3]);
  });

  it('線の名前は、右端で重ならないときだけ添える', () => {
    const names = (...last: number[]) => layoutChart(input({ kind: 'line', series: last.map((value, i) => ({ name: `${i}`, values: [0, value] })) })).ends.length;
    expect([names(100, 50), names(100, 99), names(100), names(100, 70, 50, 30, 0)]).toEqual([2, 0, 0, 0]);
  });

  it('値がなければ空とし、数でない値は読まない', () => {
    for (const series of [[], [{ name: 's', values: [null, Number.NaN] }]]) expect(layoutChart(input({ series })).empty).toBe(true);
    expect(layoutChart(input({ categories: [], series: [{ name: 's', values: [] }] })).empty).toBe(true);
  });

  it('目盛りは、1 万以上だけ短く書く', () => {
    expect([formatTick(5000, 8000), formatTick(1_200_000, 2_000_000), formatTick(0.5, 1, (value) => `${value * 100}%`)]).toEqual(['5,000', '120万', '50%']);
  });

  it('小さなグラフは、塗りを区間ごとに閉じ、内容を 1 文で伝える', () => {
    expect(layoutSparkline([0, 10, null, 5], false).area).toBe('M0 100L33.3333333333 0L33.3333333333 100L0 100ZM100 50L100 100L100 100Z');
    expect(describeSparkline('売上', [3, null, 1, 2], (value) => `${value}件`, translator(ja))).toBe('売上：最初 3件、最新 2件、最小 1件、最大 3件');
    expect(describeSparkline('売上', [], String, translator(ja))).toBe('売上：値なし');
  });
});

const SERIES = [{ name: '店舗', values: [120, null, 134] }, { name: '通販', values: [64, 72, 70], color: 5 as const }];
const MONTHS = ['4月', '5月', '6月'];
const wc = () => {
  const host = mount<HTMLElementTagNameMap['tl-bar-chart']>(`<tl-bar-chart caption="売上" unit="万円" category-label="月" categories='${JSON.stringify(MONTHS)}' series='${JSON.stringify(SERIES)}'></tl-bar-chart>`);
  return host.shadowRoot!;
};

describe.each(['React', 'Web Components'])('%s の BarChart', (format) => {
  const open = (): ParentNode => (format === 'React' ? render(<BarChart caption="売上" unit="万円" categoryLabel="月" categories={MONTHS} series={SERIES} />).container : wc());

  it('同じ内容を表でも読める', () => {
    const rows = $$('tr', open()).map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual([['月', '店舗', '通販'], ['4月', '120', '64'], ['5月', '—', '72'], ['6月', '134', '70']]);
  });

  it('矢印キーで値を順に読め、端で止まり、Esc で表示を消す', () => {
    const root = open();
    const plot = $('[role="slider"]', root);
    act(() => plot.focus());
    const read = () => plot.getAttribute('aria-valuetext');
    expect(read()).toBe('4月、店舗 120万円、通販 64万円');
    expect(press('ArrowRight', {}, plot)).toBe(true);
    expect(read()).toBe('5月、店舗 値なし、通販 72万円');
    expect($('[data-side] strong', root).textContent).toBe('5月');
    press('End', {}, plot);
    press('ArrowRight', {}, plot);
    expect(read()).toBe('6月、店舗 134万円、通販 70万円');
    press('Escape', {}, plot);
    expect($$('[data-side]', root)).toHaveLength(0);
    expect(press('a', {}, plot)).toBe(false);
  });

  it('色は並び順で、指定した番号があればそれに従う', () => {
    expect($$('li [data-series]', open()).map((key) => key.dataset.series)).toEqual(['1', '5']);
  });
});

it('系列が 1 つなら凡例を出さず、基準の線があれば名前と値を示す', () => {
  const one = [{ name: '売上', values: [1, 2, 3] }];
  const { container, rerender } = render(<LineChart caption="売上" categories={MONTHS} series={one} />);
  expect($$('li', container)).toHaveLength(0);
  rerender(<LineChart caption="売上" unit="万円" categories={MONTHS} series={one} reference={{ label: '目標', value: 9 }} />);
  expect($$('li', container).map((item) => item.textContent)).toEqual(['目標 9万円']);
});

it('値がなければ、操作できる所を作らずに知らせる', () => {
  const { container } = render(<LineChart caption="売上" categories={[]} series={[]} empty="まだ集計がありません" />);
  expect(container.textContent).toBe('売上まだ集計がありません');
  expect($$('[tabindex]', container)).toHaveLength(0);
});

it('Sparkline は、値の要約を名前に持つ', () => {
  const { container } = render(<Sparkline label="売上" values={[1, 3, 2]} unit="件" />);
  const expected = '売上：最初 1件、最新 2件、最小 1件、最大 3件';
  expect($('[role="img"]', container).getAttribute('aria-label')).toBe(expected);
  const host = mount<HTMLElementTagNameMap['tl-sparkline']>('<tl-sparkline label="売上" values="[1,3,2]" unit="件"></tl-sparkline>');
  expect($('[role="img"]', host.shadowRoot!).getAttribute('aria-label')).toBe(expected);
});
