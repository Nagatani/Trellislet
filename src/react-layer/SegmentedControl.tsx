// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
import './SegmentedControl.css';

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  /** 省くと先頭の選択肢。 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 読み上げ名。 */
  label: string;
  /** `solid` は枠をつないだ形、`soft` はくぼみの中を動く形。 */
  variant?: 'solid' | 'soft';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  name?: string;
  className?: string;
}

/** 少ない選択肢から 1 つを選ぶ。画面の切り替えには Tabs を使う。 */
export function SegmentedControl({
  options,
  value: valueProp,
  defaultValue = options[0]?.value ?? '',
  onValueChange,
  label,
  variant = 'solid',
  size = 'md',
  fullWidth = false,
  disabled = false,
  name: nameProp,
  className,
}: SegmentedControlProps) {
  const autoName = useId();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx('tl-segmented-control', className)}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth || undefined}
    >
      {options.map((option) => (
        <label key={option.value} className="tl-segmented-control__option">
          <input
            type="radio"
            className="tl-segmented-control__input"
            name={nameProp ?? autoName}
            value={option.value}
            checked={option.value === value}
            disabled={disabled || option.disabled}
            onChange={() => setValue(option.value)}
          />
          {option.icon}
          {option.label}
        </label>
      ))}
    </div>
  );
}
