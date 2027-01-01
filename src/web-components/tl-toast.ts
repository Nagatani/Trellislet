import { button, h, icon, iconButton, patch, type Content } from './lib/render';
import { exitTime } from './lib/motion';
import { TlElement } from './tl-base';

// #region styles: Toast, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-toast {
  position: fixed;
  right: var(--tl-space-4);
  bottom: var(--tl-space-4);
  z-index: var(--tl-z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  width: 23rem;
  max-width: calc(100vw - var(--tl-space-6));
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
  pointer-events: none;
}

.tl-toast[data-size='sm'] {
  width: 19rem;
  font-size: var(--tl-text-sm);
}

.tl-toast[data-size='lg'] {
  width: 28rem;
  font-size: var(--tl-text-lg);
}

.tl-toast[data-position^='top'] {
  top: var(--tl-space-4);
  bottom: auto;
  flex-direction: column-reverse;
}

.tl-toast[data-position$='center'] {
  right: 50%;
  transform: translateX(50%);
}

.tl-toast__toast {
  --_tone: var(--tl-text-muted);

  display: flex;
  align-items: flex-start;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  padding: var(--tl-space-3) var(--tl-space-4);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-raised);
  color: var(--tl-text);
  box-shadow: var(--tl-shadow-md);
  pointer-events: auto;
  animation: tl-toast-in var(--tl-enter-duration) var(--tl-enter-ease) backwards;
}

.tl-toast__toast[data-state='closing'] {
  pointer-events: none;
  animation: tl-toast-out var(--tl-exit-duration) var(--tl-exit-ease) forwards;
}

/* 画面の端のほうから出入りする */
.tl-toast[data-position^='top'] {
  --_toward: -1;
}

.tl-toast__toast[data-variant='info'] {
  --_tone: var(--tl-info-text);
}

.tl-toast__toast[data-variant='success'] {
  --_tone: var(--tl-success-text);
}

.tl-toast__toast[data-variant='warning'] {
  --_tone: var(--tl-warning-text);
}

.tl-toast__toast[data-variant='danger'] {
  --_tone: var(--tl-danger-text);
}

.tl-toast__icon {
  display: inline-flex;
  flex: none;
  margin-top: 0.15em;
  color: var(--_tone);
  font-size: 1.3em;
}

.tl-toast__content {
  flex: 1;
  min-width: 0;
  padding-top: 0.2em;
  overflow-wrap: anywhere;
}

.tl-toast__title,
.tl-toast__description {
  margin: 0;
}

.tl-toast__title {
  font-weight: var(--tl-weight-medium);
}

.tl-toast__description {
  color: var(--tl-text-muted);
  font-size: 0.93em;
}

@keyframes tl-toast-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * var(--_toward, 1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}

