import { icons, setAttribute, TlElement } from './tl-base';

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
  line-height: 1.6;
}

.tl-modal[data-state='closing'] {
  pointer-events: none;
}

.tl-modal__overlay {
  position: absolute;
  inset: 0;
  background: var(--tl-overlay);
  animation: tl-modal-fade var(--tl-duration) both;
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
  animation: tl-modal-rise var(--tl-duration) var(--tl-ease) both;
}

.tl-modal[data-size='sm'] .tl-modal__panel {
  max-width: 24rem;
}

.tl-modal[data-size='lg'] .tl-modal__panel {
  max-width: 48rem;
}

.tl-modal[data-variant='alert'] .tl-modal__panel {
  border-top: 4px solid var(--tl-danger);
}

.tl-modal[data-state='closing'] .tl-modal__overlay {
  animation: tl-modal-fade-out var(--tl-duration) both;
}

.tl-modal[data-state='closing'] .tl-modal__panel {
  animation: tl-modal-sink var(--tl-duration) both;
}

.tl-modal__header {
  padding: var(--tl-space-5) var(--tl-space-5) 0;
}

.tl-modal__title {
  font-family: var(--tl-font-heading);
  margin: 0;
  padding-inline-end: 2.5rem;
  color: inherit;
  font-size: 1.125rem;
  font-weight: var(--tl-weight-bold);
  line-height: 1.4;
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
  top: var(--tl-space-4);
  right: var(--tl-space-4);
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

@keyframes tl-modal-rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

@keyframes tl-modal-sink {
  to {
    opacity: 0;
    transform: translateY(8px);
  }
}

.tl-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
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
  font-size: 1.125rem;
}

.tl-button[data-icon-only][data-size='sm'] {
  width: var(--tl-control-sm);
  font-size: 1rem;
}

.tl-button[data-icon-only][data-size='lg'] {
  width: var(--tl-control-lg);
  font-size: 1.375rem;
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

.tl-button:disabled {
  opacity: 0.5;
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

let openCount = 0;
let restoreScroll = () => {};

function lockScroll() {
  if (openCount++ > 0) return;
  const { body, documentElement } = document;
  const { overflow, paddingRight } = body.style;
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (scrollbar > 0) body.style.paddingRight = `calc(${getComputedStyle(body).paddingRight || '0px'} + ${scrollbar}px)`;
  restoreScroll = () => Object.assign(body.style, { overflow, paddingRight });
}

function unlockScroll() {
  if (--openCount === 0) restoreScroll();
}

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
export class TlModal extends TlElement {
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
dialog {
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
}
dialog::backdrop { background: transparent; }`;

  declare open: boolean;
  declare heading: string;
  declare description: string;
  declare variant: 'default' | 'alert';
  declare size: 'sm' | 'md' | 'lg';
  declare closeLabel: string;
  declare noOverlayClose: boolean;
  private shown = false;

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

  show() {
    this.open = true;
  }

  close() {
    this.open = false;
  }

  /** 利用者の操作による終了。`tl-close` が取り消されたら開いたままにする。 */
  private requestClose(reason: 'escape' | 'overlay' | 'button') {
    if (this.emit('tl-close', { reason })) this.open = false;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('.tl-modal__footer'));
    this.hideWhenEmpty(this.$('.tl-modal__body'));
    const dialog = this.$<HTMLDialogElement>('dialog');
    dialog.addEventListener('cancel', (event) => {
      if (event.target !== dialog) return;
      event.preventDefault();
      this.requestClose('escape');
    });
    // ブラウザが強制的に閉じた場合にも、属性を実際の状態へ合わせる
    dialog.addEventListener('close', () => {
      if (this.shown) this.open = false;
    });
    this.$('.tl-modal__overlay').addEventListener('click', () => {
      if (!this.noOverlayClose && this.variant !== 'alert') this.requestClose('overlay');
    });
    this.$('.tl-modal__close button').addEventListener('click', () => this.requestClose('button'));
    this.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('[data-tl-close]')?.closest('tl-modal') === this) this.requestClose('button');
    });
  }

  disconnectedCallback() {
    if (!this.shown) return;
    this.shown = false;
    unlockScroll();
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

    if (this.open === this.shown) return;
    this.shown = this.open;
    if (this.open) {
      dialog.showModal();
      lockScroll();
      this.emit('tl-open');
    } else {
      if (dialog.open) dialog.close();
      unlockScroll();
    }
  }
}

TlModal.define('tl-modal');

declare global {
  interface HTMLElementTagNameMap {
    'tl-modal': TlModal;
  }
}
