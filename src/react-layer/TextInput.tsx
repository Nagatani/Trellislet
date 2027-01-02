// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { CloseIcon, SpinnerIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './TextInput.css';

export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  label?: ReactNode;
  description?: ReactNode;
  /** 渡すとエラー表示になり、`aria-invalid` が付く。 */
  error?: ReactNode;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  /** 入力があるとき、消去ボタンを出す。 */
  clearable?: boolean;
  clearLabel?: string;
  leadingIcon?: ReactNode;
  onValueChange?: (value: string) => void;
}

export function TextInput({
  label,
  description,
  error,
  variant = 'outline',
  size = 'md',
  loading = false,
  clearable = false,
  clearLabel = '入力を消去',
  leadingIcon,
  onValueChange,
  onChange,
  id: idProp,
  className,
  placeholder,
  ...rest
}: TextInputProps) {
  const { t } = useLocale();
  clearLabel = t(clearLabel);
  const autoId = useId();
  const id = idProp ?? autoId;
  const controlRef = useRef<HTMLDivElement>(null);

  const clear = () => {
    const input = controlRef.current?.querySelector('input');
    if (!input) return;
    // React は value への代入を監視しているので、素の setter を使ってから input イベントを送る
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={rest.required}>
      <div
        ref={controlRef}
        className={cx('tl-text-input', className)}
        data-variant={variant}
        data-size={size}
        data-invalid={error ? true : undefined}
      >
        {leadingIcon && <span className="tl-text-input__icon">{leadingIcon}</span>}
        <input
          {...fieldAria({ id, description, error })}
          {...rest}
          id={id}
          className="tl-text-input__input"
          // 空白 1 文字でも置いておくと、:placeholder-shown で「未入力」を判定できる
          placeholder={placeholder || ' '}
          aria-busy={loading || undefined}
          onChange={(event) => {
            onChange?.(event);
            onValueChange?.(event.currentTarget.value);
          }}
        />
        {loading && (
          <span className="tl-text-input__icon">
            <SpinnerIcon />
          </span>
        )}
        {clearable && !rest.disabled && !rest.readOnly && (
          <button type="button" className="tl-text-input__clear" aria-label={clearLabel} onClick={clear}>
            <CloseIcon />
          </button>
        )}
      </div>
    </Field>
  );
}
