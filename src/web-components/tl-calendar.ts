import { addDays, addMonths, formatDate, monthGrid, orderRange, parseIso, today, weekday, type DateRange, weekdayName } from './lib/date';
import { h, icon, patch } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: Calendar
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-calendar {
  --_cell: max(2.25rem * var(--tl-text-scale), var(--tl-target));

  display: inline-block;
  box-sizing: border-box;
  /* 置いた場所が狭ければ、7 日分が収まるまで日付の幅を縮める */
  width: calc((var(--_cell) + 2px) * 7);
  max-width: 100%;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: 1.2;
}

.tl-calendar[data-size='sm'] {
  --_cell: max(1.875rem * var(--tl-text-scale), var(--tl-target));

  font-size: var(--tl-text-sm);
}

.tl-calendar[data-size='lg'] {
  --_cell: max(2.75rem * var(--tl-text-scale), var(--tl-target));

  font-size: var(--tl-text-lg);
}

.tl-calendar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--tl-space-2);
}

.tl-calendar__title {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-weight: var(--tl-weight-bold);
}

.tl-calendar__nav,
.tl-calendar__day {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--_cell);
  height: var(--_cell);
  margin: 0;
  padding: 0;
  border: var(--tl-border-width) solid transparent;
  border-radius: var(--tl-radius-md);
  background: transparent;
  color: inherit;
  font: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.tl-calendar__nav:hover:not(:disabled),
.tl-calendar__day:hover:not([aria-disabled='true'], [data-selected]) {
  background: var(--tl-accent-soft);
}

.tl-calendar__nav:focus-visible,
.tl-calendar__day:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 1px;
}

.tl-calendar__nav:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-calendar__day {
  width: 100%;
}