@keyframes tl-toast-out {
  to {
    opacity: 0;
    translate: 0 calc(var(--tl-exit-distance) * var(--_toward, 1));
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

export interface ToastOptions {
  /** 同じ id で呼ぶと、表示中の通知を置き換える（保存中 → 完了 など）。 */
  id?: string;
  title: Content;
  description?: Content;
  variant?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  /** 省略時は variant に応じたアイコン。loading 中は進行表示が優先される。 */
  icon?: Element;
  loading?: boolean;
  /** 自動で消えるまでのミリ秒。0 なら閉じるまで残る。既定は 5000、loading 中は 0。 */
  duration?: number;
  action?: { label: string; onClick?: () => void };
}

interface ToastItem extends ToastOptions {
  id: string;
  /** 消える動きの途中。 */
  closing?: boolean;
}

const ICONS = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'danger' } as const;

/**
 * 通知の表示場所。ページに 1 つ置き、`toast()` で通知を出す。
 *
 * ```html
 * <tl-toast position="bottom-right"></tl-toast>
 * <script type="module">
 *   document.querySelector('tl-toast').toast({ variant: 'success', title: '保存しました' });
 * </script>
 * ```
 *
 * - 置かなくても、このファイルの `toast()` を呼べば自動で用意される
 * - `dismiss(id)` で消す。ポインタやフォーカスがある間は、時間で消えない
 * - イベント：`tl-toast`（`detail.id`、`detail.variant`）。通知を出したとき
 * - イベント：`tl-close`（`detail.id`、`detail.reason`）。閉じるボタン、Esc、時間切れで消えるとき。`dismiss()` では起きない
 */
export class TlToast extends TlElement {
  static override props = { position: 'bottom-right', size: 'md', limit: 4, label: '通知', closeLabel: '通知を閉じる' };
  // dialog より手前に出すため最前面に置く。ブラウザが popover に付ける枠と余白は消す
  static override styles = `${styles}
:host { display: contents; }
.tl-toast { inset: auto var(--tl-space-4) var(--tl-space-4) auto; margin: 0; padding: 0; overflow: visible; border: 0; background: transparent; }
.tl-toast[data-position^='top'] { inset: var(--tl-space-4) var(--tl-space-4) auto auto; }
.tl-toast[data-position$='center'] { right: 50%; }`;

  declare position: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center';
  declare size: 'sm' | 'md' | 'lg';
  /** 同時に表示する件数。超えた分は古いものから消える。 */
  declare limit: number;
  declare label: string;
  declare closeLabel: string;
  private list: ToastItem[] = [];
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private count = 0;
  private paused = false;

  protected template() {
    return '<section class="tl-toast" part="base" popover="manual" aria-live="polite" aria-relevant="additions text"></section>';
  }

  protected override setup() {
    const base = this.$('.tl-toast');
    const pause = (paused: boolean) => () => {
      this.paused = paused;
      for (const item of this.list) this.schedule(item);
    };
    base.addEventListener('pointerenter', pause(true));
    base.addEventListener('pointerleave', pause(false));
    base.addEventListener('focusin', pause(true));
    base.addEventListener('focusout', pause(false));
  }

  disconnectedCallback() {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    this.list = [];
    this.paused = false;
  }

  toast(options: ToastOptions): string {
    const item = { ...options, id: options.id ?? `toast-${++this.count}` };
    if (this.list.length === 0) this.raise();
    this.list = this.list.some(({ id }) => id === item.id)
      ? this.list.map((other) => (other.id === item.id ? item : other))
      : [...this.list, item];
    this.redraw();
    this.schedule(item);
    for (const { id } of this.list.filter((other) => !other.closing).slice(0, -this.limit)) this.dismiss(id);
    this.emit('tl-toast', { id: item.id, variant: item.variant ?? 'neutral' });
    return item.id;
  }

  dismiss(id: string) {
    const index = this.list.findIndex((item) => item.id === id);
    if (index < 0 || this.list[index]!.closing) return;
    this.list = this.list.map((item) => (item.id === id ? { ...item, closing: true } : item));
    this.redraw();
    clearTimeout(this.timers.get(id));
    const rest = exitTime(this.$('.tl-toast').children[index]);
    if (rest === 0) this.removeItem(id);
    else this.timers.set(id, setTimeout(() => this.removeItem(id), rest));
  }

  private close(id: string, reason: 'button' | 'escape' | 'timeout') {
    this.dismiss(id);
    this.emit('tl-close', { id, reason });
  }

  private removeItem(id: string) {
    this.timers.delete(id);
    this.list = this.list.filter((item) => item.id !== id);
    // 消えた通知の上にポインタが残っていても、停止したままにしない
    if (this.list.length === 0) this.paused = false;
    this.redraw();
  }

  /** あとから開いた dialog より手前に出し直す。 */
  private raise() {
    const base = this.$('.tl-toast');
    base.hidePopover?.();
    base.showPopover?.();
  }

  private schedule({ id, closing, loading, duration = loading ? 0 : 5000 }: ToastItem) {
    if (closing) return;
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    if (!this.paused && duration > 0) this.timers.set(id, setTimeout(() => this.close(id, 'timeout'), duration));
  }

  protected update() {
    const base = this.$('.tl-toast');
    base.dataset.position = this.position;
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    patch(base, this.list.map((item) => {
      const { id, variant = 'neutral', action, loading, closing } = item;
      return h('div', {
        key: id, class: 'tl-toast__toast', 'data-variant': variant, 'data-state': closing ? 'closing' : 'open', role: variant === 'danger' ? 'alert' : undefined,
        'aria-busy': loading || undefined,
        onkeydown: (event: KeyboardEvent) => event.key === 'Escape' && this.close(id, 'escape'),
      },
      h('span', { class: 'tl-toast__icon' }, loading ? icon('spinner') : (item.icon ?? icon(ICONS[variant]))),
      h('div', { class: 'tl-toast__content' },
        h('p', { class: 'tl-toast__title' }, item.title),
        item.description !== undefined && h('p', { class: 'tl-toast__description' }, item.description)),
      action && button({
        'data-size': 'sm',
        onclick: () => {
          action.onClick?.();
          this.dismiss(id);
        },
      }, action.label),
      iconButton(this.closeLabel, 'close', { onclick: () => this.close(id, 'button') }));
    }));
  }
}

/** ページの `<tl-toast>` に通知を出す。なければ用意する。 */
export function toast(options: ToastOptions): string {
  const region = document.querySelector('tl-toast') ?? document.body.appendChild(document.createElement('tl-toast'));
  return region.toast(options);
}

TlToast.define('tl-toast');

declare global {
  interface HTMLElementTagNameMap {
    'tl-toast': TlToast;
  }
}
