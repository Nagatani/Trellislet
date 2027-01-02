// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type ReactNode } from 'react';
import { Calendar, type CalendarProps } from './Calendar';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { formatDate, parseDate, parseIso } from './lib/date';
import { CalendarIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useDismiss } from './lib/useDismiss';
import { useFloating } from './lib/useFloating';
import { useLocale } from './lib/useLocale';
import './DatePicker.css';

export { parseDate } from './lib/date';

export interface DatePickerProps extends Pick<CalendarProps, 'min' | 'max' | 'isDisabled' | 'weekStart' | 'era'> {
  /** `YYYY-MM-DD`。未入力は空文字。 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  'aria-label'?: string;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  required?: boolean;
  name?: string;
  /** 本人の誕生日なら `bday` のように、自動入力の目的を渡す。 */
  autoComplete?: string;
  id?: string;
  className?: string;
}

/** 手で打ってもカレンダーから選んでもよい日付の欄。和暦の入力と表示に対応する。 */
export function DatePicker({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  label,
  'aria-label': ariaLabel,
  description,
  error,
  placeholder = '2026/04/01',
  variant = 'outline',
  size = 'md',
  disabled = false,
  required,
  name,
  autoComplete = 'off',
  id: idProp,
  className,
  era = false,
  ...calendar
}: DatePickerProps) {
  const { lang, t } = useLocale();
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string>();
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLSpanElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFloating(open, boxRef, panelRef, { side: 'bottom', align: 'start' });
  useDismiss(open, () => setOpen(false), boxRef, panelRef);

  const { min, max, isDisabled } = calendar;
  const allowed = (date: string) => !((min && date < min) || (max && date > max) || isDisabled?.(date));
  const commit = () => {
    if (draft === undefined) return;
    const next = draft.trim() === '' ? '' : parseDate(draft);
    // 読み取れない文字や選べない日は、直前の値に戻す
    if (next === '' || (next && allowed(next))) setValue(next);
    setDraft(undefined);
  };
  const known = parseIso(value);
  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <span
        ref={boxRef}
        className={cx('tl-date-picker', className)}
        data-variant={variant}
        data-size={size}
        data-invalid={error ? true : undefined}
        data-disabled={disabled || undefined}
      >
        <input
          {...fieldAria({ id, description, error })}
          id={id}
          type="text"
          autoComplete={autoComplete}
          className="tl-date-picker__input"
          aria-label={ariaLabel}
          placeholder={placeholder}
          value={draft ?? value.replaceAll('-', '/')}
          required={required}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'Enter') commit();
            if (event.key === 'ArrowDown' && event.altKey) {
              event.preventDefault();
              commit();
              setOpen(true);
            }
          }}
        />
        {era && known && <span className="tl-date-picker__era">{formatDate(value, { era: 'long', year: 'numeric' }, true, lang)}</span>}
        <button
          ref={toggleRef}
          type="button"
          className="tl-date-picker__toggle"
          aria-label={t('カレンダーを開く')}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => setOpen(!open)}
        >
          <CalendarIcon />
        </button>
      </span>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      {open && (
        <div ref={panelRef} role="dialog" popover="manual" aria-label={t('日付を選ぶ')} className="tl-date-picker__panel">
          <Calendar
            {...calendar}
            era={era}
            autoFocus
            size={size === 'lg' ? 'lg' : 'sm'}
            value={value}
            onValueChange={(next) => {
              setValue(next);
              setDraft(undefined);
              setOpen(false);
              toggleRef.current?.focus();
            }}
          />
        </div>
      )}
    </Field>
  );
}
