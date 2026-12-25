import { setAttribute, TlElement } from './tl-base';

// #region styles: Field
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
`;
// #endregion

/**
 * ```html
 * <tl-field label="開始時刻" description="24 時間表記" required>
 *   <input type="time" name="start" />
 * </tl-field>
 * ```
 *
 * ほかの部品にない入力欄に、ラベル・説明・エラーの枠を付ける。読み上げ名と説明は中の要素の
 * `aria-*` として付ける（自分で `aria-label` などを書いた要素には触れない）。
 */
export class TlField extends TlElement {
  static override props = { label: '', description: '', error: '', required: false, aside: '' };
  static override styles = `${styles}
:host { display: block; }`;

  declare label: string;
  declare description: string;
  declare error: string;
  declare required: boolean;
  /** 説明の右側に置く補足（文字数など）。 */
  declare aside: string;
  private readonly own = new WeakMap<Element, Set<string>>();

  protected template() {
    return `
      <div class="tl-field" part="base">
        <span class="tl-field__label"><span id="text"></span><span class="tl-field__required" aria-hidden="true">*</span></span>
        <slot></slot>
        <p class="tl-field__error" id="error" role="status"></p>
        <div class="tl-field__notes"><p class="tl-field__description" id="description"></p><span class="tl-field__aside"></span></div>
      </div>`;
  }

  private get control(): HTMLElement | undefined {
    return [...this.children].flatMap((child) => [child, ...child.querySelectorAll('*')])
      .find((el): el is HTMLElement => el instanceof HTMLElement && el.matches('input, select, textarea, [contenteditable], [role]'));
  }

  protected override setup() {
    this.root.addEventListener('slotchange', () => this.update());
    this.$('.tl-field__label').addEventListener('click', () => {
      this.control?.focus();
      if (this.control?.matches('[type="checkbox"], [type="radio"]')) this.control.click();
    });
  }

  protected update() {
    this.$('.tl-field__label').hidden = !this.label;
    this.$('#text').textContent = this.label;
    this.$('.tl-field__required').hidden = !this.required;
    for (const name of ['error', 'description'] as const) {
      this.$(`#${name}`).textContent = this[name];
      this.$(`#${name}`).hidden = !this[name];
    }
    this.$('.tl-field__aside').textContent = this.aside;
    this.$('.tl-field__aside').hidden = !this.aside;
    this.$('.tl-field__notes').hidden = !this.description && !this.aside;

    // Shadow DOM の外にある要素とは id で結べないので、文字そのものを渡す
    const { control } = this;
    if (!control) return;
    const own = this.own.get(control) ?? new Set();
    this.own.set(control, own);
    const values = {
      'aria-label': this.label,
      'aria-description': [this.error, this.description].filter(Boolean).join(' '),
      'aria-invalid': this.error && 'true',
      'aria-required': this.required && 'true',
    };
    for (const [name, value] of Object.entries(values)) {
      if (control.hasAttribute(name) && !own.has(name)) continue;
      own.add(name);
      setAttribute(control, name, value);
    }
  }
}

TlField.define('tl-field');

declare global {
  interface HTMLElementTagNameMap {
    'tl-field': TlField;
  }
}
