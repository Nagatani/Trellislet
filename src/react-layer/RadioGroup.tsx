// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
import './RadioGroup.css';

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  /** まとまりの id。ErrorSummary からの移動先にする。 */
  id?: string;
  label?: ReactNode;
  'aria-label'?: string;
  description?: ReactNode;
  error?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  variant?: 'plain' | 'card';
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

/** ネイティブのラジオボタンなので、矢印キーでの移動はブラウザに任せている。 */
export function RadioGroup({
  options,
  id: idProp,
  label,
  'aria-label': ariaLabel,
  description,
  error,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  name,
  variant = 'plain',
  size = 'md',
  orientation = 'vertical',
  disabled = false,
  required,
  className,
}: RadioGroupProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const describedBy = [error && `${id}-error`, description && `${id}-description`].filter(Boolean).join(' ');
  return (
    <fieldset
      id={id}
      role="radiogroup"
      className={cx('tl-radio-group', className)}
      data-variant={variant}
      data-size={size}
      data-orientation={orientation}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-describedby={describedBy || undefined}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
    >
      {label && <legend className="tl-radio-group__legend">{label}</legend>}
      {description && (
        <p className="tl-radio-group__description" id={`${id}-description`}>
          {description}
        </p>
      )}
      <div className="tl-radio-group__options">
        {options.map((option, index) => (
          <div key={option.value} className="tl-radio-group__option">
            <input
              id={`${id}-${index}`}
              type="radio"
              className="tl-radio-group__input"
              name={name ?? id}
              value={option.value}
              checked={option.value === value}
              disabled={option.disabled}
              required={required}
              aria-describedby={option.description ? `${id}-${index}-description` : undefined}
              onChange={() => setValue(option.value)}
            />
            <label className="tl-radio-group__label" htmlFor={`${id}-${index}`}>
              {option.label}
            </label>
            {option.description && (
              <span className="tl-radio-group__note" id={`${id}-${index}-description`}>
                {option.description}
              </span>
            )}
          </div>
        ))}
      </div>
      {error && (
        <p className="tl-radio-group__error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  );
}
