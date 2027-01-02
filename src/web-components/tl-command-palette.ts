import { DialogElement, dialogStyles } from './lib/dialog';
import { h, icon, patch } from './lib/render';
import { setAttribute } from './tl-base';

// #region styles: CommandPalette
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-command-palette {
  position: fixed;
  inset: 0;
  z-index: var(--tl-z-overlay);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  box-sizing: border-box;
  padding: min(16vh, 8rem) var(--tl-space-4) var(--tl-space-4);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-command-palette[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-command-palette[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-command-palette[data-state='closing'] {
  pointer-events: none;
}

.tl-command-palette__overlay {
  position: absolute;
  inset: 0;
  background: var(--tl-overlay);
  animation: tl-command-fade calc(var(--tl-enter-duration) * 0.6) backwards;
}

.tl-command-palette__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  max-width: 36rem;
  max-height: min(26rem, 100%);
  overflow: hidden;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-lg);
  outline: 0;
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-lg);
  animation: tl-command-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
}

.tl-command-palette[data-state='closing'] .tl-command-palette__overlay {
  animation: tl-command-fade-out calc(var(--tl-exit-duration) * 0.6) forwards;
}

.tl-command-palette[data-state='closing'] .tl-command-palette__panel {
  animation: tl-command-out calc(var(--tl-exit-duration) * 0.6) var(--tl-exit-ease) forwards;
}

.tl-command-palette[data-size='sm'] .tl-command-palette__panel {
  max-width: 28rem;
}

.tl-command-palette[data-size='lg'] .tl-command-palette__panel {
  max-width: 44rem;
}

.tl-command-palette__search {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--tl-space-3);
  padding: 0 var(--tl-space-4);
  border-bottom: var(--tl-border-width) solid var(--tl-border);
  color: var(--tl-text-muted);
  font-size: 1.15em;
}

.tl-command-palette__input {
  flex: 1;
  box-sizing: border-box;
  min-width: 0;
  height: calc(3.25rem * var(--tl-text-scale));
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--tl-text);
  font: inherit;
}

.tl-command-palette__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-command-palette__key {
  padding: 0.0625rem 0.375rem;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-sm);
  font-family: var(--tl-font-mono);
  font-size: var(--tl-text-xs);
}

.tl-command-palette__list {
  flex: 1;
  min-height: 0;
  padding: var(--tl-space-2);
  overflow-y: auto;
}

.tl-command-palette__list:empty {
  display: none;
}

.tl-command-palette__group {
  padding: var(--tl-space-2) var(--tl-space-3) var(--tl-space-1);
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
  font-weight: var(--tl-weight-medium);
}

.tl-command-palette__item {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: var(--tl-target);
  gap: var(--tl-space-3);
  padding: var(--tl-space-2) var(--tl-space-3);
  border-radius: var(--tl-radius-sm);
  cursor: pointer;
}

.tl-command-palette__item[aria-selected='true'] {
  background: var(--tl-accent-soft);
  /* 背景色だけでは面との差が小さいので、枠でも示す */
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-command-palette__label {
  flex: 1;
  min-width: 0;
}

.tl-command-palette__hint {
  color: var(--tl-text-muted);
  font-size: 0.88em;
}

.tl-command-palette__empty {
  margin: 0;
  padding: var(--tl-space-6) var(--tl-space-4);
  color: var(--tl-text-muted);
  text-align: center;
}

@keyframes tl-command-fade {
  from {
    opacity: 0;
  }
}

@keyframes tl-command-fade-out {
  to {
    opacity: 0;
  }
}

@keyframes tl-command-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * -1);
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}

