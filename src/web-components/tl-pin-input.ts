import { h, patch } from './lib/render';
import { TlFormElement } from './tl-base';

// #region styles: PinInput
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-pin-input {
  --_cell: max(2.5rem * var(--tl-text-scale), var(--tl-target));

  display: grid;
  gap: 0.375rem;
  justify-items: start;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-pin-input[data-size='sm'] {
  --_cell: max(2rem * var(--tl-text-scale), var(--tl-target));
}

.tl-pin-input[data-size='lg'] {
  --_cell: max(3.25rem * var(--tl-text-scale), var(--tl-target));
}

.tl-pin-input__label {
  font-weight: var(--tl-weight-medium);
}

.tl-pin-input__cells {
  display: flex;
  gap: var(--tl-space-2);
}

.tl-pin-input__cell {
  box-sizing: border-box;
  width: var(--_cell);
  min-width: 0;
  height: calc(var(--_cell) * 1.15);
  margin: 0;
  padding: 0;
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: inherit;
  font-family: var(--tl-font-mono);
  font-size: calc(var(--_cell) * 0.5);
  text-align: center;
}

.tl-pin-input__cell:focus {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-pin-input__cell[aria-invalid='true'] {
  border-color: var(--tl-danger);
}

.tl-pin-input__cell:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-pin-input__error {
  margin: 0;
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-medium);
}
`;
// #endregion

/**
 * `<tl-pin-input label="確認コード" length="6" name="code"></tl-pin-input>`
 *
 * - 1 桁ずつ枠を分けた数字の入力欄。貼り付けにも対応する
 * - イベント：`tl-change`（`detail.value`）、`tl-complete`（すべての桁が埋まったとき）
 */
export class TlPinInput extends TlFormElement {
  static override props = { value: '', length: 6, label: '', error: '', name: '', masked: false, size: 'md', disabled: false, required: false };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare length: number;
  declare label: string;
  declare error: string;
  declare name: string;
  declare masked: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  private initial = '';

  protected template() {
    return '<div class="tl-pin-input" part="base" role="group" aria-labelledby="label"></div>';
  }

  protected override setup() {
    this.initial = this.value;
  }

  protected override reset() {
    this.value = this.initial;
  }

  private cell(index: number) {
    const input = this.root.querySelectorAll('input')[Math.max(0, Math.min(this.length - 1, index))];
    input?.focus();
    input?.select();
  }

  private set(value: string) {
    if (value === this.value) return this.redraw();
    this.value = value;
    this.emit('tl-change', { value });
  }

  private write(index: number, text: string) {
    const digits = text.normalize('NFKC').replace(/\D/g, '');
    if (!digits) return this.redraw(); // 数字以外は、枠に残さない
    const { value, length } = this;
    const at = Math.min(index, value.length); // 前の桁を空けたままにしない
    const next = (value.slice(0, at) + digits + value.slice(at + digits.length)).slice(0, length);
    this.set(next);
    this.cell(at + digits.length);
    if (next.length === length) this.emit('tl-complete', { value: next });
  }

  private onKeyDown(event: KeyboardEvent, index: number) {
    const { value } = this;
    if (event.key === 'ArrowLeft') this.cell(index - 1);
    else if (event.key === 'ArrowRight') this.cell(index + 1);
    else if (event.key === 'Backspace') {
      const at = value[index] ? index : index - 1;
      if (at >= 0) this.set(value.slice(0, at) + value.slice(at + 1));
      this.cell(at);
    } else return;
    event.preventDefault();
  }

  protected update() {
    const { value, length, error, required } = this;
    const base = this.$('.tl-pin-input');
    base.dataset.size = this.size;
    if (error) base.setAttribute('aria-describedby', 'error');
    else base.removeAttribute('aria-describedby');
    patch(base, [
      h('span', { class: 'tl-pin-input__label', id: 'label' }, this.label),
      h('div', { class: 'tl-pin-input__cells' }, Array.from({ length }, (_, index) =>
        h('input', {
          type: this.masked ? 'password' : 'text', inputmode: 'numeric', class: 'tl-pin-input__cell',
          autocomplete: index === 0 ? 'one-time-code' : 'off',
          'aria-label': this.t('{index} 桁目', { index: index + 1 }), 'aria-invalid': error ? 'true' : undefined,
          value: value[index] ?? '', disabled: this.isDisabled,
          onfocus: (event: Event) => (event.target as HTMLInputElement).select(),
          oninput: (event: Event) => {
            const text = (event.target as HTMLInputElement).value;
            const now = this.value[index];
            // 埋まっている枠に続けて打つと 2 文字になるので、新しい方だけを使う
            this.write(index, text.length === 2 && now ? text.replace(now, '') || text[0]! : text);
          },
          onpaste: (event: ClipboardEvent) => {
            event.preventDefault();
            this.write(index, event.clipboardData?.getData('text') ?? '');
          },
          onkeydown: (event: KeyboardEvent) => this.onKeyDown(event, index),
        }))),
      error && h('p', { class: 'tl-pin-input__error', id: 'error' }, error),
    ]);
    this.syncValue(value || null, required && value.length < length, this.root.querySelector('input') ?? base);
  }
}

TlPinInput.define('tl-pin-input');

declare global {
  interface HTMLElementTagNameMap {
    'tl-pin-input': TlPinInput;
  }
}
