// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { CheckIcon, ChevronDownIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useDismiss } from './lib/useDismiss';
import { useFloating } from './lib/useFloating';
import './Combobox.css';

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  /** 読み仮名や英語名など、検索だけに使う言葉。 */
  keywords?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  'aria-label'?: string;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** 一致する候補がないときの文。 */
  empty?: ReactNode;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

/** 全角と半角、ひらがなとカタカナ、大文字と小文字の違いを無視する。 */
const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));

/** 文字を打って候補を絞り込む選択欄。候補が多いときに使う。 */
export function Combobox({
  options,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  label,
  'aria-label': ariaLabel,
  description,
  error,
  placeholder = '入力して検索',
  empty = '一致する候補がありません',
  variant = 'outline',
  size = 'md',
  disabled = false,
  required,
  name,
  id: idProp,
  className,
}: ComboboxProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  /** 入力中の文字。`undefined` なら選択中の候補名を表示する。 */
  const [query, setQuery] = useState<string>();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLSpanElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = options.find((option) => option.value === value);
  const words = normalize(query ?? '').split(/\s+/).filter(Boolean);
  const matches = options.filter((option) => {
    const text = normalize(`${option.label} ${option.description ?? ''} ${option.keywords ?? ''}`);
    return words.every((word) => text.includes(word));
  });

  const close = () => {
    setOpen(false);
    setQuery(undefined);
    setActive(-1);
  };
  useFloating(open, boxRef, listRef, { side: 'bottom', align: 'start', matchWidth: true });
  useDismiss(open, close, boxRef, listRef);
  useEffect(() => {
    if (open && active >= 0) listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active]);

  const show = () => {
    if (disabled || open) return;
    setOpen(true);
    setActive(options.findIndex((option) => option.value === value));
  };
  const choose = (option: ComboboxOption | undefined) => {
    if (!option || option.disabled) return;
    setValue(option.value);
    close();
  };
  const seek = (from: number, step: 1 | -1) => {
    for (let i = from; i >= 0 && i < matches.length; i += step) if (!matches[i]!.disabled) return setActive(i);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      if (open) seek(active + 1, 1);
      else show();
    } else if (event.key === 'ArrowUp') {
      if (open) seek(active < 0 ? matches.length - 1 : active - 1, -1);
      else show();
    } else if (event.key === 'Enter' && open) choose(matches[active]);
    else return;
    event.preventDefault();
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <span
        ref={boxRef}
        className={cx('tl-combobox', className)}
        data-variant={variant}
        data-size={size}
        data-invalid={error ? true : undefined}
        data-disabled={disabled || undefined}
      >
        <input
          {...fieldAria({ id, description, error })}
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          className="tl-combobox__input"
          aria-label={ariaLabel}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
          placeholder={selected?.label ?? placeholder}
          value={query ?? selected?.label ?? ''}
          required={required}
          disabled={disabled}
          onClick={show}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            // 消してから離れたら、選択を取り消したとみなす
            if (query === '') setValue('');
            close();
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          className="tl-combobox__toggle"
          aria-label="候補を表示"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            inputRef.current?.focus();
            if (open) close();
            else show();
          }}
        >
          <ChevronDownIcon />
        </button>
      </span>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      {open && (
        <div
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          popover="manual"
          className="tl-combobox__list"
          aria-label={ariaLabel ?? '候補'}
          onMouseDown={(event) => event.preventDefault()}
        >
          {matches.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              className="tl-combobox__option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              data-active={index === active || undefined}
              onPointerMove={() => !option.disabled && setActive(index)}
              onClick={() => choose(option)}
            >
              <span className="tl-combobox__text">
                {option.label}
                {option.description && <span className="tl-combobox__description">{option.description}</span>}
              </span>
              {option.value === value && <CheckIcon />}
            </div>
          ))}
          {matches.length === 0 && <p className="tl-combobox__empty">{empty}</p>}
        </div>
      )}
    </Field>
  );
}
