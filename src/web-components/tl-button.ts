import { icons, setAttribute, TlFormElement } from './tl-base';

// #region styles: Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: var(--tl-target);
  min-height: var(--tl-control-md);
  margin: 0;
  padding: 0 0.875rem;
  border: var(--tl-border-width) solid transparent;
  border-radius: var(--tl-radius-md);
  background: transparent;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  font-weight: var(--tl-weight-medium);
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--tl-duration-fast),
    border-color var(--tl-duration-fast),
    box-shadow var(--tl-duration-fast),
    transform var(--tl-duration-fast);
}

.tl-button:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-button[data-size='sm'] {
  min-height: var(--tl-control-sm);
  padding: 0 0.625rem;
  font-size: var(--tl-text-sm);
}

.tl-button[data-size='lg'] {
  min-height: var(--tl-control-lg);
  padding: 0 1.25rem;
  font-size: var(--tl-text-lg);
}

.tl-button[data-full-width] {
  width: 100%;
}

.tl-button[data-icon-only] {
  flex: none;
  width: var(--tl-control-md);
  padding: 0;
  font-size: calc(1.125rem * var(--tl-text-scale));
}

.tl-button[data-icon-only][data-size='sm'] {
  width: var(--tl-control-sm);
  font-size: var(--tl-text-lg);
}

.tl-button[data-icon-only][data-size='lg'] {
  width: var(--tl-control-lg);
  font-size: calc(1.375rem * var(--tl-text-scale));
}

.tl-button[data-variant='primary'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-accent);
  color: var(--tl-on-accent);
  box-shadow: var(--tl-shadow-control);
}

.tl-button[data-variant='secondary'] {
  background: var(--tl-surface-sunken);
}

.tl-button[data-variant='outline'] {
  border-color: var(--tl-border-strong);
  background: var(--tl-surface);
  box-shadow: var(--tl-shadow-control);
}

.tl-button[data-variant='danger'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-danger);
  color: var(--tl-on-danger);
  box-shadow: var(--tl-shadow-control);
}

@media (hover: hover) {
  .tl-button[data-variant='primary']:hover {
    background: var(--tl-accent-hover);
  }

  .tl-button[data-variant='danger']:hover {
    background: var(--tl-danger-hover);
  }

  .tl-button[data-variant='secondary']:hover,
  .tl-button[data-variant='outline']:hover,
  .tl-button[data-variant='ghost']:hover {
    background: var(--tl-accent-soft);
  }
}

.tl-button:active:not(:disabled):not([data-loading]) {
  transform: translate(var(--tl-press), var(--tl-press));
}

.tl-button[data-variant='primary']:active,
.tl-button[data-variant='outline']:active,
.tl-button[data-variant='danger']:active {
  box-shadow: var(--tl-shadow-control-active);
}

/* 切り替えボタンのオン。色だけに頼らないよう、枠も太くする */
.tl-button[data-variant='secondary'][aria-pressed='true'],
.tl-button[data-variant='outline'][aria-pressed='true'],
.tl-button[data-variant='ghost'][aria-pressed='true'] {
  border-color: var(--tl-accent);
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
  box-shadow: inset 0 0 0 1px var(--tl-accent);
}

/* 背景色と影が消える表示でも、オンだと分かるようにする */
@media (forced-colors: active) {
  .tl-button[aria-pressed='true'] {
    outline: 2px solid Highlight;
    outline-offset: -1px;
  }
}

.tl-button:disabled {
  opacity: var(--tl-disabled-opacity);
  box-shadow: none;
  cursor: not-allowed;
}

.tl-button[data-loading] {
  cursor: progress;
}

.tl-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--tl-space-2);
}

.tl-button[data-loading] .tl-button__content {
  opacity: 0;
}

.tl-button__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.15em;
}

.tl-button__spinner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25em;
}
`;
// #endregion

/**
 * `<tl-button variant="primary">保存</tl-button>`
 *
 * - スロット：既定（ラベル）、`leading`、`trailing`
 * - イベント：通常の `click`。`disabled` と `loading` の間は発火しない
 * - `pressed="true"` か `pressed="false"` を付けると、押すたびに切り替わるボタンになる。切り替わると `tl-change`（`detail.pressed`）が起きる。
 *   省略時の variant は `outline`。オンの見た目が付くのは `secondary` `outline` `ghost`
 * - `type="submit"` / `"reset"` で、属するフォームを操作する
 */
export class TlButton extends TlFormElement {
  static override props = {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    iconOnly: false,
    fullWidth: false,
    pressed: '',
  };
  static override styles = `${styles}
:host { display: inline-flex; vertical-align: middle; }
:host([full-width]) { display: flex; }
:host([disabled]) { pointer-events: none; }
::slotted(svg) { flex: none; width: 1.15em; height: 1.15em; }
:host([icon-only]) ::slotted(svg) { width: 1em; height: 1em; }`;

  declare variant: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  declare size: 'sm' | 'md' | 'lg';
  declare type: 'button' | 'submit' | 'reset';
  declare loading: boolean;
  declare iconOnly: boolean;
  declare fullWidth: boolean;

  /** 切り替えボタンの状態。切り替えボタンでなければ `null`。 */
  get pressed(): boolean | null {
    const raw = this.getAttribute('pressed');
    return raw === null ? null : raw !== 'false';
  }

  set pressed(value: boolean | null) {
    if (value === null || value === undefined) this.removeAttribute('pressed');
    else this.setAttribute('pressed', String(value));
  }

  protected template() {
    return `
      <button class="tl-button" part="control" type="button">
        <span class="tl-button__spinner">${icons.spinner}</span>
        <span class="tl-button__content"><slot name="leading"></slot><slot></slot><slot name="trailing"></slot></span>
      </button>`;
  }

  protected override setup() {
    // 内側のボタンを通らないクリック（host への直接の dispatch など）も含め、入口で止める
    this.addEventListener(
      'click',
      (event) => {
        if (!this.loading && !this.isDisabled) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      true,
    );
    this.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      if (this.pressed !== null) {
        this.pressed = !this.pressed;
        this.emit('tl-change', { pressed: this.pressed });
      }
      if (this.type === 'submit') this.form?.requestSubmit();
      if (this.type === 'reset') this.form?.reset();
    });
  }

  protected update() {
    const button = this.$<HTMLButtonElement>('button');
    button.disabled = this.isDisabled;
    button.dataset.variant = this.pressed !== null && !this.hasAttribute('variant') ? 'outline' : this.variant;
    button.dataset.size = this.size;
    setAttribute(button, 'data-icon-only', this.iconOnly);
    setAttribute(button, 'data-full-width', this.fullWidth);
    setAttribute(button, 'data-loading', this.loading);
    setAttribute(button, 'aria-pressed', this.pressed === null ? null : String(this.pressed));
    setAttribute(button, 'aria-busy', this.loading && 'true');
    setAttribute(button, 'aria-disabled', this.loading && 'true');
    this.forwardAria(button);
    this.$('.tl-button__spinner').hidden = !this.loading;
  }

  override click() {
    this.$('button').click();
  }
}

TlButton.define('tl-button');

declare global {
  interface HTMLElementTagNameMap {
    'tl-button': TlButton;
  }
}
