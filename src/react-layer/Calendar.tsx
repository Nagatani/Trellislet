// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from './lib/cx';
import { addDays, addMonths, formatDate, monthGrid, orderRange, parseIso, today, weekday, type DateRange, weekdayName } from './lib/date';
import { ChevronLeftIcon, ChevronRightIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { useLocale } from './lib/useLocale';
import './Calendar.css';

export interface CalendarProps {
  /** `YYYY-MM-DD`。未選択は空文字。 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  min?: string;
  max?: string;
  /** 選べない日。休業日など。 */
  isDisabled?: (date: string) => boolean;
  /** 週の始まり。0 が日曜、1 が月曜。 */
  weekStart?: 0 | 1;
  /** 年を和暦で表示する。 */
  era?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** 塗って示す期間。`end` が空なら、指している日までを仮に示す。 */
  range?: DateRange | undefined;
  /** 開いたときに、選択中の日へフォーカスする。 */
  autoFocus?: boolean;
  label?: string;
  className?: string;
}


/** 月ごとの日付の選択。土日は色を分け、矢印キーで移動できる。 */
export function Calendar({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  min,
  max,
  isDisabled,
  weekStart = 0,
  era = false,
  size = 'md',
  range,
  autoFocus = false,
  label = 'カレンダー',
  className,
}: CalendarProps) {
  const { lang, t } = useLocale();
  label = t(label);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [cursor, setCursor] = useState(() => {
    const start = [value, range?.start, range?.end].find((date) => parseIso(date)) ?? today();
    return min && start < min ? min : max && start > max ? max : start;
  });
  const [pointed, setPointed] = useState<string>();
  const gridRef = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(autoFocus);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [cursor]);

  const outside = (date: string) => Boolean((min && date < min) || (max && date > max));
  const blocked = (date: string) => outside(date) || Boolean(isDisabled?.(date));
  const show = (date: string) => setCursor(min && date < min ? min : max && date > max ? max : date);

  const onKeyDown = (event: KeyboardEvent) => {
    const offset = (weekday(cursor) - weekStart + 7) % 7;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -offset),
      End: () => addDays(cursor, 6 - offset),
      PageUp: () => addMonths(cursor, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(cursor, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    moveFocus.current = true;
    show(move());
  };

  const shown = range?.start ? orderRange(range.start, range.end || (pointed ?? cursor)) : undefined;
  const inside = (date: string) => Boolean(shown && date >= shown.start && date <= shown.end);
  const edge = (date: string) => (range?.start ? date === range.start || date === range.end : date === value);

  const now = today();
  const month = cursor.slice(0, 7);
  const heading = formatDate(`${month}-01`, { year: 'numeric', month: 'long' }, era, lang);
  const previous = addMonths(`${month}-01`, -1);
  const next = addMonths(`${month}-01`, 1);
  return (
    <div className={cx('tl-calendar', className)} data-size={size} role="group" aria-label={label}>
      <div className="tl-calendar__header">
        <button
          type="button"
          className="tl-calendar__nav"
          aria-label={t('前の月')}
          disabled={Boolean(min && addDays(`${month}-01`, -1) < min)}
          onClick={() => show(previous)}
        >
          <ChevronLeftIcon />
        </button>
        <span className="tl-calendar__title" aria-live="polite">
          {heading}
        </span>
        <button
          type="button"
          className="tl-calendar__nav"
          aria-label={t('次の月')}
          disabled={Boolean(max && next > max)}
          onClick={() => show(next)}
        >
          <ChevronRightIcon />
        </button>
      </div>
      <table ref={gridRef} role="grid" aria-label={heading} className="tl-calendar__grid" onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, index) => {
              const day = (index + weekStart) % 7;
              return (
                <th key={day} scope="col" className="tl-calendar__weekday" data-day={day} abbr={weekdayName(day, 'long', lang)}>
                  {weekdayName(day, 'short', lang)}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {monthGrid(cursor, weekStart).map((week) => (
            <tr key={week[0]}>
              {week.map((date) => (
                <td key={date} className="tl-calendar__cell" aria-selected={edge(date) || Boolean(range?.end && inside(date))}>
                  <button
                    type="button"
                    className="tl-calendar__day"
                    tabIndex={date === cursor ? 0 : -1}
                    data-day={weekday(date)}
                    data-outside={date.slice(0, 7) !== month || undefined}
                    data-selected={edge(date) || undefined}
                    data-inside={inside(date) || undefined}
                    aria-current={date === now ? 'date' : undefined}
                    aria-label={formatDate(date, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }, era, lang)}
                    aria-disabled={blocked(date) || undefined}
                    onPointerEnter={() => setPointed(date)}
                    onPointerLeave={() => setPointed(undefined)}
                    onClick={() => {
                      if (blocked(date)) return;
                      moveFocus.current = true;
                      setCursor(date);
                      setValue(date);
                    }}
                  >
                    {Number(date.slice(8))}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
