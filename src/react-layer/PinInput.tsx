// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
import { useLocale } from './lib/useLocale';
import './PinInput.css';

export interface PinInputProps {
  /** 桁数。 */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** すべての桁が埋まったときに呼ばれる。 */
  onComplete?: (value: string) => void;
  label: ReactNode;
  error?: ReactNode;
  /** 入力した文字を伏せる。 */
  masked?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  name?: string;
  /** まとまりの id。ErrorSummary からの移動先にする。 */
  id?: string;
  className?: string;
}

/** 確認コードなど、1 桁ずつ枠を分けた数字の入力欄。貼り付けにも対応する。 */
export function PinInput({
  length = 6,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onComplete,
  label,
  error,
  masked = false,
  size = 'md',
  disabled = false,
  name,
  id: idProp,
  className,
}: PinInputProps) {
  const { t } = useLocale();
  const autoId = useId();
  const id = idProp ?? autoId;
  const rootRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const focus = (index: number) => {
    const input = rootRef.current?.querySelectorAll('input')[Math.max(0, Math.min(length - 1, index))];
    input?.focus();
    input?.select();
  };
  const write = (index: number, text: string) => {
    const digits = text.normalize('NFKC').replace(/\D/g, '');
    if (!digits) return;
    const at = Math.min(index, value.length); // 前の桁を空けたままにしない
    const next = (value.slice(0, at) + digits + value.slice(at + digits.length)).slice(0, length);
    setValue(next);
    focus(at + digits.length);
    if (next.length === length) onComplete?.(next);
  };
  const onKeyDown = (index: number) => (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') focus(index - 1);
    else if (event.key === 'ArrowRight') focus(index + 1);
    else if (event.key === 'Backspace') {
      const at = value[index] ? index : index - 1;
      if (at >= 0) setValue(value.slice(0, at) + value.slice(at + 1));
      focus(at);
    } else return;
    event.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      id={id}
      className={cx('tl-pin-input', className)}
      role="group"
      data-size={size}
      aria-labelledby={`${id}-label`}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <span className="tl-pin-input__label" id={`${id}-label`}>
        {label}
      </span>
      <div className="tl-pin-input__cells">
        {Array.from({ length }, (_, index) => (
          <input
            key={index}
            type={masked ? 'password' : 'text'}
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            className="tl-pin-input__cell"
            aria-label={t('{index} 桁目', { index: index + 1 })}
            aria-invalid={error ? true : undefined}
            value={value[index] ?? ''}
            disabled={disabled}
            onFocus={(event) => event.target.select()}
            onChange={(event) => {
              const text = event.target.value;
              // 埋まっている枠に続けて打つと 2 文字になるので、新しい方だけを使う
              write(index, text.length === 2 && value[index] ? text.replace(value[index], '') || text[0]! : text);
            }}
            onPaste={(event: ClipboardEvent) => {
              event.preventDefault();
              write(index, event.clipboardData.getData('text'));
            }}
            onKeyDown={onKeyDown(index)}
          />
        ))}
      </div>
      {error && (
        <p className="tl-pin-input__error" id={`${id}-error`}>
          {error}
        </p>
      )}
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </div>
  );
}
