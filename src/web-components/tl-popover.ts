import { Floating } from './lib/floating';
import type { Side } from './lib/position';
import { button, h, patch } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: Popover, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-popover {
  display: inline-flex;
}

.tl-popover__panel {
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  width: max-content;
  max-width: min(22rem, calc(100vw - 1rem));
  max-height: calc(100vh - 1rem);
  margin: 0;
  padding: var(--tl-space-4);
  overflow: auto;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-md);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
  animation: tl-popover-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
  transform-origin: top;
}

.tl-popover__panel[data-side='top'] {
  --_toward: 1;
  transform-origin: bottom;
}

.tl-popover__panel:focus {
  outline: none;
}

.tl-popover__title {
  margin: 0 0 var(--tl-space-2);
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-weight: var(--tl-weight-bold);
}

@keyframes tl-popover-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * 0.35 * var(--_toward, -1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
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
 * <tl-popover label="絞り込み" heading="表示する条件">
 *   <tl-checkbox checked>未処理のみ</tl-checkbox>
 *   <tl-button size="sm" data-tl-close>適用</tl-button>
 * </tl-popover>
 * ```
 *
 * - スロット：既定（中身）、`icon`（ボタンのアイコン）
 * - 中の要素に `data-tl-close` を付けると、クリックで閉じる
 * - イベント：`tl-open`、`tl-close`（`detail.reason`）
 */
export class TlPopover extends TlElement {
  static override props = { open: false, label: '', heading: '', placement: 'bottom', variant: 'outline', size: 'md', disabled: false };
  static override delegatesFocus = true;
  static override styles = `${styles}
:host { display: inline-flex; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare open: boolean;
  declare label: string;
  declare heading: string;
  declare placement: Side;
  declare variant: string;
  declare size: string;
  declare disabled: boolean;
  private shown = false;
  private readonly floating = new Floating({
    anchor: () => this.$('#trigger'),
    panel: () => this.root.querySelector<HTMLElement>('#panel'),
    onDismiss: (reason) => this.requestClose(reason, reason === 'escape'),
    side: () => this.placement,
    gap: 8,
  });

  protected template() {
    return '<span class="tl-popover" part="base"></span>';
  }

  protected override setup() {
    this.addEventListener('click', (event) => {
      if ((event.target as Element).closest('[data-tl-close]')?.closest('tl-popover') === this) this.requestClose('button', true);
    });
  }

  disconnectedCallback() {
    this.floating.stop();
    this.open = false;
  }

  show() {
    this.open = true;
  }

  close() {
    this.open = false;
  }

  private requestClose(reason: string, refocus: boolean) {
    if (!this.emit('tl-close', { reason })) return;
    this.open = false;
    if (refocus) this.$('#trigger').focus();
  }

  /** 中の最初に操作できるもの、なければ面そのものへフォーカスを移す。 */
  private focusInside() {
    for (const el of this.querySelectorAll<HTMLElement>('*')) {
      if (el.slot === 'icon') continue;
      el.focus({ preventScroll: true });
      if (this.contains(document.activeElement) && document.activeElement !== this) return;
      if (el.matches(':focus')) return;
    }
    this.$('#panel').focus({ preventScroll: true });
  }

  protected update() {
    const { open, heading } = this;
    const opening = open && !this.shown;
    this.shown = open;
    patch(this.$('.tl-popover'), [
      button({
        id: 'trigger', 'data-variant': this.variant, 'data-size': this.size, disabled: this.disabled,
        'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? 'panel' : undefined,
        onclick: () => (this.open ? this.requestClose('button', false) : this.show()),
      }, h('slot', { name: 'icon' }), this.label),
      open && h('div', {
        id: 'panel', role: 'dialog', popover: 'manual', tabindex: -1, class: 'tl-popover__panel', part: 'panel',
        'aria-label': this.getAttribute('aria-label') ?? (heading ? undefined : this.label),
        'aria-labelledby': heading ? 'title' : undefined,
      }, heading && h('p', { class: 'tl-popover__title', id: 'title' }, heading), h('slot')),
    ]);
    this.floating.sync();
    if (!opening) return;
    this.emit('tl-open');
    this.focusInside();
  }
}

TlPopover.define('tl-popover');

declare global {
  interface HTMLElementTagNameMap {
    'tl-popover': TlPopover;
  }
}
