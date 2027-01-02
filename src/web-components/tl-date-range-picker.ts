import './tl-calendar';
import { formatDate, orderRange, parseDate, rangePreset, type DateRange, type RangePreset, type RangePresetName } from './lib/date';
import { field, fieldAria } from './lib/field';
import { Floating } from './lib/floating';
import { h, icon, patch } from './lib/render';
import { TlFormElement } from './tl-base';

// #region styles: Field, DateRangePicker
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-field__label {
  align-self: flex-start;
  font-weight: var(--tl-weight-medium);
}

.tl-field__required {
  margin-inline-start: 0.25em;
  color: var(--tl-danger-text);
}

.tl-field__notes {
  display: flex;
  justify-content: space-between;
  gap: var(--tl-space-3);
}

.tl-field__description,
.tl-field__error {
  margin: 0;
}

.tl-field__description,
.tl-field__aside {
  color: var(--tl-text-muted);
}

.tl-field__aside {
  margin-inline-start: auto;
  font-variant-numeric: tabular-nums;
}

.tl-field__error {
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-medium);
}

.tl-date-range-picker {
  --_pad: var(--tl-control-pad-md);

  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  min-height: var(--tl-control-md);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-snug);
}

.tl-date-range-picker[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  min-height: var(--tl-control-sm);
  font-size: var(--tl-text-sm);
}

.tl-date-range-picker[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  min-height: var(--tl-control-lg);
  font-size: var(--tl-text-lg);
}

.tl-date-range-picker[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-date-range-picker:has(.tl-date-range-picker__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-date-range-picker[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-date-range-picker[data-disabled] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-date-range-picker[data-disabled] > * {
  --tl-disabled-opacity: 1;
}

.tl-date-range-picker__input {
  flex: 1;
  align-self: stretch;
  box-sizing: border-box;
  min-width: 0;
  margin: 0;
  padding: 0 var(--_pad);
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}

.tl-date-range-picker__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-date-range-picker__toggle {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  box-sizing: border-box;
  /* アイコンの大きさと位置を、Select の矢印とそろえる */
  width: max(var(--_pad) * 2 + 1.15em, var(--tl-target));
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: var(--tl-text-muted);
  font: inherit;
  cursor: pointer;
}

.tl-date-range-picker__toggle > svg {
  font-size: 1.15em;
}

.tl-date-range-picker__toggle:hover:not(:disabled) {
  background: color-mix(in srgb, var(--tl-text) 8%, transparent);
  color: var(--tl-text);
}

.tl-date-range-picker__toggle:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-date-range-picker__toggle:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-date-range-picker__separator {
  flex: none;
  color: var(--tl-text-muted);
}

.tl-date-range-picker__era {
  color: var(--tl-text-muted);
}

.tl-date-range-picker__panel {
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  max-width: calc(100vw - var(--tl-space-4));
  margin: 0;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-md);
  color: var(--tl-text);
  padding: var(--tl-space-3);
  animation: tl-date-range-picker-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
  transform-origin: top;
}

.tl-date-range-picker__panel[data-side='top'] {
  --_toward: 1;
  transform-origin: bottom;
}

@keyframes tl-date-range-picker-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * 0.35 * var(--_toward, -1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}

.tl-date-range-picker__body {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tl-space-3);
}

.tl-date-range-picker__presets {
  display: flex;
  flex-direction: column;
  gap: var(--tl-space-1);
}

.tl-date-range-picker__preset {
  box-sizing: border-box;
  min-height: max(var(--tl-control-sm), var(--tl-target));
  margin: 0;
  padding: 0 var(--tl-control-pad-sm);
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--tl-text-sm);
  text-align: start;
  cursor: pointer;
}

.tl-date-range-picker__preset:hover:not(:disabled) {
  background: color-mix(in srgb, var(--tl-text) 8%, transparent);
}

.tl-date-range-picker__preset:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-date-range-picker__preset:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-date-range-picker__hint {
  margin: 0 0 var(--tl-space-2);
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
}

