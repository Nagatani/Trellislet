// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
import { useLocale } from './lib/useLocale';
import { Tag } from './Tag';
import './TagInput.css';

export interface TagInputProps {
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: (value: string[]) => void;
  label?: ReactNode;
  'aria-label'?: string;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** 入れられる数の上限。 */
  max?: number;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  required?: boolean;
  /** 渡すと、同じ名前の hidden input を値の数だけ置く。 */
  name?: string;
  id?: string;
  className?: string;
}

/** 複数の言葉を Enter か読点で区切って入れる欄。宛先やキーワードに使う。 */
export function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  label,
  'aria-label': ariaLabel,
  description,
  error,
  placeholder = '入力して Enter',
  max = Infinity,
  variant = 'outline',
  size = 'md',
  disabled = false,
  required,
  name,
  id: idProp,
  className,
}: TagInputProps) {
  const { t } = useLocale();
  placeholder = t(placeholder);
  const autoId = useId();
  const id = idProp ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [text, setText] = useState('');

  const add = (raw: string) => {
    const words = raw.split(/[,、\n\t]/).map((word) => word.trim()).filter(Boolean);
    const next = [...new Set([...value, ...words])].slice(0, max);
    if (next.length !== value.length) setValue(next);
    setText('');
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' && text.trim()) {
      event.preventDefault();
      add(text);
    } else if (event.key === 'Backspace' && text === '' && value.length > 0) setValue(value.slice(0, -1));
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <span
        className={cx('tl-tag-input', className)}
        data-variant={variant}
        data-size={size}
        data-invalid={error ? true : undefined}
        data-disabled={disabled || undefined}
        onClick={(event) => event.target === event.currentTarget && inputRef.current?.focus()}
      >
        {value.map((word) => (
          <Tag
            key={word}
            size={size}
            disabled={disabled}
            onRemove={() => {
              setValue(value.filter((other) => other !== word));
              inputRef.current?.focus();
            }}
          >
            {word}
          </Tag>
        ))}
        <input
          {...fieldAria({ id, description, error })}
          ref={inputRef}
          id={id}
          type="text"
          autoComplete="off"
          className="tl-tag-input__input"
          aria-label={ariaLabel}
          aria-required={required || undefined}
          placeholder={value.length === 0 ? placeholder : undefined}
          value={text}
          disabled={disabled}
          readOnly={value.length >= max}
          onChange={(event) => (/[,、]/.test(event.target.value) ? add(event.target.value) : setText(event.target.value))}
          onKeyDown={onKeyDown}
          onBlur={() => text.trim() && add(text)}
        />
      </span>
      {name && value.map((word) => <input key={word} type="hidden" name={name} value={word} disabled={disabled} />)}
    </Field>
  );
}
