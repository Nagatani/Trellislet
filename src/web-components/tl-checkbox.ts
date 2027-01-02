import { icons, setAttribute, TlFormElement } from './tl-base';

// #region styles: Checkbox
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-checkbox {
  /* タッチでは行を高くする。通常は 0 */
  --_grow: calc((var(--tl-target) - 1.5rem) * 0.6);
  --_box: calc(1.125rem * var(--tl-text-scale));

  position: relative;
  display: inline-grid;
  grid-template-columns: auto 1fr;
  box-sizing: border-box;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-checkbox[data-size='sm'] {
  --_box: calc(1rem * var(--tl-text-scale));

  font-size: var(--tl-text-sm);
}

.tl-checkbox[data-size='lg'] {
  --_box: calc(1.375rem * var(--tl-text-scale));

  font-size: var(--tl-text-lg);
}

.tl-checkbox[data-variant='card'] {
  --_grow: calc((var(--tl-target) - 1.5rem) * 0.1);

  padding: var(--tl-space-3) var(--tl-space-4);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
}

.tl-checkbox[data-variant='card']:has(.tl-checkbox__input:checked) {
  border-color: var(--tl-accent);
  background: var(--tl-accent-soft);
}

.tl-checkbox:has(.tl-checkbox__input:disabled) {
  opacity: var(--tl-disabled-opacity);
}

.tl-checkbox__box {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--_box);
  height: 1.5em;
  margin-block: var(--_grow);
}

.tl-checkbox__input {
  box-sizing: border-box;
  width: var(--_box);
  height: var(--_box);
  margin: 0;
  border: var(--tl-border-width) solid var(--tl-border-strong);
  /* 丸くしすぎると RadioGroup と見分けがつかない */
  border-radius: min(var(--tl-radius-sm), 0.3125rem);
  background: var(--tl-surface);
  appearance: none;
  cursor: pointer;
  transition: background-color var(--tl-duration-fast);
}

/* 文字を付けないとき（表の行など）も、指で押せる大きさにする */
.tl-checkbox__input::after {
  content: '';
  position: absolute;
  inset: calc((100% - max(1.5rem, var(--tl-target))) / 2);
}

.tl-checkbox__input:checked,
.tl-checkbox__input:indeterminate {
  border-color: var(--tl-border-filled);
  background: var(--tl-accent);
}

.tl-checkbox__input[aria-invalid='true'] {
  border-color: var(--tl-danger);
}

.tl-checkbox__input:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-checkbox__input:disabled {
  cursor: not-allowed;
}

.tl-checkbox__check,
.tl-checkbox__dash {
  position: absolute;
  color: var(--tl-on-accent);
  font-size: calc(var(--_box) * 0.78);
  opacity: 0;
  pointer-events: none;
}

.tl-checkbox__input:checked:not(:indeterminate) ~ .tl-checkbox__check,
.tl-checkbox__input:indeterminate ~ .tl-checkbox__dash {
  opacity: 1;
}

.tl-checkbox__label {
  /* 間隔はラベル側の余白で取り、押しても反応しない隙間を作らない */
  padding-block: var(--_grow);
  padding-inline-start: 0.625rem;
  cursor: pointer;
}

/* 記号の列も含めて、行のどこを押しても反応させる */
.tl-checkbox__label::after {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: calc(1.5em + var(--_grow) * 2);
}

/* 枠付きでは、ラベルの押せる領域を枠全体に広げる */
.tl-checkbox[data-variant='card'] .tl-checkbox__label::after {
  inset: 0;
  height: auto;
}

.tl-checkbox:has(.tl-checkbox__input:disabled) .tl-checkbox__label {
  /* 間隔はラベル側の余白で取り、押しても反応しない隙間を作らない */
  padding-inline-start: 0.625rem;
  cursor: not-allowed;
}

.tl-checkbox__description,
.tl-checkbox__error {
  grid-column: 2;
  padding-inline-start: 0.625rem;
  font-size: var(--tl-text-sm);
}

.tl-checkbox__description {
  color: var(--tl-text-muted);
}

.tl-checkbox__error {
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-medium);
}
`;
// #endregion

/**
 * `<tl-checkbox name="agree" checked>同意する</tl-checkbox>`
 *
 * イベント：`tl-change`（`detail.checked`）
 */
export class TlCheckbox extends TlFormElement {
  static override props = {
    checked: false,
    indeterminate: false,
    name: '',
    value: 'on',
    description: '',
    error: '',
    variant: 'plain',
    size: 'md',
    disabled: false,
    required: false,
  };
  static override styles = `${styles}
/* inline-block だと、置いた場所の行の高さが加わる */
:host { display: inline-flex; }
/* 文字を渡さないとき（表の行など）は、文字との間隔も取らない */
:host(:empty) .tl-checkbox__label { display: none; }`;

  declare checked: boolean;
  declare indeterminate: boolean;
  declare name: string;
  declare value: string;
  declare description: string;
  declare error: string;
  declare variant: 'plain' | 'card';
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  private initial = false;

  protected template() {
    return `
      <div class="tl-checkbox" part="base">
        <span class="tl-checkbox__box">
          <input class="tl-checkbox__input" id="input" type="checkbox" part="input">
          ${icons.check('class="tl-checkbox__check" stroke-width="3"')}
          ${icons.minus('class="tl-checkbox__dash" stroke-width="3"')}
        </span>
        <label class="tl-checkbox__label" for="input"><slot></slot></label>
        <span class="tl-checkbox__description" id="description"></span>
        <span class="tl-checkbox__error" id="error"></span>
      </div>`;
  }

  protected override setup() {
    this.initial = this.checked;
    const input = this.$<HTMLInputElement>('input');
    input.addEventListener('change', () => {
      // 属性を変えるたびに input も描き直されるので、先に読む
      const { checked } = input;
      this.indeterminate = false;
      this.checked = checked;
      this.emit('tl-change', { checked: this.checked });
    });
  }

  protected override reset() {
    this.checked = this.initial;
  }

  protected update() {
    const base = this.$('.tl-checkbox');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    const input = this.$<HTMLInputElement>('input');
    input.checked = this.checked;
    input.indeterminate = this.indeterminate;
    input.disabled = this.isDisabled;
    input.required = this.required;
    this.forwardAria(input);
    setAttribute(input, 'aria-invalid', this.error && 'true');
    setAttribute(
      input,
      'aria-describedby',
      [this.error && 'error', this.description && 'description'].filter(Boolean).join(' '),
    );
    for (const name of ['description', 'error'] as const) {
      const note = this.$(`#${name}`);
      note.hidden = !this[name];
      note.textContent = this[name];
    }
    this.syncForm(this.checked ? this.value : null, input);
  }

  override click() {
    this.$('input').click();
  }
}

TlCheckbox.define('tl-checkbox');

declare global {
  interface HTMLElementTagNameMap {
    'tl-checkbox': TlCheckbox;
  }
}