@keyframes tl-command-out {
  to {
    opacity: 0;
    translate: 0 calc(var(--tl-exit-distance) * -1);
    scale: var(--tl-exit-scale);
    filter: var(--tl-exit-filter);
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-command-palette__item[aria-selected='true'] {
    --tl-focus: CanvasText;

    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  .tl-command-palette__item[aria-selected='true'] * {
    color: inherit;
  }
}
`;
// #endregion

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  /** 右端に出す補足（ショートカットなど）。 */
  hint?: string;
  /** 表示しない検索語。別名や読みがな。 */
  keywords?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

/**
 * ```html
 * <tl-command-palette commands='[{"id":"new","label":"新規作成","group":"操作","hint":"N"}]'></tl-command-palette>
 * ```
 *
 * - ⌘K / Ctrl+K で開閉する。`no-hotkey` で止められる。`show()` でも開く
 * - スロット：`icon-（コマンドの id）`
 * - イベント：`tl-select`（`detail.id`）、`tl-open`、`tl-close`（`detail.reason`）
 */
export class TlCommandPalette extends DialogElement {
  static override props = {
    open: false, noHotkey: false, label: 'コマンドパレット', placeholder: 'コマンドを検索', empty: '一致するコマンドがありません',
    size: 'md', loading: false,
  };
  static override data = { commands: [] };
  static override styles = `${styles}
:host { display: contents; }
::slotted(svg) { flex: none; width: 1em; height: 1em; }
${dialogStyles}`;

  declare noHotkey: boolean;
  declare label: string;
  declare placeholder: string;
  declare empty: string;
  declare size: 'sm' | 'md' | 'lg';
  declare loading: boolean;
  declare commands: CommandItem[];
  private query = '';
  private active = 0;

  protected template() {
    return `
      <dialog>
        <div class="tl-command-palette" data-state="open">
          <div class="tl-command-palette__overlay" part="overlay"></div>
          <div class="tl-command-palette__panel" part="panel"></div>
        </div>
      </dialog>`;
  }

  protected override setup() {
    super.setup();
    this.watchChildren();
    this.$('.tl-command-palette__overlay').addEventListener('click', () => this.requestClose('overlay'));
  }

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this.onHotkey);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.onHotkey);
  }

  private onHotkey = (event: KeyboardEvent) => {
    if (this.noHotkey || event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (this.open) this.requestClose('button');
    else this.show();
  };

  /** 同じグループをまとめ、キー操作の順番と見た目の順番をそろえる。 */
  private groups(): Array<[string, CommandItem[]]> {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);
    const map = new Map<string, CommandItem[]>();
    for (const command of this.commands) {
      // グループ名は対象にしない。一致すると、無関係な項目がまとめて残ってしまう
      const text = `${command.label} ${command.keywords ?? ''}`.toLowerCase();
      if (command.disabled || !words.every((word) => text.includes(word))) continue;
      const group = command.group ?? '';
      map.set(group, [...(map.get(group) ?? []), command]);
    }
    return [...map];
  }

  private run(command: CommandItem | undefined) {
    if (!command) return;
    this.open = false;
    command.onSelect?.();
    this.emit('tl-select', { id: command.id });
  }

  private move(active: number) {
    if (active === this.active) return;
    this.active = active;
    this.redraw();
    this.root.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }

  private onKeyDown(event: KeyboardEvent, items: CommandItem[]) {
    if (event.isComposing) return; // 日本語変換の確定で実行しない
    const { active } = this;
    const count = items.length;
    const next = {
      ArrowDown: (active + 1) % count,
      ArrowUp: (active - 1 + count) % count,
      PageDown: Math.min(active + 5, count - 1),
      PageUp: Math.max(active - 5, 0),
    }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      if (count > 0) this.move(next);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.run(items[active]);
    }
  }

  protected update() {
    if (this.open && !this.shown) {
      // 前回の検索語を残さない
      this.query = '';
      this.active = 0;
    }
    const { active, label, loading } = this;
    this.$('.tl-command-palette').dataset.size = this.size;
    setAttribute(this.$('dialog'), 'aria-label', label);
    // 閉じるときは、消える動きの間も中身を残す
    if (!this.open) return this.syncDialog();
    const groups = this.groups();
    const items = groups.flatMap(([, members]) => members);
    patch(this.$('.tl-command-palette__panel'), [
      h('div', { class: 'tl-command-palette__search' },
        icon(loading ? 'spinner' : 'search'),
        h('input', {
          class: 'tl-command-palette__input', type: 'text', role: 'combobox', 'aria-label': label, 'aria-expanded': true,
          'aria-autocomplete': 'list', 'aria-controls': 'list', 'aria-activedescendant': items[active] ? `option-${active}` : undefined,
          autocomplete: 'off', spellcheck: 'false', placeholder: this.placeholder, value: this.query,
          oninput: (event: Event) => {
            this.query = (event.target as HTMLInputElement).value;
            this.active = 0;
            this.redraw();
          },
          onkeydown: (event: KeyboardEvent) => this.onKeyDown(event, items),
        }),
        h('kbd', { class: 'tl-command-palette__key' }, 'esc')),
      h('div', {
        id: 'list', class: 'tl-command-palette__list', role: 'listbox', 'aria-label': label, 'aria-busy': loading || undefined,
        onmousedown: (event: Event) => event.preventDefault(),
      }, groups.map(([group, members]) =>
        h('div', { key: group, role: 'group', 'aria-label': group || undefined },
          group && h('div', { class: 'tl-command-palette__group', 'aria-hidden': 'true' }, group),
          members.map((command) => {
            const index = items.indexOf(command);
            return h('div', {
              key: command.id, id: `option-${index}`, role: 'option', class: 'tl-command-palette__item', 'aria-selected': index === active,
              onpointermove: () => this.move(index),
              onclick: () => this.run(command),
            },
            this.has(`icon-${command.id}`) && h('slot', { name: `icon-${command.id}` }),
            h('span', { class: 'tl-command-palette__label' }, command.label),
            command.hint && h('span', { class: 'tl-command-palette__hint' }, command.hint));
          })))),
      items.length === 0 && !loading && h('p', { class: 'tl-command-palette__empty', role: 'status' }, this.empty),
    ]);
    this.syncDialog();
  }
}

TlCommandPalette.define('tl-command-palette');

declare global {
  interface HTMLElementTagNameMap {
    'tl-command-palette': TlCommandPalette;
  }
}
