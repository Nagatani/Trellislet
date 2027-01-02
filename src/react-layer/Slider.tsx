// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { ResetIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useLocale } from './lib/useLocale';
import './Slider.css';

export interface SliderProps
  extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step'> {
  label?: ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  variant?: 'accent' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  /** 基準にする値。渡すと、この値に戻すボタンが付き、つまみのダブルクリックでも戻せる。 */
  resetValue?: number | undefined;
  /** 戻すボタンの読み上げ用の名前。 */
  resetLabel?: string;
  /** 表示と読み上げに使う値の書式。 */
  formatValue?: (value: number) => string;
}

export function Slider({
  label,
  value: valueProp,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  variant = 'accent',
  size = 'md',
  showValue = true,
  resetValue,
  resetLabel = '基準値に戻す',
  formatValue = String,
  onChange,
  onDoubleClick,
  id: idProp,
  className,
  ...rest
}: SliderProps) {
  const { t } = useLocale();
  resetLabel = t(resetLabel);
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue ?? min, onValueChange);
  const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  const root = useRef<HTMLDivElement>(null);
  const base = resetValue === undefined ? undefined : Math.min(max, Math.max(min, resetValue));
  return (
    <div
      ref={root}
      className={cx('tl-slider', className)}
      data-variant={variant}
      data-size={size}
      style={{ '--_ratio': ratio } as CSSProperties}
    >
      {(label || showValue || base !== undefined) && (
        <div className="tl-slider__header">
          {label && (
            <label className="tl-slider__label" id={`${id}-label`} htmlFor={id}>
              {label}
            </label>
          )}
          {showValue && (
            <output className="tl-slider__value" htmlFor={id}>
              {formatValue(value)}
            </output>
          )}
          {base !== undefined && (
            <button
              type="button"
              className="tl-slider__reset"
              id={`${id}-reset`}
              title={resetLabel}
              aria-label={resetLabel}
              aria-labelledby={label ? `${id}-label ${id}-reset` : undefined}
              disabled={rest.disabled || value === base}
              onClick={() => {
                setValue(base);
                // 戻したあとは押せなくなるので、続けて調整できるようつまみへ移す
                root.current?.querySelector('input')?.focus();
              }}
            >
              <ResetIcon />
            </button>
          )}
        </div>
      )}
      <input
        {...rest}
        id={id}
        type="range"
        className="tl-slider__input"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={formatValue(value)}
        onChange={(event) => {
          onChange?.(event);
          setValue(event.currentTarget.valueAsNumber);
        }}
        onDoubleClick={(event) => {
          onDoubleClick?.(event);
          if (base !== undefined && !event.defaultPrevented) setValue(base);
        }}
      />
    </div>
  );
}
