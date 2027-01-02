// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import {
  describePoint, formatTick, formatValue, isValue, layoutChart, movePoint, pointAt, type ChartReference, type ChartSeries,
} from './lib/chart';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './ChartFrame.css';

export interface ChartProps {
  /** グラフの題名。何の値かを書く。 */
  caption: string;
  /** 題名を見た目から隠し、読み上げだけに残す。Card の見出しなどに同じ題名があるときに使う。 */
  hideCaption?: boolean;
  /** 横軸の名前。月や商品名など。 */
  categories: readonly string[];
  /** 表の 1 列目の見出し。「月」「商品」など。 */
  categoryLabel?: string;
  /** 値の組。8 つまで。それより多いときは、小さいものを「その他」にまとめる。 */
  series: readonly ChartSeries[];
  /** 値の単位。「円」「件」など。 */
  unit?: string;
  /** 値の書き方。省くと桁区切りを付ける。目盛りにも使う。 */
  format?: (value: number) => string;
  /** 目標や平均など、比べる基準の線。 */
  reference?: ChartReference;
  size?: 'sm' | 'md' | 'lg';
  /** 「表で見る」を付けない。同じ内容の表を、すぐ近くに置くときだけ使う。 */
  hideTable?: boolean;
  /** 値が 1 つもないときの文。 */
  empty?: ReactNode;
  className?: string;
}

interface ChartFrameProps extends ChartProps {
  kind: 'bar' | 'line';
  direction?: 'vertical' | 'horizontal';
  stacked?: boolean;
  showValues?: boolean;
  patterns?: boolean;
  zero?: boolean;
}

