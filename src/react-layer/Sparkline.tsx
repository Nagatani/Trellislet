// src/components から `npm run generate` で生成。直接編集しない。
import { describeSparkline, formatValue, layoutSparkline } from './lib/chart';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './Sparkline.css';

export interface SparklineProps {
  /** 何の値か。読み上げに使う（「売上の推移」など）。 */
  label: string;
  /** 古い順の値。ない所は `null` にする。 */
  values: ReadonlyArray<number | null>;
  variant?: 'line' | 'area' | 'bar';
  /** `--tl-chart-1`〜`8` の番号。 */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  size?: 'sm' | 'md' | 'lg';
  /** 置いた場所の幅いっぱいに広げる。 */
  fullWidth?: boolean;
  /** 値の単位。読み上げに使う。 */
  unit?: string;
  format?: (value: number) => string;
  className?: string;
}

/** 数値の横に添える、軸のない小さなグラフ。増減の形だけを見せる。 */
export function Sparkline({ label, values, variant = 'line', color = 1, size = 'md', fullWidth = false, unit = '', format, className }: SparklineProps) {
  const { lang, t } = useLocale();
  const { path, area, last, bars } = layoutSparkline(values, variant === 'bar');
  return (
    <span
      role="img"
      aria-label={describeSparkline(label, values, (value) => formatValue(value, format, unit, lang), t)}
      className={cx('tl-sparkline', className)}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-color={color}
    >
      {variant === 'bar' ? (
        bars.map((bar, index) => <span key={index} className="tl-sparkline__slot">{bar && <span className="tl-sparkline__bar" style={{ bottom: `${bar.from}%`, height: `${bar.size}%` }} />}</span>)
      ) : (
        <>
          <svg className="tl-sparkline__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {variant === 'area' && <path className="tl-sparkline__area" d={area} />}
            <path className="tl-sparkline__stroke" d={path} />
          </svg>
          {last && <span className="tl-sparkline__dot" style={{ insetInlineStart: `${last.x}%`, bottom: `${last.y}%` }} />}
        </>
      )}
    </span>
  );
}
