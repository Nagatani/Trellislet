import { icons, setAttribute, TlFormElement } from './tl-base';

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
 * `<tl-input label="メール" type="email" name="email" clearable></tl-input>`
 *
 * - `value` 属性は初期値、`value` プロパティは現在の値（ネイティブの input と同じ）
 * - イベント：`tl-input`（入力のたび）、`tl-change`（確定時）、`tl-clear`。`detail.value` に値が入る
 * - スロット：`leading`
 */
export class TlInput extends TlFormElement {
  static override props = {
    value: '',
    label: '',
    description: '',
    error: '',
    placeholder: '',
    type: 'text',
    name: '',
    autocomplete: '',
    inputmode: '',
    maxlength: '',
    pattern: '',
    variant: 'outline',
    size: 'md',
    clearLabel: '入力を消去',
    disabled: false,
    readonly: false,
    required: false,
    loading: false,
    clearable: false,
  };
  static override styles = `${styles}
:host { display: block; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  declare type: string;
  declare name: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare clearLabel: string;
  declare readonly: boolean;
  declare required: boolean;
  declare loading: boolean;
  declare clearable: boolean;
  /** 利用者かスクリプトが値を変えたあとは、value 属性の変更で上書きしない。 */
  private dirty = false;

  get value(): string {
    return this.$<HTMLInputElement>('input').value;
  }

  set value(next: string | null | undefined) {
    this.dirty = true;
    this.$<HTMLInputElement>('input').value = next ?? '';
    if (this.ready) this.update();
  }

  protected template() {
    return `
      <div class="tl-field">
        <label class="tl-field__label" for="input"><span class="label-text"></span><span class="tl-field__required" aria-hidden="true">*</span></label>
        <div class="tl-text-input" part="control">
          <span class="tl-text-input__icon leading"><slot name="leading"></slot></span>
          <input class="tl-text-input__input" id="input" part="input">
          <span class="tl-text-input__icon loading">${icons.spinner}</span>
          <button class="tl-text-input__clear" type="button">${icons.close}</button>
        </div>
        <p class="tl-field__error" id="error"></p>
        <div class="tl-field__notes"><p class="tl-field__description" id="description"></p></div>
      </div>`;
  }

  protected override setup() {
    const input = this.$<HTMLInputElement>('input');
    this.hideWhenEmpty(this.$('.leading'));
    input.addEventListener('input', () => {
      this.dirty = true;
      this.syncForm(this.value, input);
      this.emit('tl-input', { value: this.value });
    });
    input.addEventListener('change', () => this.emit('tl-change', { value: this.value }));
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing) this.form?.requestSubmit();
    });
    this.$('.tl-text-input__clear').addEventListener('click', () => {
      this.value = '';
      input.focus();
      this.emit('tl-clear');
      this.emit('tl-input', { value: '' });
      this.emit('tl-change', { value: '' });
    });
  }

  protected override reset() {
    this.dirty = false;
  }

  protected update() {
    const input = this.$<HTMLInputElement>('input');
    if (input.type !== this.type) input.type = this.type;
    if (!this.dirty) input.value = this.getAttribute('value') ?? '';
    input.disabled = this.isDisabled;
    input.readOnly = this.readonly;
    input.required = this.required;
    input.placeholder = this.placeholder || ' ';
    for (const name of ['autocomplete', 'inputmode', 'maxlength', 'pattern']) {
      setAttribute(input, name, this.getAttribute(name));
    }
    this.forwardAria(input);
    setAttribute(input, 'aria-invalid', this.error && 'true');
    setAttribute(input, 'aria-busy', this.loading && 'true');
    setAttribute(
      input,
      'aria-describedby',
      [this.error && 'error', this.description && 'description'].filter(Boolean).join(' '),
    );

    const control = this.$('.tl-text-input');
    control.dataset.variant = this.variant;
    control.dataset.size = this.size;
    setAttribute(control, 'data-invalid', this.error !== '');

    this.$('.tl-field__label').hidden = !this.label;
    this.$('.label-text').textContent = this.label;
    this.$('.tl-field__required').hidden = !this.required;
    this.$('.tl-field__error').hidden = !this.error;
    this.$('.tl-field__error').textContent = this.error;
    this.$('.tl-field__notes').hidden = !this.description;
    this.$('.tl-field__description').textContent = this.description;
    this.$('.loading').hidden = !this.loading;
    const clear = this.$('.tl-text-input__clear');
    clear.hidden = !this.clearable || this.isDisabled || this.readonly;
    clear.setAttribute('aria-label', this.clearLabel);
    this.syncForm(input.value, input);
  }
}

TlInput.define('tl-input');

declare global {
  interface HTMLElementTagNameMap {
    'tl-input': TlInput;
  }
}
