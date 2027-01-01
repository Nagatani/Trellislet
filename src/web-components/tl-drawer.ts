import { DialogElement, dialogStyles } from './lib/dialog';
import { icons, setAttribute } from './tl-base';

// #region styles: Drawer, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-drawer {
  --_from: translateX(100%);

  position: fixed;
  inset: 0;
  z-index: var(--tl-z-overlay);
  overflow: hidden;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-drawer[data-side='left'] {
  --_from: translateX(-100%);
}

.tl-drawer[data-side='bottom'] {
  --_from: translateY(100%);
}

.tl-drawer[data-state='closing'] {
  pointer-events: none;
}

.tl-drawer__overlay {
  position: absolute;
  inset: 0;
  background: var(--tl-overlay);
  animation: tl-drawer-fade var(--tl-enter-duration) backwards;
}

.tl-drawer__panel {
  position: absolute;
  inset: 0 0 0 auto;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(24rem, calc(100vw - 2.5rem));
  border: 0 solid var(--tl-border);
  border-inline-start-width: var(--tl-border-width);
  outline: 0;
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-lg);
  animation: tl-drawer-in var(--tl-enter-duration) var(--tl-slide-ease) backwards;
}

.tl-drawer[data-size='sm'] .tl-drawer__panel {
  width: min(18rem, calc(100vw - 2.5rem));
}

.tl-drawer[data-size='lg'] .tl-drawer__panel {
  width: min(36rem, calc(100vw - 2.5rem));
}

.tl-drawer[data-side='left'] .tl-drawer__panel {
  inset: 0 auto 0 0;
  border-inline-width: 0 var(--tl-border-width);
}

.tl-drawer[data-side='bottom'] .tl-drawer__panel {
  inset: auto 0 0;
  width: 100%;
  max-height: 60vh;
  border-inline-width: 0;
  border-top-width: var(--tl-border-width);
  border-radius: var(--tl-radius-lg) var(--tl-radius-lg) 0 0;
}

.tl-drawer[data-side='bottom'][data-size='sm'] .tl-drawer__panel {
  max-height: 40vh;
}

.tl-drawer[data-side='bottom'][data-size='lg'] .tl-drawer__panel {
  max-height: 85vh;
}

.tl-drawer[data-state='closing'] .tl-drawer__overlay {
  animation: tl-drawer-fade-out var(--tl-exit-duration) forwards;
}

.tl-drawer[data-state='closing'] .tl-drawer__panel {
  animation: tl-drawer-out var(--tl-exit-duration) var(--tl-slide-ease) forwards;
}

.tl-drawer__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--tl-space-3);
  padding: var(--tl-space-4) var(--tl-space-4) var(--tl-space-3) var(--tl-space-5);
  border-bottom: var(--tl-border-width) solid var(--tl-border);
}

.tl-drawer__title {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  margin: 0;
  color: inherit;
  font-size: calc(1.125rem * var(--tl-text-scale));
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-snug);
  /* 1 行目の中心を、隣の × とそろえる */
  padding-block: calc((var(--tl-control-sm) - 1lh) / 2);
}

.tl-drawer__description {
  margin: 0;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
}

.tl-drawer__body {
  flex: 1;
  min-height: 0;
  padding: var(--tl-space-4) var(--tl-space-5);
  overflow-y: auto;
}

.tl-drawer__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--tl-space-2);
  padding: var(--tl-space-4) var(--tl-space-5);
  border-top: var(--tl-border-width) solid var(--tl-border);
}

@keyframes tl-drawer-fade {
  from {
    opacity: 0;
  }
}

@keyframes tl-drawer-fade-out {
  to {
    opacity: 0;
  }
}

@keyframes tl-drawer-in {
  from {
    transform: var(--_from);
  }
}

@keyframes tl-drawer-out {
  to {
    transform: var(--_from);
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
 * <tl-drawer id="filter" heading="絞り込み">
 *   条件を選んでください。
 *   <tl-button slot="footer" data-tl-close>適用</tl-button>
 * </tl-drawer>
 * <script>document.querySelector('#filter').show()</script>
 * ```
 *
 * - 中の要素に `data-tl-close` を付けると、クリックで閉じる
 * - イベント：`tl-open`、`tl-close`（`detail.reason`）。`tl-close` は `preventDefault()` で取り消せる
 */
export class TlDrawer extends DialogElement {
  static override props = {
    open: false, heading: '', description: '', side: 'right', size: 'md', closeLabel: '閉じる', noOverlayClose: false,
  };
  static override styles = `${styles}
:host { display: contents; }
${dialogStyles}`;

  declare heading: string;
  declare description: string;
  declare side: 'left' | 'right' | 'bottom';
  declare size: 'sm' | 'md' | 'lg';
  declare closeLabel: string;
  declare noOverlayClose: boolean;

  protected template() {
    return `
      <dialog aria-labelledby="title">
        <div class="tl-drawer" data-state="open">
          <div class="tl-drawer__overlay" part="overlay"></div>
          <div class="tl-drawer__panel" part="panel">
            <header class="tl-drawer__header">
              <div>
                <h2 class="tl-drawer__title" id="title"></h2>
                <p class="tl-drawer__description" id="description"></p>
              </div>
              <button id="close" class="tl-button" type="button" data-variant="ghost" data-size="sm" data-icon-only>
                <span class="tl-button__content">${icons.close}</span>
              </button>
            </header>
            <div class="tl-drawer__body"><slot></slot></div>
            <footer class="tl-drawer__footer"><slot name="footer"></slot></footer>
          </div>
        </div>
      </dialog>`;
  }

  protected override setup() {
    super.setup();
    this.hideWhenEmpty(this.$('.tl-drawer__footer'));
    this.$('.tl-drawer__overlay').addEventListener('click', () => {
      if (!this.noOverlayClose) this.requestClose('overlay');
    });
    this.$('#close').addEventListener('click', () => this.requestClose('button'));
  }

  protected update() {
    const base = this.$('.tl-drawer');
    base.dataset.side = this.side;
    base.dataset.size = this.size;
    setAttribute(this.$('dialog'), 'aria-describedby', this.description && 'description');
    this.$('#title').textContent = this.heading;
    this.$('#description').textContent = this.description;
    this.$('#description').hidden = !this.description;
    this.$('#close').setAttribute('aria-label', this.closeLabel);
    this.syncDialog();
  }
}

TlDrawer.define('tl-drawer');

declare global {
  interface HTMLElementTagNameMap {
    'tl-drawer': TlDrawer;
  }
}
