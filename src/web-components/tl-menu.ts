import { Floating } from './lib/floating';
import { button, h, icon, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: Menu, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-menu {
  display: inline-flex;
}

.tl-menu__list {
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  min-width: 12rem;
  max-width: min(22rem, calc(100vw - 1rem));
  max-height: min(24rem, calc(100vh - 1rem));
  margin: 0;
  padding: var(--tl-space-2);
  overflow-y: auto;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-md);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  animation: tl-menu-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
  transform-origin: top;
}

.tl-menu__list[data-side='top'] {
  --_toward: 1;
  transform-origin: bottom;
}

.tl-menu__list[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-menu__list[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-menu__item {
  display: flex;
  align-items: center;
  gap: var(--tl-space-2);
  box-sizing: border-box;
  width: 100%;
  min-height: var(--tl-target);
  margin: 0;
  padding: 0.4375rem 0.5rem;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: var(--tl-leading-snug);
  text-align: start;
  cursor: pointer;
}

.tl-menu__item:focus {
  outline: none;
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
}

.tl-menu__item:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-menu__item[data-danger] {
  color: var(--tl-danger-text);
}

.tl-menu__item[data-danger]:focus {
  background: var(--tl-danger-soft);
}

.tl-menu__item:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-menu__item[data-separated] {
  margin-top: calc(var(--tl-space-1) * 2 + var(--tl-border-width));
  box-shadow: 0 calc((var(--tl-space-1) + var(--tl-border-width)) * -1) 0 calc(var(--tl-border-width) * -1) var(--tl-border);
}

.tl-menu__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.15em;
}

.tl-menu__icon:empty {
  display: none;
}

.tl-menu__label {
  flex: 1;
  min-width: 0;
}

.tl-menu__hint {
  color: var(--tl-text-muted);
  font-size: 0.875em;
}

@keyframes tl-menu-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * 0.35 * var(--_toward, -1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-menu__item:focus {
    --tl-focus: HighlightText;

    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  /* 区切りは影で描いているので、線に置き換える */
  .tl-menu__item[data-separated] {
    border-top: 1px solid CanvasText;
  }

  .tl-menu__item:focus * {
    color: inherit;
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

export interface MenuItem {
  id: string;
  label: string;
  /** 右端の補足（ショートカットなど）。 */
  hint?: Content;
  /** 取り消せない操作として赤く示す。 */
  danger?: boolean;
  disabled?: boolean;
  /** この項目の前に区切り線を入れる。 */
  separated?: boolean;
}

/**
 * ```html
 * <tl-menu label="操作" items='[{"id":"copy","label":"複製"},{"id":"delete","label":"削除","danger":true,"separated":true}]'></tl-menu>
 * ```
 *
 * - スロット：`icon`（ボタンのアイコン）、`icon-（項目の id）`
 * - `icon-only` では `label` が読み上げ名になり、`icon` を省くと「…」を出す
 * - イベント：`tl-select`（`detail.id`）、`tl-open`、`tl-close`
 */
export class TlMenu extends TlElement {
  static override props = { open: false, label: '', variant: 'outline', size: 'md', iconOnly: false, disabled: false };
  static override data = { items: [] };
  static override delegatesFocus = true;
  static override styles = `${styles}
:host { display: inline-flex; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare open: boolean;
  declare label: string;
  declare variant: string;
  declare size: 'sm' | 'md' | 'lg';
  declare iconOnly: boolean;
  declare disabled: boolean;
  declare items: MenuItem[];
  private shown = false;
  private start: 0 | -1 = 0;
  private readonly floating = new Floating({
    anchor: () => this.$('#trigger'),
    panel: () => this.root.querySelector<HTMLElement>('#menu'),
    onDismiss: (reason) => this.leave(reason === 'escape'),
  });

  protected template() {
    return '<span class="tl-menu" part="base"></span>';
  }

  protected override setup() {
    this.watchChildren();
  }

  disconnectedCallback() {
    this.floating.stop();
    this.open = false;
  }

  show() {
    this.start = 0;
    this.open = true;
  }

  close() {
    this.open = false;
  }

  private leave(refocus: boolean) {
    this.open = false;
    if (refocus) this.$('#trigger').focus();
  }

  private onKeyDown(event: KeyboardEvent) {
    const elements = [...this.root.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)')];
    const index = elements.indexOf(this.root.activeElement as HTMLElement);
    const move = (next: number) => elements.at(next % elements.length)?.focus();
    const { key } = event;
    if (key === 'ArrowDown') move(index + 1);
    else if (key === 'ArrowUp') move(index - 1);
    else if (key === 'Home') move(0);
    else if (key === 'End') move(-1);
    else if (key === 'Tab') return this.leave(true); // 既定の動作で、ボタンの次へ進む
    else if (key.length === 1 && key !== ' ' && !event.metaKey && !event.ctrlKey) {
      // 押した文字で始まる項目を、今の位置の次から探す
      const ordered = [...elements.slice(index + 1), ...elements.slice(0, index + 1)];
      ordered.find((el) => el.dataset.label?.toLowerCase().startsWith(key.toLowerCase()))?.focus();
    } else return;
    event.preventDefault();
  }

  protected update() {
    const { open, label, iconOnly, size } = this;
    const changed = open !== this.shown;
    this.shown = open;
    patch(this.$('.tl-menu'), [
      button({
        id: 'trigger', 'data-variant': this.variant, 'data-size': size, 'data-icon-only': iconOnly, disabled: this.disabled,
        'aria-label': iconOnly ? label : undefined,
        'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': open ? 'menu' : undefined,
        onclick: () => (this.open ? this.leave(false) : this.show()),
        onkeydown: (event: KeyboardEvent) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          this.start = event.key === 'ArrowDown' ? 0 : -1;
          this.open = true;
        },
      },
      iconOnly
        ? h('slot', { name: 'icon' }, icon('more'))
        : [
            this.has('icon') && h('span', { class: 'tl-button__icon' }, h('slot', { name: 'icon' })),
            label,
            h('span', { class: 'tl-button__icon' }, icon('chevron-down')),
          ]),
      open && h('div', {
        id: 'menu', role: 'menu', popover: 'manual', class: 'tl-menu__list', part: 'list', 'data-size': size, 'aria-labelledby': 'trigger',
        onkeydown: (event: KeyboardEvent) => this.onKeyDown(event),
      }, this.items.map((item) =>
        h('button', {
          key: item.id, type: 'button', role: 'menuitem', tabindex: -1, class: 'tl-menu__item', disabled: item.disabled,
          'data-label': item.label, 'data-danger': item.danger, 'data-separated': item.separated,
          onpointermove: (event: Event) => (event.currentTarget as HTMLElement).focus(),
          onclick: () => {
            this.leave(true);
            this.emit('tl-select', { id: item.id });
          },
        },
        this.has(`icon-${item.id}`) && h('span', { class: 'tl-menu__icon' }, h('slot', { name: `icon-${item.id}` })),
        h('span', { class: 'tl-menu__label' }, item.label),
        item.hint !== undefined && h('span', { class: 'tl-menu__hint' }, item.hint)))),
    ]);
    this.floating.sync();
    if (!changed) return;
    if (open) [...this.root.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)')].at(this.start)?.focus();
    this.emit(open ? 'tl-open' : 'tl-close');
  }
}

TlMenu.define('tl-menu');

declare global {
  interface HTMLElementTagNameMap {
    'tl-menu': TlMenu;
  }
}
