import { icons, TlElement } from './tl-base';

// #region styles: Alert, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-alert {
  --_text: var(--tl-info-text);
  --_soft: var(--tl-info-soft);

  display: flex;
  align-items: flex-start;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  width: 100%;
  padding: var(--tl-space-3) var(--tl-space-4);
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-md);
  background: var(--_soft);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-alert[data-size='sm'] {
  gap: var(--tl-space-2);
  padding: var(--tl-space-2) var(--tl-space-3);
  font-size: var(--tl-text-sm);
}

.tl-alert[data-size='lg'] {
  padding: var(--tl-space-4) var(--tl-space-5);
  font-size: var(--tl-text-lg);
}

.tl-alert[data-variant='success'] {
  --_text: var(--tl-success-text);
  --_soft: var(--tl-success-soft);
}

.tl-alert[data-variant='warning'] {
  --_text: var(--tl-warning-text);
  --_soft: var(--tl-warning-soft);
}

.tl-alert[data-variant='danger'] {
  --_text: var(--tl-danger-text);
  --_soft: var(--tl-danger-soft);
}

.tl-alert[data-appearance='outline'] {
  border-color: var(--_text);
  background: var(--tl-surface);
}

.tl-alert__icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  height: 1.6em;
  color: var(--_text);
}

.tl-alert__icon > svg {
  width: 1.3em;
  height: 1.3em;
}

.tl-alert__content {
  flex: 1;
  min-width: 0;
}

.tl-alert__title,
.tl-alert__body {
  margin: 0;
}

.tl-alert__title {
  color: var(--_text);
  font-weight: var(--tl-weight-bold);
}

.tl-alert__close {
  margin: -0.25rem -0.5rem -0.25rem 0;
}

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
 * `<tl-alert variant="success" heading="保存しました" closable>…</tl-alert>`
 *
 * - スロット：既定（本文）、`icon`（省略時は variant に応じたアイコン）、`action`
 * - イベント：`tl-close`。`preventDefault()` すると閉じない
 */
export class TlAlert extends TlElement {
  static override props = {
    variant: 'info',
    appearance: 'soft',
    size: 'md',
    heading: '',
    closable: false,
    closeLabel: '閉じる',
  };
  static override styles = `${styles}
:host { display: block; }
.tl-alert__icon svg, ::slotted([slot='icon']) { width: 1.3em; height: 1.3em; }`;

  declare variant: 'info' | 'success' | 'warning' | 'danger';
  declare appearance: 'soft' | 'outline';
  declare size: 'sm' | 'md' | 'lg';
  declare heading: string;
  declare closable: boolean;
  declare closeLabel: string;

  protected template() {
    return `
      <div class="tl-alert" part="base">
        <span class="tl-alert__icon"><slot name="icon"></slot></span>
        <div class="tl-alert__content">
          <p class="tl-alert__title"></p>
          <div class="tl-alert__body"><slot></slot></div>
        </div>
        <slot name="action"></slot>
        <span class="tl-alert__close">
          <button class="tl-button" type="button" data-variant="ghost" data-size="sm" data-icon-only>
            <span class="tl-button__content">${icons.close}</span>
          </button>
        </span>
      </div>`;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('.tl-alert__body'));
    this.$('button').addEventListener('click', () => {
      if (this.emit('tl-close')) this.hidden = true;
    });
  }

  protected update() {
    const base = this.$('.tl-alert');
    base.dataset.variant = this.variant;
    base.dataset.appearance = this.appearance;
    base.dataset.size = this.size;
    base.setAttribute('role', this.variant === 'danger' || this.variant === 'warning' ? 'alert' : 'status');
    // スロットの中身は代替表示なので、利用者が icon を渡せばそちらが使われる
    const icon = this.$('.tl-alert__icon slot');
    if (icon.dataset.name !== this.variant) {
      icon.dataset.name = this.variant;
      icon.innerHTML = { info: icons.info, success: icons.success, warning: icons.warning, danger: icons.danger }[this.variant] ?? icons.info;
    }
    this.$('.tl-alert__title').textContent = this.heading;
    this.$('.tl-alert__title').hidden = !this.heading;
    this.$('.tl-alert__close').hidden = !this.closable;
    this.$('button').setAttribute('aria-label', this.closeLabel);
  }
}

TlAlert.define('tl-alert');

declare global {
  interface HTMLElementTagNameMap {
    'tl-alert': TlAlert;
  }
}
