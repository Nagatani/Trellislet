import { DialogElement, dialogStyles } from './lib/dialog';
import { icons, setAttribute } from './tl-base';

// #region styles: Modal, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-modal {
  position: fixed;
  inset: 0;
  z-index: var(--tl-z-overlay);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: var(--tl-space-4);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-modal[data-state='closing'] {
  pointer-events: none;
}

.tl-modal__overlay {
  position: absolute;
  inset: 0;
  background: var(--tl-overlay);
  animation: tl-modal-fade var(--tl-enter-duration) backwards;
}

.tl-modal__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  max-width: 32rem;
  max-height: 100%;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-lg);
  outline: 0;
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-lg);
  animation: tl-modal-in var(--tl-enter-duration) var(--tl-enter-ease) backwards;
}

.tl-modal[data-size='sm'] .tl-modal__panel {
  max-width: 24rem;
}

.tl-modal[data-size='lg'] .tl-modal__panel {
  max-width: 48rem;
}

.tl-modal[data-variant='alert'] .tl-modal__panel {
  border-top: calc(var(--tl-border-width) * 2 + 2px) solid var(--tl-danger);
}

.tl-modal[data-state='closing'] .tl-modal__overlay {
  animation: tl-modal-fade-out var(--tl-exit-duration) forwards;
}

.tl-modal[data-state='closing'] .tl-modal__panel {
  animation: tl-modal-out var(--tl-exit-duration) var(--tl-exit-ease) forwards;
}

.tl-modal__header {
  padding: var(--tl-space-5) var(--tl-space-5) 0;
}

.tl-modal__title {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  margin: 0;
  padding-inline-end: calc(var(--tl-control-sm) + var(--tl-space-2));
  color: inherit;
  font-size: calc(1.125rem * var(--tl-text-scale));
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-snug);
}

.tl-modal__description {
  margin: var(--tl-space-1) 0 0;
  color: var(--tl-text-muted);
}

.tl-modal__body {
  flex: 1;
  min-height: 0;
  padding: var(--tl-space-4) var(--tl-space-5);
  overflow-y: auto;
}

.tl-modal__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--tl-space-2);
  padding: var(--tl-space-4) var(--tl-space-5) var(--tl-space-5);
}

.tl-modal__close {
  position: absolute;
  /* 見出しの 1 行目と中心をそろえる */
  top: calc(var(--tl-space-5) + (1.125rem * var(--tl-text-scale) * var(--tl-leading-snug) - var(--tl-control-sm)) / 2);
  inset-inline-end: var(--tl-space-4);
}

@keyframes tl-modal-fade {
  from {
    opacity: 0;
  }
}

@keyframes tl-modal-fade-out {
  to {
    opacity: 0;
  }
}

@keyframes tl-modal-in {
  from {
    opacity: 0;
    translate: 0 var(--tl-enter-distance);
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}

@keyframes tl-modal-out {
  to {
    opacity: 0;
    translate: 0 var(--tl-exit-distance);
    scale: var(--tl-exit-scale);
    filter: var(--tl-exit-filter);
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
 * ```html
 * <tl-modal id="confirm" heading="削除しますか？">
 *   元に戻せません。
 *   <tl-button slot="footer" variant="outline" data-tl-close>キャンセル</tl-button>
 * </tl-modal>
 * <script>document.querySelector('#confirm').show()</script>
 * ```
 *
 * - ネイティブの `<dialog>` を使うので、背面の無効化、Esc、フォーカス復帰はブラウザが受け持つ
 * - 中の要素に `data-tl-close` を付けると、クリックで閉じる
 * - イベント：`tl-open`、`tl-close`（`detail.reason`）。`tl-close` は `preventDefault()` で取り消せる
 */
export class TlModal extends DialogElement {
  static override props = {
    open: false,
    heading: '',
    description: '',
    variant: 'default',
    size: 'md',
    closeLabel: '閉じる',
    noOverlayClose: false,
  };
  static override styles = `${styles}
:host { display: contents; }
${dialogStyles}`;

  declare heading: string;
  declare description: string;
  declare variant: 'default' | 'alert';
  declare size: 'sm' | 'md' | 'lg';
  declare closeLabel: string;
  declare noOverlayClose: boolean;

  protected template() {
    return `
      <dialog aria-labelledby="title">
        <div class="tl-modal" data-state="open">
          <div class="tl-modal__overlay" part="overlay"></div>
          <div class="tl-modal__panel" part="panel">
            <header class="tl-modal__header">
              <h2 class="tl-modal__title" id="title"></h2>
              <p class="tl-modal__description" id="description"></p>
            </header>
            <div class="tl-modal__body"><slot></slot></div>
            <footer class="tl-modal__footer"><slot name="footer"></slot></footer>
            <span class="tl-modal__close">
              <button class="tl-button" type="button" data-variant="ghost" data-size="sm" data-icon-only>
                <span class="tl-button__content">${icons.close}</span>
              </button>
            </span>
          </div>
        </div>
      </dialog>`;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('.tl-modal__footer'));
    this.hideWhenEmpty(this.$('.tl-modal__body'));
    super.setup();
    this.$('.tl-modal__overlay').addEventListener('click', () => {
      if (!this.noOverlayClose && this.variant !== 'alert') this.requestClose('overlay');
    });
    this.$('.tl-modal__close button').addEventListener('click', () => this.requestClose('button'));
  }

  protected update() {
    const base = this.$('.tl-modal');
    base.dataset.size = this.size;
    base.dataset.variant = this.variant;
    const dialog = this.$<HTMLDialogElement>('dialog');
    setAttribute(dialog, 'role', this.variant === 'alert' && 'alertdialog');
    setAttribute(dialog, 'aria-describedby', this.description && 'description');
    this.$('#title').textContent = this.heading;
    this.$('#description').textContent = this.description;
    this.$('#description').hidden = !this.description;
    this.$('.tl-modal__close button').setAttribute('aria-label', this.closeLabel);
    this.syncDialog();
  }
}

TlModal.define('tl-modal');

declare global {
  interface HTMLElementTagNameMap {
    'tl-modal': TlModal;
  }
}
