import { field, fieldAria } from './lib/field';
import { h, patch } from './lib/render';
import { fitTime, parseTime, toMinutes } from './lib/time';
import { TlFormElement } from './tl-base';

// #region styles: Field, TextInput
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

.tl-text-input {
  --_pad: var(--tl-control-pad-md);

  display: flex;
  align-items: center;
  gap: var(--tl-space-2);
  box-sizing: border-box;
  width: 100%;
  min-height: var(--tl-control-md);
  padding: 0 var(--_pad);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  transition: border-color var(--tl-duration-fast);
}

.tl-text-input[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  min-height: var(--tl-control-sm);
  font-size: var(--tl-text-sm);
}

.tl-text-input[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  min-height: var(--tl-control-lg);
  font-size: var(--tl-text-lg);
}

.tl-text-input[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-text-input:focus-within:has(.tl-text-input__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-text-input[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-text-input:has(.tl-text-input__input:disabled) {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-text-input__input {
  flex: 1;
  align-self: stretch;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: var(--tl-leading-snug);
  appearance: none;
}

/* 枠の内側の余白も、押せば入力が始まるようにする */
.tl-text-input__input:first-child,
[hidden] + .tl-text-input__input {
  margin-inline-start: calc(-1 * var(--_pad));
  padding-inline-start: var(--_pad);
}

.tl-text-input__input:not(:has(~ :not([hidden]))) {
  margin-inline-end: calc(-1 * var(--_pad));
  padding-inline-end: var(--_pad);
}

.tl-text-input__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-text-input__input:disabled {
  cursor: inherit;
}

.tl-text-input__input::-webkit-search-cancel-button {
  display: none;
}

.tl-text-input__icon {
  display: inline-flex;
  flex: none;
  color: var(--tl-text-muted);
  font-size: 1.15em;
}

.tl-text-input__clear {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--tl-target);
  height: var(--tl-target);
  margin: 0 calc(var(--tl-space-1) * -1) 0 0;
  padding: 0;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-lg);
  cursor: pointer;
}

.tl-text-input__clear:hover {
  background: var(--tl-accent-soft);
  color: var(--tl-text);
}

.tl-text-input__clear:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-text-input__input:placeholder-shown ~ .tl-text-input__clear {
  display: none;
}
`;
// #endregion

/**
 * `<tl-time-input label="始業" name="start" value="09:00" step="15"></tl-time-input>`
 *
 * - 時刻は `HH:MM`。未入力は空文字。「930」「9時半」「午後3時」も読み取る
 * - 打った時刻は、確定時に近い刻み（`step`、分）にそろえ、`min` と `max` の範囲に収める
 * - `over24` を付けると、翌日の時刻を `25:00` のように書ける
 * - イベント：`tl-change`（`detail.value`）
 */
export class TlTimeInput extends TlFormElement {
  static override props = {
    value: '', min: '', max: '', step: 1, over24: false, label: '', description: '', error: '', placeholder: '09:00', name: '',
    variant: 'outline', size: 'md', disabled: false, readonly: false, required: false,
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare min: string;
  declare max: string;
  declare step: number;
  declare over24: boolean;
  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  declare name: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare readonly: boolean;
  declare required: boolean;
  private initial = '';
  /** 入力中の文字。確定すると消え、整形した時刻を表示する。 */
  private draft?: string | undefined;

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

  private commit(value: string) {
    this.draft = undefined;
    if (value === this.value) return this.redraw();
    this.value = value;
    this.redraw();
    this.emit('tl-change', { value });
  }

  private settle() {
    if (this.draft === undefined) return;
    const time = this.draft.trim() === '' ? '' : parseTime(this.draft, this.over24);
    // 読み取れない文字は、直前の値に戻す
    this.commit(time === undefined ? this.value : time && fitTime(toMinutes(time), this));
  }

  private onKeyDown(event: KeyboardEvent) {
    if (event.isComposing || this.isDisabled || this.readonly) return;
    const { step, min, value } = this;
    const minutes = { ArrowUp: step, ArrowDown: -step, PageUp: 60, PageDown: -60 }[event.key];
    if (minutes) {
      event.preventDefault();
      const base = (this.draft !== undefined && parseTime(this.draft, this.over24)) || value;
      this.commit(fitTime(base ? toMinutes(base) + minutes : min ? toMinutes(min) : 9 * 60, this));
    } else if (event.key === 'Enter') {
      this.settle();
      this.form?.requestSubmit();
    }
  }

  protected update() {
    const { value, min, max, error, required, readonly } = this;
    const disabled = this.isDisabled;
    patch(this.$('.tl-field'), field(this,
      h('div', { class: 'tl-text-input', part: 'control', 'data-variant': this.variant, 'data-size': this.size, 'data-invalid': error !== '' },
        h('input', {
          ...fieldAria(this, this),
          id: 'input', type: 'text', role: 'spinbutton', part: 'input', class: 'tl-text-input__input', inputmode: 'numeric', autocomplete: 'off',
          placeholder: this.placeholder || ' ', value: this.draft ?? value, required, disabled, readonly,
          'aria-valuenow': value ? toMinutes(value) : undefined,
          'aria-valuetext': value ? this.t('{hour}時{minute}分', { hour: Number(value.slice(0, 2)), minute: this.locale.startsWith('ja') ? Number(value.slice(3)) : value.slice(3) }) : this.t('未入力'),
          'aria-valuemin': min ? toMinutes(min) : undefined, 'aria-valuemax': max ? toMinutes(max) : undefined,
          oninput: (event: Event) => {
            this.draft = (event.target as HTMLInputElement).value;
          },
          onkeydown: (event: KeyboardEvent) => this.onKeyDown(event),
          onblur: () => this.settle(),
        })),
    ));
    this.syncValue(value || null, required && !value, this.$('#input'));
  }
}

TlTimeInput.define('tl-time-input');

declare global {
  interface HTMLElementTagNameMap {
    'tl-time-input': TlTimeInput;
  }
}
