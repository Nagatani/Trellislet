// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { CheckIcon, ChevronDownIcon, SpinnerIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useFloating } from './lib/useFloating';
import { useLocale } from './lib/useLocale';
import './Select.css';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  /** 見えるラベルを置かない場合の読み上げ名。 */
  'aria-label'?: string;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  required?: boolean;
  /** 渡すと hidden input でフォームに値を載せる。 */
  name?: string;
  id?: string;
  className?: string;
}

export function Select({
  options,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  label,
  'aria-label': ariaLabel,
  description,
  error,
  placeholder = '選択してください',
  variant = 'outline',
  size = 'md',
  disabled = false,
  loading = false,
  required,
  name,
  id: idProp,
  className,
}: SelectProps) {
  const { t } = useLocale();
  placeholder = t(placeholder);
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: '', at: 0 });
  useFloating(open, triggerRef, listRef, { side: 'bottom', align: 'start', matchWidth: true });

  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (open) listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active]);

  /** from から step 方向に、有効な項目を探す。なければ動かない。 */
  const seek = (from: number, step: 1 | -1) => {
    for (let i = from; i >= 0 && i < options.length; i += step) {
      if (!options[i]?.disabled) return i;
    }
    return active;
  };

  const show = () => {
    if (disabled || loading) return;
    const current = options.findIndex((option) => option.value === value && !option.disabled);
    setActive(current >= 0 ? current : seek(0, 1));
    setOpen(true);
  };

  const commit = (index: number) => {
    const option = options[index];
    if (option && !option.disabled) setValue(option.value);
    setOpen(false);
  };

  const search = (key: string) => {
    const now = Date.now();
    const memo = typeahead.current;
    memo.text = now - memo.at > 600 ? key : memo.text + key;
    memo.at = now;
    // 同じ文字の連打は、その文字で始まる項目を順に巡る
    const repeated = [...memo.text].every((char) => char === key);
    const query = (repeated ? key : memo.text).toLowerCase();
    const start = open ? active + (repeated ? 1 : 0) : 0;
    for (let i = 0; i < options.length; i++) {
      const index = (start + i) % options.length;
      const option = options[index];
      if (option && !option.disabled && option.label.toLowerCase().startsWith(query)) {
        setOpen(true);
        setActive(index);
        return;
      }
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled || loading || event.nativeEvent.isComposing) return;
    const { key } = event;
    const typing = key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;

    if (typing) {
      event.preventDefault();
      search(key);
    } else if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key)) {
        event.preventDefault();
        show();
        if (key === 'Home') setActive(seek(0, 1));
        if (key === 'End') setActive(seek(options.length - 1, -1));
      }
    } else if (key === 'Tab') {
      commit(active);
    } else {
      const actions: Record<string, () => void> = {
        ArrowDown: () => setActive(seek(active + 1, 1)),
        ArrowUp: () => setActive(seek(active - 1, -1)),
        Home: () => setActive(seek(0, 1)),
        End: () => setActive(seek(options.length - 1, -1)),
        Enter: () => commit(active),
        ' ': () => commit(active),
        Escape: () => setOpen(false),
      };
      const action = actions[key];
      if (!action) return;
      event.preventDefault();
      event.stopPropagation(); // 外側の Modal まで Esc で閉じないようにする
      action();
    }
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <button
        {...fieldAria({ id, description, error })}
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        className={cx('tl-select', className)}
        data-variant={variant}
        data-size={size}
        aria-label={ariaLabel}
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open && active >= 0 ? `${id}-option-${active}` : undefined}
        aria-required={required || undefined}
        aria-busy={loading || undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        {selected?.icon}
        <span className="tl-select__value" data-placeholder={selected ? undefined : true}>
          {selected?.label ?? placeholder}
        </span>
        <span className="tl-select__chevron">{loading ? <SpinnerIcon /> : <ChevronDownIcon />}</span>
      </button>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      {open && (
        <div
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          popover="manual"
          className="tl-select__list"
          data-size={size}
          aria-label={ariaLabel}
          aria-labelledby={label ? `${id}-label` : undefined}
          // 一覧を押してもボタンからフォーカスを外さない
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              className="tl-select__option"
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              data-active={index === active || undefined}
              onPointerMove={() => !option.disabled && setActive(index)}
              onClick={() => !option.disabled && commit(index)}
            >
              {option.icon}
              <span className="tl-select__text">
                {option.label}
                {option.description && <span className="tl-select__description">{option.description}</span>}
              </span>
              {option.value === value && <CheckIcon className="tl-select__check" />}
            </div>
          ))}
        </div>
      )}
    </Field>
  );
}
