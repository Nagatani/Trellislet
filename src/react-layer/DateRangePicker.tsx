// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Calendar, type CalendarProps } from './Calendar';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import { formatDate, orderRange, parseDate, rangePreset, type DateRange, type RangePreset, type RangePresetName } from './lib/date';
import { CalendarIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useDismiss } from './lib/useDismiss';
import { useFloating } from './lib/useFloating';
import { useLocale } from './lib/useLocale';
import './DateRangePicker.css';

export type { DateRange, RangePreset, RangePresetName } from './lib/date';

export interface DateRangePickerProps extends Pick<CalendarProps, 'min' | 'max' | 'isDisabled' | 'weekStart' | 'era'> {
  /** 開始日と終了日。どちらも `YYYY-MM-DD` で、両端の日を含む。未入力は空文字。 */
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  /** カレンダーの横に並べる期間。名前か、`{ label, start, end }` で渡す。 */
  presets?: ReadonlyArray<RangePresetName | RangePreset>;
  /** 年度が始まる月。 */
  fiscalStart?: number;
  label?: ReactNode;
  'aria-label'?: string;
  description?: ReactNode;
  error?: ReactNode;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  required?: boolean;
  /** フォームで送るときの、開始日の名前。 */
  startName?: string;
  /** フォームで送るときの、終了日の名前。 */
  endName?: string;
  id?: string;
  className?: string;
}

const EMPTY: DateRange = { start: '', end: '' };
const SIDES = [['start', '開始日'], ['end', '終了日']] as const;

/** 開始日と終了日の欄。手で打っても、1 つのカレンダーで 2 回選んでもよい。 */
export function DateRangePicker({
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  presets = [],
  fiscalStart = 4,
  label,
  'aria-label': ariaLabel,
  description,
  error,
  variant = 'outline',
  size = 'md',
  disabled = false,
  required,
  startName,
  endName,
  id: idProp,
  className,
  era = false,
  ...calendar
}: DateRangePickerProps) {
  const { lang, t } = useLocale();
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [draft, setDraft] = useState<Partial<DateRange>>({});
  const [open, setOpen] = useState(false);
  /** カレンダーで先に選んだ日。2 つ目を選ぶまで、値は変えない。 */
  const [first, setFirst] = useState('');
  const boxRef = useRef<HTMLSpanElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFloating(open, boxRef, panelRef, { side: 'bottom', align: 'start' });
  useDismiss(open, () => setOpen(false), boxRef, panelRef);

  const { min, max, isDisabled } = calendar;
  const allowed = (date: string) => !((min && date < min) || (max && date > max) || isDisabled?.(date));
  const change = (next: DateRange) => {
    setDraft({});
    if (next.start !== value.start || next.end !== value.end) setValue(next);
  };
  const commit = (side: keyof DateRange) => {
    const text = draft[side];
    if (text === undefined) return;
    const date = text.trim() === '' ? '' : parseDate(text);
    // 読み取れない文字や選べない日は、直前の値に戻す
    if (date === undefined || (date && !allowed(date))) return setDraft({});
    const next = { ...value, [side]: date };
    // 前後が逆になったら、今入れたほうを残し、もう一方を空にする
    change(next.start && next.end && next.start > next.end ? { ...EMPTY, [side]: date } : next);
  };
  const show = () => {
    setFirst('');
    setOpen(true);
  };
  const choose = (next: DateRange) => {
    change(next);
    setOpen(false);
    toggleRef.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent, side: keyof DateRange) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') commit(side);
    if (event.key === 'ArrowDown' && event.altKey) {
      event.preventDefault();
      commit(side);
      show();
    }
  };
  const wareki = (date: string) => formatDate(date, { era: 'long', year: 'numeric', month: 'long', day: 'numeric' }, true, lang);

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <span
        ref={boxRef}
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={label ? `${id}-label` : undefined}
        className={cx('tl-date-range-picker', className)}
        data-variant={variant}
        data-size={size}
        data-invalid={error ? true : undefined}
        data-disabled={disabled || undefined}
      >
        {SIDES.map(([side, name]) => [
          side === 'end' && <span key="separator" className="tl-date-range-picker__separator" aria-hidden="true">{t('〜')}</span>,
          <input
            key={side}
            {...fieldAria({ id, description, error })}
            id={side === 'start' ? id : `${id}-end`}
            type="text"
            autoComplete="off"
            className="tl-date-range-picker__input"
            aria-label={t(name)}
            placeholder={side === 'start' ? '2026/04/01' : '2026/04/30'}
            value={draft[side] ?? value[side].replaceAll('-', '/')}
            required={required}
            disabled={disabled}
            onChange={(event) => setDraft({ ...draft, [side]: event.target.value })}
            onBlur={() => commit(side)}
            onKeyDown={(event) => onKeyDown(event, side)}
          />,
        ])}
        <button
          ref={toggleRef}
          type="button"
          className="tl-date-range-picker__toggle"
          aria-label={t('カレンダーを開く')}
          aria-haspopup="dialog"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : show())}
        >
          <CalendarIcon />
        </button>
      </span>
      {era && value.start && value.end && <span className="tl-date-range-picker__era">{`${wareki(value.start)}${t('〜')}${wareki(value.end)}`}</span>}
      {startName && <input type="hidden" name={startName} value={value.start} disabled={disabled} />}
      {endName && <input type="hidden" name={endName} value={value.end} disabled={disabled} />}
      {open && (
        <div ref={panelRef} role="dialog" popover="manual" aria-label={t('期間を選ぶ')} className="tl-date-range-picker__panel">
          <p className="tl-date-range-picker__hint" role="status">{first ? t('終了日を選んでください') : t('開始日を選んでください')}</p>
          <div className="tl-date-range-picker__body">
            {presets.length > 0 && (
              <div className="tl-date-range-picker__presets" role="group" aria-label={t('よく使う期間')}>
                {presets.map((item) => {
                  const { label: name, ...range } = rangePreset(item, fiscalStart);
                  // 選べる範囲からはみ出す分は切り詰める
                  const start = min && range.start < min ? min : range.start;
                  const end = max && range.end > max ? max : range.end;
                  return (
                    <button key={name} type="button" className="tl-date-range-picker__preset" disabled={start > end || !allowed(start) || !allowed(end)} onClick={() => choose({ start, end })}>
                      {t(name)}
                    </button>
                  );
                })}
              </div>
            )}
            <Calendar
              {...calendar}
              era={era}
              autoFocus
              size={size === 'lg' ? 'lg' : 'sm'}
              // 選んだ日は range で示す。value は空にして、同じ日を続けて押しても伝わるようにする
              value=""
              range={first ? { start: first, end: '' } : value}
              onValueChange={(date) => (first ? choose(orderRange(first, date)) : setFirst(date))}
            />
          </div>
        </div>
      )}
    </Field>
  );
}
