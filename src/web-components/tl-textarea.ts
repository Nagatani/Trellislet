import { setAttribute, TlFormElement } from './tl-base';

// #region styles: Field, Textarea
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

.tl-textarea__wrap {
  display: flex;
  width: 100%;
}

.tl-textarea {
  --_pad: var(--tl-control-pad-md);

  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 0.5rem var(--_pad);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
  resize: vertical;
}

.tl-textarea[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  padding-block: 0.375rem;
  font-size: var(--tl-text-sm);
}

.tl-textarea[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  padding-block: 0.625rem;
  font-size: var(--tl-text-lg);
}

.tl-textarea[data-auto-resize] {
  max-height: calc(var(--_max-rows) * 1.6em + 1.25rem);
  resize: none;
}

.tl-textarea[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-textarea::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-textarea[aria-invalid='true'] {
  border-color: var(--tl-danger);
}

.tl-textarea:focus {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-textarea:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}
`;
// #endregion

/**
 * `<tl-textarea label="自己紹介" name="bio" maxlength="200" show-count></tl-textarea>`
 *
 * - `value` 属性は初期値、`value` プロパティは現在の値（ネイティブの textarea と同じ）
 * - 内容に合わせて高さが変わる。`fixed` を付けると変わらない
 * - イベント：`tl-input`（入力のたび）、`tl-change`（確定時）。`detail.value` に値が入る
 */
export class TlTextarea extends TlFormElement {
  static override props = {
    value: '', label: '', description: '', error: '', placeholder: '', name: '', maxlength: '', variant: 'outline', size: 'md',
    minRows: 3, maxRows: 10, fixed: false, showCount: false, disabled: false, readonly: false, required: false,
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  declare name: string;
  declare maxlength: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare minRows: number;
  declare maxRows: number;
  declare fixed: boolean;
  declare showCount: boolean;
  declare readonly: boolean;
  declare required: boolean;
  /** 利用者かスクリプトが値を変えたあとは、value 属性の変更で上書きしない。 */
  private dirty = false;

  get value(): string {
    return this.$<HTMLTextAreaElement>('textarea').value;
  }

  set value(next: string | null | undefined) {
    this.dirty = true;
    this.$<HTMLTextAreaElement>('textarea').value = next ?? '';
    if (this.ready) this.update();
  }

  protected template() {
    return `
      <div class="tl-field" part="base">
        <label class="tl-field__label" for="input"><span class="label-text"></span><span class="tl-field__required" aria-hidden="true">*</span></label>
        <div class="tl-textarea__wrap"><textarea class="tl-textarea" id="input" part="input"></textarea></div>
        <p class="tl-field__error" id="error"></p>
        <div class="tl-field__notes"><p class="tl-field__description" id="description"></p><span class="tl-field__aside"></span></div>
      </div>`;
  }

  protected override setup() {
    const input = this.$('textarea');
    input.addEventListener('input', () => {
      this.dirty = true;
      this.update();
      this.emit('tl-input', { value: this.value });
    });
    input.addEventListener('change', () => this.emit('tl-change', { value: this.value }));
  }

  protected override reset() {
    this.dirty = false;
  }

  protected update() {
    const input = this.$<HTMLTextAreaElement>('textarea');
    if (!this.dirty) input.value = this.getAttribute('value') ?? '';
    input.rows = this.minRows;
    input.style.setProperty('--_max-rows', String(this.maxRows));
    input.dataset.variant = this.variant;
    input.dataset.size = this.size;
    setAttribute(input, 'data-auto-resize', !this.fixed);
    input.placeholder = this.placeholder;
    input.disabled = this.isDisabled;
    input.readOnly = this.readonly;
    input.required = this.required;
    setAttribute(input, 'maxlength', this.maxlength);
    this.forwardAria(input);
    setAttribute(input, 'aria-invalid', this.error && 'true');
    setAttribute(
      input,
      'aria-describedby',
      [this.error && 'error', this.description && 'description'].filter(Boolean).join(' '),
    );
    this.$('.tl-field__label').hidden = !this.label;
    this.$('.label-text').textContent = this.label;
    this.$('.tl-field__required').hidden = !this.required;
    for (const name of ['error', 'description'] as const) {
      this.$(`#${name}`).textContent = this[name];
      this.$(`#${name}`).hidden = !this[name];
    }
    const { length } = input.value;
    this.$('.tl-field__aside').textContent = this.maxlength ? `${length} / ${this.maxlength}` : String(length);
    this.$('.tl-field__aside').hidden = !this.showCount;
    this.$('.tl-field__notes').hidden = !this.description && !this.showCount;
    input.style.height = 'auto';
    if (!this.fixed && input.scrollHeight > 0) input.style.height = `${input.scrollHeight + input.offsetHeight - input.clientHeight}px`;
    this.syncForm(input.value, input);
  }
}

TlTextarea.define('tl-textarea');

declare global {
  interface HTMLElementTagNameMap {
    'tl-textarea': TlTextarea;
  }
}
