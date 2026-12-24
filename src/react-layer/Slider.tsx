// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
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
  formatValue = String,
  onChange,
  id: idProp,
  className,
  ...rest
}: SliderProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue ?? min, onValueChange);
  const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  return (
    <div
      className={cx('tl-slider', className)}
      data-variant={variant}
      data-size={size}
      style={{ '--_ratio': ratio } as CSSProperties}
    >
      {(label || showValue) && (
        <div className="tl-slider__header">
          {label && (
            <label className="tl-slider__label" htmlFor={id}>
              {label}
            </label>
          )}
          {showValue && (
            <output className="tl-slider__value" htmlFor={id}>
              {formatValue(value)}
            </output>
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
      />
    </div>
  );
}