/* カレンダーの幅に足りないときは、候補を上に並べる */
@media (max-width: 30rem) {
  .tl-date-range-picker__body {
    flex-direction: column;
  }

  .tl-date-range-picker__presets {
    flex-flow: row wrap;
  }
}
`;
// #endregion

/**
 * `<tl-date-range-picker label="集計する期間" start-name="from" end-name="to" presets='["this-month", "last-month"]'></tl-date-range-picker>`
 *
 * - 日付は `YYYY-MM-DD`。両端の日を含み、未入力は空文字。手で打っても、カレンダーで 2 回選んでもよい
 * - 前後が逆になる日を打つと、打ったほうを残し、もう一方を空にする。カレンダーでは、早いほうが開始日になる
 * - 期間の途中には、選べない日を含められる。両端には選べない
 * - `presets`：`today` `last-7-days` `this-month` `last-month` `this-fiscal-year` `last-fiscal-year` か、`{ label, start, end }` の配列
 * - イベント：`tl-change`（`detail.start` と `detail.end`）
 */
export class TlDateRangePicker extends TlFormElement {
  static override props = {
    start: '', end: '', min: '', max: '', fiscalStart: 4, weekStart: 0, era: false, label: '', description: '', error: '', startName: '', endName: '',
    variant: 'outline', size: 'md', disabled: false, required: false,
  };
  static override data = { presets: [], blockedDates: [], isBlocked: undefined };
  static override styles = `${styles}
