import './tl-calendar';
import { formatDate, parseDate, parseIso } from './lib/date';
import { field, fieldAria } from './lib/field';
import { Floating } from './lib/floating';
import { h, icon, patch } from './lib/render';
import { TlFormElement } from './tl-base';

// #region styles: Field, DatePicker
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

.tl-date-picker {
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

.tl-date-picker[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  min-height: var(--tl-control-sm);
  font-size: var(--tl-text-sm);
}

.tl-date-picker[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  min-height: var(--tl-control-lg);
  font-size: var(--tl-text-lg);
}

.tl-date-picker[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-date-picker:has(.tl-date-picker__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-date-picker[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-date-picker[data-disabled] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-date-picker[data-disabled] > * {
  --tl-disabled-opacity: 1;
}

.tl-date-picker__input {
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

.tl-date-picker__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-date-picker__toggle {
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

.tl-date-picker__toggle > svg {
  font-size: 1.15em;
}

.tl-date-picker__toggle:hover:not(:disabled) {
  background: color-mix(in srgb, var(--tl-text) 8%, transparent);
  color: var(--tl-text);
}

.tl-date-picker__toggle:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-date-picker__toggle:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-date-picker__era {
  flex: none;
  padding-inline: var(--tl-space-2);
  color: var(--tl-text-muted);
  font-size: 0.875em;
  white-space: nowrap;
}

.tl-date-picker__panel {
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
  animation: tl-date-picker-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
  transform-origin: top;
}

.tl-date-picker__panel[data-side='top'] {
  --_toward: 1;
  transform-origin: bottom;
}

@keyframes tl-date-picker-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * 0.35 * var(--_toward, -1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}
`;
// #endregion

/**
 * `<tl-date-picker label="希望日" name="date" value="2026-04-01" min="2026-04-01"></tl-date-picker>`
 *
 * - 手で打ってもカレンダーから選んでもよい。「令和8年4月1日」「R8.4.1」も読み取る
 * - 選べない日は `blocked-dates` の配列か、`isBlocked` プロパティの関数で決める
 * - イベント：`tl-change`（`detail.value` は `YYYY-MM-DD`。未入力は空文字）
 */
export class TlDatePicker extends TlFormElement {
  static override props = {
    value: '', min: '', max: '', weekStart: 0, era: false, label: '', description: '', error: '', placeholder: '2026/04/01', name: '', autocomplete: '',
    variant: 'outline', size: 'md', disabled: false, required: false,
  };
  static override data = { blockedDates: [], isBlocked: undefined };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare min: string;
  declare max: string;
  declare weekStart: 0 | 1;
  declare era: boolean;
  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  declare name: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  declare blockedDates: string[];
  declare isBlocked: ((date: string) => boolean) | undefined;
  private initial = '';
  private draft?: string | undefined;
  private open = false;
  private readonly floating = new Floating({
    anchor: () => this.$('.tl-date-picker'),
    panel: () => this.root.querySelector<HTMLElement>('#panel'),
    onDismiss: (reason) => this.close(reason === 'escape'),
  });

  protected template() {
    return '<div class="tl-field" part="base"></div>';
  }

  protected override setup() {
    this.initial = this.value;
  }

  protected override reset() {
    this.draft = undefined;
    this.value = this.initial;
  }

  disconnectedCallback() {
    this.open = false;
    this.floating.stop();
  }

  private show() {
    if (this.isDisabled) return;
    this.settle();
    this.open = true;
    this.redraw();
    this.$('tl-calendar').focus({ preventScroll: true });
  }

  private close(refocus: boolean) {
    this.open = false;
    this.redraw();
    if (refocus) this.$('#toggle').focus();
  }

  private commit(value: string) {
    this.draft = undefined;
    if (value === this.value) return this.redraw();
    this.value = value;
    this.emit('tl-change', { value });
  }

  private settle() {
    if (this.draft === undefined) return;
    const { min, max } = this;
    const next = this.draft.trim() === '' ? '' : parseDate(this.draft);
    const allowed = (date: string) =>
      !((min && date < min) || (max && date > max) || this.blockedDates.includes(date) || this.isBlocked?.(date));
    // 読み取れない文字や選べない日は、直前の値に戻す
    this.commit(next === '' || (next && allowed(next)) ? next : this.value);
  }

  protected update() {
    const { value, open, error, required, size, era } = this;
    const disabled = this.isDisabled;
    patch(this.$('.tl-field'), field(this,
      h('span', {
        class: 'tl-date-picker', part: 'control', 'data-variant': this.variant, 'data-size': size,
        'data-invalid': error !== '', 'data-disabled': disabled,
      },
      h('input', {
        ...fieldAria(this, this),
        id: 'input', type: 'text', autocomplete: this.getAttribute('autocomplete') || 'off', class: 'tl-date-picker__input',
        placeholder: this.placeholder, value: this.draft ?? value.replaceAll('-', '/'), required, disabled,
        oninput: (event: Event) => {
          this.draft = (event.target as HTMLInputElement).value;
        },
        onblur: () => this.settle(),
        onkeydown: (event: KeyboardEvent) => {
          if (event.isComposing) return;
          if (event.key === 'Enter') {
            this.settle();
            this.form?.requestSubmit();
          } else if (event.key === 'ArrowDown' && event.altKey) {
            event.preventDefault();
            this.show();
          }
        },
      }),
      era && parseIso(value) && h('span', { class: 'tl-date-picker__era' }, formatDate(value, { era: 'long', year: 'numeric' }, true, this.locale)),
      h('button', {
        id: 'toggle', type: 'button', class: 'tl-date-picker__toggle', 'aria-label': this.t('カレンダーを開く'),
        'aria-haspopup': 'dialog', 'aria-expanded': open, disabled,
        onclick: () => (this.open ? this.close(false) : this.show()),
      }, icon('calendar'))),
      open && h('div', { id: 'panel', role: 'dialog', popover: 'manual', 'aria-label': this.t('日付を選ぶ'), class: 'tl-date-picker__panel', part: 'panel' },
        h('tl-calendar', {
          value, min: this.min || undefined, max: this.max || undefined, 'week-start': this.weekStart, era, size: size === 'lg' ? 'lg' : 'sm',
          '.blockedDates': this.blockedDates, '.isBlocked': this.isBlocked,
          'ontl-change': (event: CustomEvent) => {
            event.stopPropagation();
            this.close(true);
            this.commit(event.detail.value);
          },
        })),
    ));
    this.floating.sync();
    this.syncValue(value || null, required && !value, this.$('#input'));
  }
}

TlDatePicker.define('tl-date-picker');

declare global {
  interface HTMLElementTagNameMap {
    'tl-date-picker': TlDatePicker;
  }
}