/** BarChart と LineChart の共通部分。直接は使わない。 */
export function ChartFrame({
  kind, caption, hideCaption = false, categories, categoryLabel = '項目', series, unit = '', format, reference, size = 'md', hideTable = false,
  empty = 'データがありません', direction = 'vertical', stacked = false, showValues = false, patterns = false, zero = false, className,
}: ChartFrameProps) {
  const { lang, t } = useLocale();
  categoryLabel = t(categoryLabel);
  empty = t(empty);
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const count = categories.length;
  const chart = layoutChart({ kind, categories, series, stacked, zero, reference, size });
  const horizontal = direction === 'horizontal';
  const current = active === null ? null : Math.min(active, count - 1);
  const slot = (index: number) => series[index]!.color ?? index + 1;
  const write = (value: number) => formatValue(value, format, unit, lang);
  const largest = Math.max(...chart.ticks.map(({ value }) => Math.abs(value)));
  const start = (at: number) => (horizontal ? { insetInlineStart: `${at}%` } : { bottom: `${at}%` });
  const values = showValues && (stacked ? count : count * series.length) <= 12;

  const point = (event: PointerEvent<HTMLDivElement>) => setActive(pointAt(event.currentTarget, event.clientX, event.clientY, horizontal));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return setActive(null);
    const next = movePoint(event.key, current ?? (event.key.startsWith('Arrow') ? -1 : 0), count);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  };

  return (
    <figure
      className={cx('tl-chart-frame', className)}
      data-kind={kind}
      data-direction={direction}
      data-size={size}
      data-patterns={patterns || undefined}
      data-values={values || undefined}
      aria-labelledby={`${id}-caption`}
    >
      <figcaption className="tl-chart-frame__head">
        <span id={`${id}-caption`} className="tl-chart-frame__caption" data-hidden={hideCaption || undefined}>
          {caption}
        </span>
        {unit && <span className="tl-chart-frame__unit">{t('単位：{unit}', { unit })}</span>}
      </figcaption>
      {(series.length > 1 || reference) && !chart.empty && (
        <ul className="tl-chart-frame__legend" role="list">
          {series.length > 1 && series.map(({ name }, index) => (
            <li key={index} className="tl-chart-frame__item">
              <LegendKey kind={kind} series={slot(index)} />
              {name}
            </li>
          ))}
          {reference && (
            <li className="tl-chart-frame__item">
              <LegendKey kind="reference" />
              {reference.label} {write(reference.value)}
            </li>
          )}
        </ul>
      )}
      {chart.empty ? (
        <p className="tl-chart-frame__empty">{empty}</p>
      ) : (
        <div className="tl-chart-frame__body" style={horizontal ? { gridTemplateRows: `repeat(${count}, minmax(${stacked ? 2.25 : Math.max(2.25, series.length * 1.125 + 0.75)}rem, auto)) auto` } : undefined}>
          <div className="tl-chart-frame__ticks" aria-hidden="true">
            {chart.ticks.map(({ value }) => (
              <span key={value} className="tl-chart-frame__tick">{formatTick(value, largest, format, lang)}</span>
            ))}
          </div>
          <div
            ref={plot}
            className="tl-chart-frame__plot"
            role="slider"
            tabIndex={0}
            aria-label={t('{caption}の値', { caption })}
            aria-orientation={horizontal ? 'vertical' : 'horizontal'}
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={(current ?? 0) + 1}
            aria-valuetext={describePoint(categories[current ?? 0]!, series, current ?? 0, write, t)}
            onKeyDown={onKeyDown}
            onPointerDown={point}
            onPointerMove={point}
            onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
            onFocus={() => setActive((now) => now ?? 0)}
            onBlur={() => setActive(null)}
            style={horizontal ? { gridRow: `1 / span ${count}` } : undefined}
          >
            {chart.ticks.map(({ value, at }) => (
              <span key={value} className="tl-chart-frame__line" data-zero={value === 0 || undefined} style={start(at)} />
            ))}
            {categories.map((category, index) => (
              <div key={index} className="tl-chart-frame__band" data-index={index} data-active={index === current || undefined}>
                <div className="tl-chart-frame__marks">
                  {chart.bands[index]!.map((bars, place) => {
                    const total = chart.totals[index]![place];
                    return (
                      <div key={place} className="tl-chart-frame__slot">
                        {bars.map((bar) => (
                          <span
                            key={bar.series}
                            className="tl-chart-frame__bar"
                            data-series={slot(bar.series)}
                            data-end={bar.end ?? undefined}
                            data-gap={bar.gap ?? undefined}
                            style={{ ...start(bar.from), [horizontal ? 'width' : 'height']: `${bar.size}%` }}
                          />
                        ))}
                        {values && isValue(total) && (
                          <span className="tl-chart-frame__value" style={start(Math.max(0, ...bars.map(({ from, size }) => from + size), chart.place(0)))}>
                            {formatValue(total, format, '', lang)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                  {kind === 'line' && series.map(({ values: all }, place) => {
                    const value = all[index];
                    return isValue(value) && (index === current || chart.lines[place]!.dots.some((dot) => dot.category === index)) && (
                      <span key={place} className="tl-chart-frame__dot" data-series={slot(place)} style={start(chart.place(value))} />
                    );
                  })}
                </div>
                {index === current && (
                  <div className="tl-chart-frame__tooltip" data-side={index < count / 2 ? 'after' : 'before'}>
                    <strong className="tl-chart-frame__tooltip-title">{category}</strong>
                    {series.map(({ name, values: all }, place) => {
                      const value = all[index];
                      return (
                        <span key={place} className="tl-chart-frame__row">
                          {series.length > 1 && <LegendKey kind={kind} series={slot(place)} />}
                          <span className="tl-chart-frame__name">{name}</span>
                          <span className="tl-chart-frame__number">{isValue(value) ? write(value) : '—'}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            {kind === 'line' && (
              <svg className="tl-chart-frame__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {chart.lines.map(({ path }, index) => <path key={index} data-series={slot(index)} d={path} />)}
              </svg>
            )}
            {chart.reference !== null && <span className="tl-chart-frame__reference" style={start(chart.reference)} />}
          </div>
          {chart.ends.length > 0 && (
            <div className="tl-chart-frame__ends" aria-hidden="true">
              {chart.ends.map(({ series: index, y }) => (
                <span key={index} className="tl-chart-frame__end" style={{ bottom: `${y}%` }}>{series[index]!.name}</span>
              ))}
            </div>
          )}
          <div className="tl-chart-frame__labels" data-skip={chart.every.wide > 1 || undefined} data-skip-narrow={chart.every.narrow > 1 || undefined} aria-hidden="true">
            {categories.map((category, index) => (
              <span
                key={index}
                className="tl-chart-frame__label"
                data-hide={(!horizontal && index % chart.every.wide !== 0) || undefined}
                data-hide-narrow={(!horizontal && index % chart.every.narrow !== 0) || undefined}
                style={horizontal ? { gridRow: index + 1 } : undefined}
              >
                <span>{category}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      {!hideTable && !chart.empty && (
        <details className="tl-chart-frame__details">
          <summary className="tl-chart-frame__summary">{t('表で見る')}</summary>
          <div className="tl-chart-frame__scroll" role="region" aria-label={t('{caption}の表', { caption })} tabIndex={0}>
            <table className="tl-chart-frame__table">
              <thead>
                <tr>
                  <th scope="col" className="tl-chart-frame__cell">{categoryLabel}</th>
                  {series.map(({ name }, index) => <th key={index} scope="col" className="tl-chart-frame__cell" data-number>{name}</th>)}
                </tr>
              </thead>
              <tbody>
                {categories.map((category, row) => (
                  <tr key={row}>
                    <th scope="row" className="tl-chart-frame__cell">{category}</th>
                    {series.map(({ values: all }, index) => {
                      const value = all[row];
                      return <td key={index} className="tl-chart-frame__cell" data-number>{isValue(value) ? formatValue(value, format, '', lang) : '—'}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}

function LegendKey({ kind, series }: { kind: 'bar' | 'line' | 'reference'; series?: number }) {
  if (kind === 'bar') return <span className="tl-chart-frame__swatch" data-series={series} />;
  return (
    <svg className="tl-chart-frame__key" data-series={series} data-reference={kind === 'reference' || undefined} viewBox="0 0 28 8" aria-hidden="true">
      <path d="M1 4H27" />
    </svg>
  );
}