.tl-calendar__grid {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

.tl-calendar__weekday {
  padding: 0 0 var(--tl-space-1);
  color: var(--tl-text-muted);
  font-size: 0.875em;
  font-weight: var(--tl-weight-medium);
  text-align: center;
}

.tl-calendar__cell {
  padding: 1px;
}

.tl-calendar__weekday[data-day='0'],
.tl-calendar__day[data-day='0'] {
  color: var(--tl-danger-text);
}

.tl-calendar__weekday[data-day='6'],
.tl-calendar__day[data-day='6'] {
  color: var(--tl-info-text);
}

/* 前後の月の日も押せるので、薄くしすぎず、曜日の色を外して区別する */
.tl-calendar__day[data-outside] {
  color: var(--tl-text-muted);
}

.tl-calendar__day[aria-current='date'] {
  border-color: var(--tl-border-strong);
  font-weight: var(--tl-weight-bold);
}

.tl-calendar__day[data-inside]:not([data-selected]) {
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
}

.tl-calendar__day[data-selected] {
  border-color: var(--tl-border-filled);
  background: var(--tl-accent);
  color: var(--tl-on-accent);
  font-weight: var(--tl-weight-bold);
  opacity: 1;
}

.tl-calendar__day[aria-disabled='true'] {
  opacity: 0.35;
  text-decoration: line-through;
  cursor: not-allowed;
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-calendar__day[data-inside] {
    border-color: Highlight;
  }

  .tl-calendar__day[data-selected] {
    --tl-focus: CanvasText;

    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }
}
`;
// #endregion


/**
 * `<tl-calendar value="2026-04-01" min="2026-04-01" blocked-dates='["2026-04-29"]'></tl-calendar>`
 *
 * - 日付は `YYYY-MM-DD`。未選択は空文字
 * - 選べない日は `blocked-dates` の配列か、`isBlocked` プロパティの関数で決める
 * - `range`（`{ start, end }`）：塗って示す期間。`end` が空なら、指している日までを仮に示す
 * - イベント：`tl-change`（`detail.value`）
 */
export class TlCalendar extends TlElement {
  static override props = { value: '', min: '', max: '', weekStart: 0, era: false, size: 'md', label: 'カレンダー' };
  static override data = { blockedDates: [], isBlocked: undefined, range: undefined };
  static override styles = `${styles}
/* inline-block だと、置いた場所の行の高さが加わる */
:host { display: inline-flex; }`;

  declare value: string;
  declare min: string;
  declare max: string;
  /** 週の始まり。0 が日曜、1 が月曜。 */
  declare weekStart: 0 | 1;
  /** 年を和暦で表示する。 */
  declare era: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare label: string;
  declare blockedDates: string[];
  declare isBlocked: ((date: string) => boolean) | undefined;
  declare range: DateRange | undefined;
  private pointed = '';
  private cursor = '';
  private known = '';

  protected template() {
    return '<div class="tl-calendar" part="base" role="group"></div>';
  }

  /** カーソルのある日へフォーカスする。 */
  override focus(options?: FocusOptions) {
    this.root.querySelector<HTMLElement>('[tabindex="0"]')?.focus(options);
  }

  private clamp(date: string): string {
    const { min, max } = this;
    return min && date < min ? min : max && date > max ? max : date;
  }

  private show(date: string, focus = false) {
    this.cursor = this.clamp(date);
    this.redraw();
    if (focus) this.focus();
  }

  private onKeyDown(event: KeyboardEvent) {
    const { cursor } = this;
    const offset = (weekday(cursor) - this.weekStart + 7) % 7;
    const months = event.shiftKey ? 12 : 1;
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -offset),
      End: () => addDays(cursor, 6 - offset),
      PageUp: () => addMonths(cursor, -months),
      PageDown: () => addMonths(cursor, months),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    this.show(move(), true);
  }

  protected update() {
    const { value, min, max, era, weekStart, range } = this;
    // 値が外から変わったら、その月を表示する
    if (!this.cursor || value !== this.known) this.cursor = this.clamp([value, this.cursor, range?.start, range?.end].find((date) => parseIso(date)) ?? today());
    this.known = value;
    const { cursor } = this;
    const base = this.$('.tl-calendar');
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    const blocked = (date: string) =>
      Boolean((min && date < min) || (max && date > max) || this.blockedDates.includes(date) || this.isBlocked?.(date));
    const shown = range?.start ? orderRange(range.start, range.end || this.pointed || cursor) : undefined;
    const inside = (date: string) => Boolean(shown && date >= shown.start && date <= shown.end);
    const edge = (date: string) => (range?.start ? date === range.start || date === range.end : date === value);
    const point = (date: string) => {
      this.pointed = date;
      if (range?.start && !range.end) this.redraw();
    };
    const now = today();
    const month = cursor.slice(0, 7);
    const first = `${month}-01`;
    const next = addMonths(first, 1);
    const heading = formatDate(first, { year: 'numeric', month: 'long' }, era, this.locale);
    patch(base, [
      h('div', { class: 'tl-calendar__header' },
        h('button', {
          type: 'button', class: 'tl-calendar__nav', 'aria-label': this.t('前の月'), disabled: Boolean(min && addDays(first, -1) < min),
          onclick: () => this.show(addMonths(first, -1)),
        }, icon('chevron-left')),
        h('span', { class: 'tl-calendar__title', 'aria-live': 'polite' }, heading),
        h('button', {
          type: 'button', class: 'tl-calendar__nav', 'aria-label': this.t('次の月'), disabled: Boolean(max && next > max),
          onclick: () => this.show(next),
        }, icon('chevron-right'))),
      h('table', { role: 'grid', 'aria-label': heading, class: 'tl-calendar__grid', onkeydown: (event: KeyboardEvent) => this.onKeyDown(event) },
        h('thead', null, h('tr', null, Array.from({ length: 7 }, (_, index) => {
          const day = (index + weekStart) % 7;
          return h('th', { scope: 'col', class: 'tl-calendar__weekday', 'data-day': day, abbr: weekdayName(day, 'long', this.locale) }, weekdayName(day, 'short', this.locale));
        }))),
        h('tbody', null, monthGrid(cursor, weekStart).map((week) =>
          h('tr', { key: week[0] }, week.map((date) =>
            h('td', { key: date, class: 'tl-calendar__cell', 'aria-selected': edge(date) || Boolean(range?.end && inside(date)) },
              h('button', {
                type: 'button', class: 'tl-calendar__day', tabindex: date === cursor ? 0 : -1,
                'data-day': weekday(date), 'data-outside': date.slice(0, 7) !== month, 'data-selected': edge(date), 'data-inside': inside(date),
                'aria-current': date === now ? 'date' : undefined,
                'aria-label': formatDate(date, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }, era, this.locale),
                'aria-disabled': blocked(date) || undefined,
                onpointerenter: () => point(date),
                onpointerleave: () => point(''),
                onclick: () => {
                  if (blocked(date)) return;
                  this.show(date, true);
                  // 期間を選ぶときは、同じ日を続けて押しても伝える。選んだ日は range で示す
                  if (!range) {
                    if (date === value) return;
                    this.value = date;
                  }
                  this.emit('tl-change', { value: date });
                },
              }, Number(date.slice(8))))))))),
    ]);
  }
}

TlCalendar.define('tl-calendar');

declare global {
  interface HTMLElementTagNameMap {
    'tl-calendar': TlCalendar;
  }
}
