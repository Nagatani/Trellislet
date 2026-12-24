// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useState, type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { MinusIcon, PlusIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import './NumberInput.css';

export interface NumberInputProps
  extends Omit<ComponentPropsWithRef<'input'>, 'value' | 'defaultValue' | 'size' | 'type' | 'min' | 'max' | 'step' | 'prefix'> {
  /** 空欄は `null`。 */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 3 桁ごとに区切る。 */
  grouping?: boolean;
  /** 「円」「%」などの単位。 */
  unit?: ReactNode;
  prefix?: ReactNode;
  /** 増減のボタンを付ける。 */
  stepper?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
}

const decimals = (value: number) => (String(value).split('.')[1] ?? '').length;

/** 全角の数字や桁区切りを受け付けて数にする。空欄は `null`、数でなければ `undefined`。 */
export function parseNumber(text: string): number | null | undefined {
  const plain = text.normalize('NFKC').replace(/[,\s]/g, '').replace(/^[−ー]/, '-');
  if (plain === '') return null;
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : undefined;
}

/** 金額や数量の入力欄。確定時に範囲へ収め、桁を区切る。 */
export function NumberInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  grouping = true,
  unit,
  prefix,
  stepper = true,
  label,
  description,
  error,
  variant = 'outline',
  size = 'md',
  id: idProp,
  name,
  required,
  disabled,
  readOnly,
  className,
  onBlur,
  onKeyDown,
  ...rest
}: NumberInputProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable<number | null>(valueProp, defaultValue, onValueChange);
  /** 入力中の文字。確定すると消え、整形した値を表示する。 */
  const [draft, setDraft] = useState<string>();
  const format = (n: number | null) =>
    n === null ? '' : n.toLocaleString('ja-JP', { useGrouping: grouping, maximumFractionDigits: 20 });
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = () => {
    if (draft === undefined) return;
    const parsed = parseNumber(draft);
    if (parsed !== undefined) setValue(parsed === null ? null : clamp(parsed));
    setDraft(undefined);
  };
  const move = (steps: number) => {
    const typed = draft === undefined ? value : (parseNumber(draft) ?? value);
    const base = typed ?? (Number.isFinite(min) ? min - step * Math.sign(steps) : 0);
    // 0.1 + 0.2 のような誤差を、刻みの桁数で丸める
    setValue(clamp(Number((base + steps * step).toFixed(Math.max(decimals(base), decimals(step))))));
    setDraft(undefined);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || disabled || readOnly) return;
    const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (steps) {
      event.preventDefault();
      move(steps);
    } else if (event.key === 'Enter') commit();
  };
  const locked = disabled || readOnly;

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <span
        className={cx('tl-number-input', className)}
        data-variant={variant}
        data-size={size}
        data-invalid={error ? true : undefined}
        data-disabled={disabled || undefined}
      >
        {stepper && (
          <button
            type="button"
            tabIndex={-1}
            className="tl-number-input__step"
            aria-label="減らす"
            disabled={locked || (value !== null && value <= min)}
            onClick={() => move(-1)}
          >
            <MinusIcon />
          </button>
        )}
        {prefix && <span className="tl-number-input__affix">{prefix}</span>}
        <input
          {...rest}
          {...fieldAria({ id, description, error })}
          id={id}
          type="text"
          role="spinbutton"
          inputMode={step % 1 === 0 && min >= 0 ? 'numeric' : 'decimal'}
          autoComplete="off"
          className="tl-number-input__input"
          value={draft ?? format(value)}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-valuenow={value ?? undefined}
          aria-valuetext={value === null ? '未入力' : undefined}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={(event) => {
            commit();
            onBlur?.(event);
          }}
        />
        {unit && <span className="tl-number-input__affix">{unit}</span>}
        {stepper && (
          <button
            type="button"
            tabIndex={-1}
            className="tl-number-input__step"
            aria-label="増やす"
            disabled={locked || (value !== null && value >= max)}
            onClick={() => move(1)}
          >
            <PlusIcon />
          </button>
        )}
      </span>
      {/* 送信する値には桁区切りを入れない */}
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
    </Field>
  );
}
