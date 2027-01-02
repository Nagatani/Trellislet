import { icons, TlElement } from './tl-base';

// #region styles: Banner, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-banner {
  --_bg: var(--tl-inverse);
  --_fg: var(--tl-on-inverse);

  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  width: 100%;
  padding: var(--tl-space-2) var(--tl-space-4);
  background: var(--_bg);
  color: var(--_fg);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-banner[data-size='sm'] {
  padding-block: var(--tl-space-1);
  font-size: var(--tl-text-sm);
}

.tl-banner[data-size='lg'] {
  padding-block: var(--tl-space-4);
  font-size: var(--tl-text-lg);
}

.tl-banner[data-variant='info'] {
  --_bg: var(--tl-info);
  --_fg: var(--tl-on-info);
}

.tl-banner[data-variant='success'] {
  --_bg: var(--tl-success);
  --_fg: var(--tl-on-success);
}

.tl-banner[data-variant='warning'] {
  --_bg: var(--tl-warning);
  --_fg: var(--tl-on-warning);
}

.tl-banner[data-variant='danger'] {
  --_bg: var(--tl-danger);
  --_fg: var(--tl-on-danger);
}

.tl-banner__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.25em;
}

.tl-banner__text {
  min-width: 0;
}

.tl-banner__text a,
.tl-banner__action a {
  color: inherit;
  font-weight: var(--tl-weight-medium);
}

.tl-banner__action {
  flex: none;
}

.tl-banner .tl-banner__close {
  margin-inline-start: auto;
  color: inherit;
}

.tl-banner .tl-banner__close:hover {
  background: color-mix(in srgb, currentcolor 18%, transparent);
}

.tl-banner .tl-banner__close:focus-visible {
  outline-color: currentcolor;
}

/* 強制カラーでは帯の色が消えるので、線で範囲を示す */
@media (forced-colors: active) {
  .tl-banner {
    outline: 1px solid CanvasText;
    outline-offset: -1px;
  }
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
 * `<tl-banner variant="warning" closable>メンテナンス中です</tl-banner>`
 *
 * - スロット：既定（文）、`action`
 * - イベント：`tl-close`。`preventDefault()` すると閉じない
 */
export class TlBanner extends TlElement {
  static override props = {
    variant: 'neutral',
    size: 'md',
    closable: false,
    closeLabel: '閉じる',
  };
  static override styles = `${styles}
:host { display: block; }
::slotted(a) { color: inherit; }`;

  declare variant: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  declare size: 'sm' | 'md' | 'lg';
  declare closable: boolean;
  declare closeLabel: string;

  protected template() {
    return `
      <div class="tl-banner" part="base">
        <span class="tl-banner__icon"></span>
        <div class="tl-banner__text"><slot></slot></div>
        <div class="tl-banner__action"><slot name="action"></slot></div>
        <button class="tl-button tl-banner__close" type="button" data-variant="ghost" data-size="sm" data-icon-only>
          <span class="tl-button__content">${icons.close}</span>
        </button>
      </div>`;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('.tl-banner__action'));
    this.$('button').addEventListener('click', () => {
      if (this.emit('tl-close')) this.hidden = true;
    });
  }

  protected update() {
    const base = this.$('.tl-banner');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.setAttribute('role', this.variant === 'danger' ? 'alert' : 'status');
    const icon = this.$('.tl-banner__icon');
    if (icon.dataset.name !== this.variant) {
      icon.dataset.name = this.variant;
      icon.innerHTML = { neutral: icons.info, info: icons.info, success: icons.success, warning: icons.warning, danger: icons.danger }[this.variant] ?? icons.info;
    }
    this.$('button').hidden = !this.closable;
    this.$('button').setAttribute('aria-label', this.closeLabel);
  }
}

TlBanner.define('tl-banner');

declare global {
  interface HTMLElementTagNameMap {
    'tl-banner': TlBanner;
  }
}
