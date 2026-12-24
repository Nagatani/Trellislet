// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type ReactNode } from 'react';
import { Calendar, type CalendarProps } from './Calendar';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { formatDate, parseIso, toIso } from './lib/date';
import { CalendarIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useDismiss } from './lib/useDismiss';
import { useFloating } from './lib/useFloating';
import './DatePicker.css';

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
  id?: string;
  className?: string;
}

/** `2026/4/1`、`20260401`、`2026年4月1日`、`令和8年4月1日`、`R8.4.1` を `2026-04-01` にする。 */
export function parseDate(text: string): string | undefined {
  const plain = text.normalize('NFKC').trim().replace('元年', '1年');
  const eras: Record<string, number> = { 令和: 2018, r: 2018, 平成: 1988, h: 1988, 昭和: 1925, s: 1925 };
  const [, era = '', year, month, day] =
    plain.match(/^(令和|平成|昭和|[rhs])?\s*(\d{1,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/i) ??
    plain.match(/^()(\d{4})(\d{2})(\d{2})$/) ??
    [];
  if (!year || (!era && year.length < 4)) return undefined;
  const date = new Date(Date.UTC(Number(year) + (eras[era.toLowerCase()] ?? 0), Number(month) - 1, Number(day)));
  return date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day) ? toIso(date) : undefined;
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
  id: idProp,
  className,
  era = false,
  ...calendar
}: DatePickerProps) {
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
          autoComplete="off"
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
        {era && known && <span className="tl-date-picker__era">{formatDate(value, { era: 'long', year: 'numeric' }, true)}</span>}
        <button
          ref={toggleRef}
          type="button"
          className="tl-date-picker__toggle"
          aria-label="カレンダーを開く"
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
        <div ref={panelRef} role="dialog" popover="manual" aria-label="日付を選ぶ" className="tl-date-picker__panel">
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