:host { display: block; }`;

  declare start: string;
  declare end: string;
  declare min: string;
  declare max: string;
  /** 年度が始まる月。 */
  declare fiscalStart: number;
  declare weekStart: 0 | 1;
  declare era: boolean;
  declare label: string;
  declare description: string;
  declare error: string;
  /** フォームで送るときの、開始日の名前。 */
  declare startName: string;
  /** フォームで送るときの、終了日の名前。 */
  declare endName: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  declare presets: Array<RangePresetName | RangePreset>;
  declare blockedDates: string[];
  declare isBlocked: ((date: string) => boolean) | undefined;
  private initial: DateRange = { start: '', end: '' };
  private draft: Partial<DateRange> = {};
  private open = false;
  /** カレンダーで先に選んだ日。2 つ目を選ぶまで、値は変えない。 */
  private first = '';
  private readonly floating = new Floating({
    anchor: () => this.$('.tl-date-range-picker'),
    panel: () => this.root.querySelector<HTMLElement>('#panel'),
    onDismiss: (reason) => this.close(reason === 'escape'),
  });

  protected template() {
    return '<div class="tl-field" part="base"></div>';
  }

  protected override setup() {
    this.initial = { start: this.start, end: this.end };
  }

  protected override reset() {
    this.draft = {};
    Object.assign(this, this.initial);
  }

  disconnectedCallback() {
    this.open = false;
    this.floating.stop();
  }

  private show() {
    if (this.isDisabled) return;
    this.first = '';
    this.open = true;
    this.redraw();
    this.$('tl-calendar').focus({ preventScroll: true });
  }

  private close(refocus: boolean) {
    this.open = false;
    this.redraw();
    if (refocus) this.$('#toggle').focus();
  }

  private allowed(date: string): boolean {
    const { min, max } = this;
    return !((min && date < min) || (max && date > max) || this.blockedDates.includes(date) || this.isBlocked?.(date));
  }

  private change({ start, end }: DateRange) {
    this.draft = {};
    if (start === this.start && end === this.end) return this.redraw();
    this.start = start;
    this.end = end;
    this.emit('tl-change', { start, end });
  }

  private settle(side: keyof DateRange) {
    const text = this.draft[side];
    if (text === undefined) return;
    const { start, end } = this;
    const date = text.trim() === '' ? '' : parseDate(text);
    // 読み取れない文字や選べない日は、直前の値に戻す
    if (date === undefined || (date && !this.allowed(date))) return this.change({ start, end });
    const next = { start, end, [side]: date };
    // 前後が逆になったら、今入れたほうを残し、もう一方を空にする
    this.change(next.start && next.end && next.start > next.end ? { start: '', end: '', [side]: date } : next);
  }

  private choose(range: DateRange) {
    this.close(true);
    this.change(range);
  }

  private input(side: keyof DateRange, name: string) {
    return h('input', {
      ...fieldAria(this, this),
      id: side === 'start' ? 'input' : 'end', key: side, type: 'text', autocomplete: 'off', class: 'tl-date-range-picker__input', 'aria-label': name,
      placeholder: side === 'start' ? '2026/04/01' : '2026/04/30', value: this.draft[side] ?? this[side].replaceAll('-', '/'),
      required: this.required, disabled: this.isDisabled,
      oninput: (event: Event) => {
        this.draft[side] = (event.target as HTMLInputElement).value;
      },
      onblur: () => this.settle(side),
      onkeydown: (event: KeyboardEvent) => {
        if (event.isComposing) return;
        if (event.key === 'Enter') {
          this.settle(side);
          this.form?.requestSubmit();
        } else if (event.key === 'ArrowDown' && event.altKey) {
          event.preventDefault();
          this.settle(side);
          this.show();
        }
      },
    });
  }

  private preset(item: RangePresetName | RangePreset) {
    const { label, ...range } = rangePreset(item, this.fiscalStart);
    // 選べる範囲からはみ出す分は切り詰める
    const start = this.min && range.start < this.min ? this.min : range.start;
    const end = this.max && range.end > this.max ? this.max : range.end;
    return h('button', {
      key: label, type: 'button', class: 'tl-date-range-picker__preset', disabled: start > end || !this.allowed(start) || !this.allowed(end),
      onclick: () => this.choose({ start, end }),
    }, this.t(label));
  }

  protected update() {
    const { start, end, open, first, error, required, size, era } = this;
    const disabled = this.isDisabled;
    const wareki = (date: string) => formatDate(date, { era: 'long', year: 'numeric', month: 'long', day: 'numeric' }, true, this.locale);
    patch(this.$('.tl-field'), field(this,
      h('span', {
        class: 'tl-date-range-picker', part: 'control', role: 'group', 'aria-label': this.getAttribute('aria-label') ?? this.label, 'data-variant': this.variant,
        'data-size': size, 'data-invalid': error !== '', 'data-disabled': disabled,
      },
      this.input('start', this.t('開始日')),
      h('span', { class: 'tl-date-range-picker__separator', 'aria-hidden': 'true' }, this.t('〜')),
      this.input('end', this.t('終了日')),
      h('button', {
        id: 'toggle', type: 'button', class: 'tl-date-range-picker__toggle', 'aria-label': this.t('カレンダーを開く'),
        'aria-haspopup': 'dialog', 'aria-expanded': open, disabled,
        onclick: () => (this.open ? this.close(false) : this.show()),
      }, icon('calendar'))),
      era && start && end && h('span', { class: 'tl-date-range-picker__era' }, `${wareki(start)}${this.t('〜')}${wareki(end)}`),
      open && h('div', { id: 'panel', role: 'dialog', popover: 'manual', 'aria-label': this.t('期間を選ぶ'), class: 'tl-date-range-picker__panel', part: 'panel' },
        h('p', { class: 'tl-date-range-picker__hint', role: 'status' }, first ? this.t('終了日を選んでください') : this.t('開始日を選んでください')),
        h('div', { class: 'tl-date-range-picker__body' },
          this.presets.length > 0 && h('div', { class: 'tl-date-range-picker__presets', role: 'group', 'aria-label': this.t('よく使う期間') }, this.presets.map((item) => this.preset(item))),
          h('tl-calendar', {
            min: this.min || undefined, max: this.max || undefined, 'week-start': this.weekStart, era, size: size === 'lg' ? 'lg' : 'sm',
            '.blockedDates': this.blockedDates, '.isBlocked': this.isBlocked, '.range': first ? { start: first, end: '' } : { start, end },
            'ontl-change': (event: CustomEvent) => {
              event.stopPropagation();
              const date: string = event.detail.value;
              if (this.first) return this.choose(orderRange(this.first, date));
              this.first = date;
              this.redraw();
            },
          }))),
    ));
    this.floating.sync();
    const data = new FormData();
    if (this.startName) data.append(this.startName, start);
    if (this.endName) data.append(this.endName, end);
    this.syncValue(data, required && !(start && end), this.$(start ? '#end' : '#input'));
  }
}

TlDateRangePicker.define('tl-date-range-picker');

declare global {
  interface HTMLElementTagNameMap {
    'tl-date-range-picker': TlDateRangePicker;
  }
}
