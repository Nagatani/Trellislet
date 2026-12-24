// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from './lib/cx';
import './ProgressBar.css';

export interface ProgressBarProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** 省略すると、終わりの分からない進行表示になる。 */
  value?: number;
  max?: number;
  label?: ReactNode;
  showValue?: boolean;
  formatValue?: (value: number, max: number) => string;
  variant?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  formatValue = (current, total) => `${Math.round((current / total) * 100)}%`,
  variant = 'accent',
  size = 'md',
  className,
  style,
  'aria-label': ariaLabel,
  ...rest
}: ProgressBarProps) {
  const id = useId();
  const known = value !== undefined;
  const current = Math.min(max, Math.max(0, value ?? 0));
  return (
    <div
      {...rest}
      className={cx('tl-progress-bar', className)}
      data-variant={variant}
      data-size={size}
      data-indeterminate={!known || undefined}
      style={{ '--_ratio': max > 0 ? current / max : 0, ...style } as CSSProperties}
    >
      {(label || (showValue && known)) && (
        <div className="tl-progress-bar__header">
          {label && (
            <span className="tl-progress-bar__label" id={id}>
              {label}
            </span>
          )}
          {showValue && known && <span className="tl-progress-bar__value">{formatValue(current, max)}</span>}
        </div>
      )}
      <div
        role="progressbar"
        className="tl-progress-bar__track"
        aria-label={ariaLabel}
        aria-labelledby={label ? id : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={known ? current : undefined}
        aria-valuetext={known ? formatValue(current, max) : undefined}
      >
        <div className="tl-progress-bar__bar" />
      </div>
    </div>
  );
}
