import { field, fieldAria } from './lib/field';
import { h, icon, patch } from './lib/render';
import { decimals, parseNumber } from './lib/values';
import { TlFormElement } from './tl-base';

// #region styles: Field, NumberInput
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

.tl-number-input {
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

.tl-number-input[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  min-height: var(--tl-control-sm);
  font-size: var(--tl-text-sm);
}

.tl-number-input[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  min-height: var(--tl-control-lg);
  font-size: var(--tl-text-lg);
}

.tl-number-input[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-number-input:has(.tl-number-input__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-number-input[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-number-input[data-disabled] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-number-input[data-disabled] > * {
  --tl-disabled-opacity: 1;
}

.tl-number-input__input {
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
  font-variant-numeric: tabular-nums;
  text-align: end;
}

.tl-number-input__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-number-input__step {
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

.tl-number-input__step > svg {
  font-size: 1.15em;
}

.tl-number-input__step:hover:not(:disabled) {
  background: color-mix(in srgb, var(--tl-text) 8%, transparent);
  color: var(--tl-text);
}

.tl-number-input__step:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-number-input__step:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-number-input__affix {
  flex: none;
  padding-inline: var(--_pad);
  color: var(--tl-text-muted);
}

.tl-number-input__input + .tl-number-input__affix {
  padding-inline-start: 0;
}
`;
// #endregion

const limit = (text: string, fallback: number) => (text === '' ? fallback : Number(text));

/**
 * `<tl-number-input label="金額" name="amount" value="12800" unit="円" min="0" step="100"></tl-number-input>`
 *
 * - 全角の数字と桁区切りを受け付け、確定時に範囲へ収める。フォームの値には桁区切りを入れない
 * - 空欄は `value=""`。数として読むには `valueAsNumber`（空欄は `null`）
 * - イベント：`tl-change`（`detail.value` と、変わる前の `detail.previous`。数か `null`）
 */
export class TlNumberInput extends TlFormElement {
  static override props = {
    value: '', min: '', max: '', step: 1, label: '', description: '', error: '', placeholder: '', unit: '', prefix: '', name: '',
    variant: 'outline', size: 'md', noGrouping: false, noStepper: false, disabled: false, readonly: false, required: false,
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare min: string;
  declare max: string;
  declare step: number;
  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  declare unit: string;
  // Element.prefix は読み取り専用の別物なので、型だけを読み替える
  declare readonly prefix: string;
  declare name: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare noGrouping: boolean;
  declare noStepper: boolean;
  declare readonly: boolean;
  declare required: boolean;
  private initial = '';
  /** 入力中の文字。確定すると消え、整形した値を表示する。 */
  private draft?: string | undefined;

  get valueAsNumber(): number | null {
    return this.value === '' ? null : Number(this.value);
  }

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

  private commit(next: number | null) {
    this.draft = undefined;
    const value = next === null ? null : Math.min(limit(this.max, Infinity), Math.max(limit(this.min, -Infinity), next));
    if (value === this.valueAsNumber) return this.redraw();
    const previous = this.valueAsNumber;
    this.value = value === null ? '' : String(value);
    this.redraw();
    this.emit('tl-change', { value, previous });
  }

  private settle() {
    if (this.draft === undefined) return;
    const parsed = parseNumber(this.draft);
    this.commit(parsed === undefined ? this.valueAsNumber : parsed);
  }

  private move(steps: number) {
    const { step, valueAsNumber: value } = this;
    const min = limit(this.min, -Infinity);
    const typed = this.draft === undefined ? value : (parseNumber(this.draft) ?? value);
    const base = typed ?? (Number.isFinite(min) ? min - step * Math.sign(steps) : 0);
    // 0.1 + 0.2 のような誤差を、刻みの桁数で丸める
    this.commit(Number((base + steps * step).toFixed(Math.max(decimals(base), decimals(step)))));
  }

  private onKeyDown(event: KeyboardEvent) {
    if (event.isComposing || this.isDisabled || this.readonly) return;
    const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
    if (steps) {
      event.preventDefault();
      this.move(steps);
    } else if (event.key === 'Enter') {
      this.settle();
      this.form?.requestSubmit();
    }
  }

  protected update() {
    const { valueAsNumber: value, error, required, readonly } = this;
    const disabled = this.isDisabled;
    const [min, max] = [limit(this.min, -Infinity), limit(this.max, Infinity)];
    const shown = value === null ? '' : value.toLocaleString(this.locale, { useGrouping: !this.noGrouping, maximumFractionDigits: 20 });
    const stepper = (key: string, label: string, name: 'minus' | 'plus', steps: number, end: boolean) =>
      !this.noStepper && h('button', {
        key, type: 'button', tabindex: -1, class: 'tl-number-input__step', 'aria-label': label,
        disabled: disabled || readonly || end, onclick: () => this.move(steps),
      }, icon(name));
    patch(this.$('.tl-field'), field(this,
      h('span', {
        class: 'tl-number-input', part: 'control', 'data-variant': this.variant, 'data-size': this.size,
        'data-invalid': error !== '', 'data-disabled': disabled,
      },
      stepper('down', this.t('減らす'), 'minus', -1, value !== null && value <= min),
      this.prefix && h('span', { class: 'tl-number-input__affix' }, this.prefix),
      h('input', {
        ...fieldAria(this, this),
        id: 'input', key: 'input', type: 'text', role: 'spinbutton', part: 'input', class: 'tl-number-input__input',
        inputmode: this.step % 1 === 0 && min >= 0 ? 'numeric' : 'decimal', autocomplete: 'off',
        placeholder: this.placeholder, value: this.draft ?? shown, required, disabled, readonly,
        'aria-valuenow': value, 'aria-valuetext': value === null ? this.t('未入力') : undefined,
        'aria-valuemin': Number.isFinite(min) ? min : undefined, 'aria-valuemax': Number.isFinite(max) ? max : undefined,
        oninput: (event: Event) => {
          this.draft = (event.target as HTMLInputElement).value;
        },
        onkeydown: (event: KeyboardEvent) => this.onKeyDown(event),
        onblur: () => this.settle(),
      }),
      this.unit && h('span', { class: 'tl-number-input__affix' }, this.unit),
      stepper('up', this.t('増やす'), 'plus', 1, value !== null && value >= max)),
    ));
    this.syncValue(this.value || null, required && value === null, this.$('#input'));
  }
}

TlNumberInput.define('tl-number-input');

declare global {
  interface HTMLElementTagNameMap {
    'tl-number-input': TlNumberInput;
  }
}
