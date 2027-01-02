import { field, fieldAria } from './lib/field';
import { Floating } from './lib/floating';
import { readOptions, type ElementOption } from './lib/options';
import { h, icon, patch } from './lib/render';
import { normalize } from './lib/values';
import { TlFormElement } from './tl-base';

// #region styles: Field, Combobox
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-field__label {
  align-self: flex-start;
  font-weight: var(--tl-weight-medium);
}

.tl-field__required {
  margin-inline-start: 0.25em;
  color: var(--tl-danger-text);
}

.tl-field__notes {
  display: flex;
  justify-content: space-between;
  gap: var(--tl-space-3);
}

.tl-field__description,
.tl-field__error {
  margin: 0;
}

.tl-field__description,
.tl-field__aside {
  color: var(--tl-text-muted);
}

.tl-field__aside {
  margin-inline-start: auto;
  font-variant-numeric: tabular-nums;
}

.tl-field__error {
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-medium);
}

.tl-combobox {
  --_pad: var(--tl-control-pad-md);

  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  min-height: var(--tl-control-md);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-snug);
}

.tl-combobox[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  min-height: var(--tl-control-sm);
  font-size: var(--tl-text-sm);
}

.tl-combobox[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  min-height: var(--tl-control-lg);
  font-size: var(--tl-text-lg);
}

.tl-combobox[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-combobox:has(.tl-combobox__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-combobox[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-combobox[data-disabled] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-combobox[data-disabled] > * {
  --tl-disabled-opacity: 1;
}

.tl-combobox__input {
  flex: 1;
  align-self: stretch;
  box-sizing: border-box;
  min-width: 0;
  margin: 0;
  padding: 0 var(--_pad);
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}

.tl-combobox__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-combobox__toggle {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  box-sizing: border-box;
  /* アイコンの大きさと位置を、Select の矢印とそろえる */
  width: max(var(--_pad) * 2 + 1.15em, var(--tl-target));
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: var(--tl-text-muted);
  font: inherit;
  cursor: pointer;
}

.tl-combobox__toggle > svg {
  font-size: 1.15em;
}

.tl-combobox__toggle:hover:not(:disabled) {
  background: color-mix(in srgb, var(--tl-text) 8%, transparent);
  color: var(--tl-text);
}

.tl-combobox__toggle:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-combobox__toggle:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-combobox__list {
  position: fixed;
  inset: auto;
  box-sizing: border-box;
  margin: 0;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-md);
  color: var(--tl-text);
  max-width: calc(100vw - 1rem);
  max-height: 17rem;
  padding: var(--tl-space-2);
  overflow-y: auto;
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  animation: tl-combobox-in calc(var(--tl-enter-duration) * 0.6) var(--tl-enter-ease) backwards;
  transform-origin: top;
}

.tl-combobox__list[data-side='top'] {
  --_toward: 1;
  transform-origin: bottom;
}

.tl-combobox__list[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-combobox__list[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-combobox__option {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: var(--tl-target);
  gap: var(--tl-space-2);
  padding: 0.4375rem 0.5rem;
  border-radius: var(--tl-radius-sm);
  line-height: var(--tl-leading-snug);
  cursor: pointer;
}

.tl-combobox__option[data-active] {
  background: var(--tl-accent-soft);
  /* 背景色だけでは面との差が小さいので、枠でも示す */
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-combobox__option[aria-selected='true'] {
  font-weight: var(--tl-weight-medium);
}

.tl-combobox__option[aria-disabled='true'] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-combobox__text {
  flex: 1;
  min-width: 0;
}

.tl-combobox__description {
  display: block;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
  font-weight: var(--tl-weight-regular);
}

.tl-combobox__empty {
  margin: 0;
  padding: var(--tl-space-2);
  color: var(--tl-text-muted);
}

@keyframes tl-combobox-in {
  from {
    opacity: 0;
    translate: 0 calc(var(--tl-enter-distance) * 0.35 * var(--_toward, -1));
    scale: var(--tl-enter-scale);
    filter: var(--tl-enter-filter);
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-combobox__option[data-active] {
    --tl-focus: CanvasText;

    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  .tl-combobox__option[data-active] * {
    color: inherit;
  }
}
`;
// #endregion

/**
 * ```html
 * <tl-combobox label="部署" name="department">
 *   <option value="general" data-keywords="そうむぶ">総務部</option>
 *   <option value="sales" data-keywords="えいぎょう">営業部</option>
 * </tl-combobox>
 * ```
 *
 * - 文字を打って候補を絞り込む。全角と半角、ひらがなとカタカナは区別しない
 * - 選択肢は `<option>` か、`options`（`[{ value, label, description, keywords, disabled }]`）で渡す
 * - イベント：`tl-change`（`detail.value`）。文字を消して離れると空になる
 */
export class TlCombobox extends TlFormElement {
  static override props = {
    value: '', label: '', description: '', error: '', placeholder: '入力して検索', empty: '一致する候補がありません', name: '',
    variant: 'outline', size: 'md', disabled: false, required: false,
  };
  static override data = { options: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  declare empty: string;
  declare name: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  declare options: ElementOption[];
  private initial = '';
  /** 入力中の文字。`undefined` なら選択中の候補名を表示する。 */
  private query?: string | undefined;
  private open = false;
  private active = -1;
  private readonly floating = new Floating({
    anchor: () => this.$('.tl-combobox'),
    panel: () => this.root.querySelector<HTMLElement>('#list'),
    onDismiss: () => this.close(),
    matchWidth: true,
  });

  private get list(): ElementOption[] {
    return readOptions(this, this.options);
  }

  private get found(): ElementOption[] {
    const words = normalize(this.query ?? '').split(/\s+/).filter(Boolean);
    return this.list.filter(({ label, description, keywords }) => {
      const text = normalize(`${label} ${description ?? ''} ${keywords ?? ''}`);
      return words.every((word) => text.includes(word));
    });
  }

  protected template() {
    return '<div class="tl-field" part="base"></div>';
  }

  protected override setup() {
    this.initial = this.value;
    this.watchChildren();
  }

  protected override reset() {
    this.query = undefined;
    this.value = this.initial;
  }

  disconnectedCallback() {
    this.open = false;
    this.query = undefined;
    this.floating.stop();
  }

  private close() {
    this.open = false;
    this.query = undefined;
    this.active = -1;
    this.redraw();
  }

  private move(active: number) {
    this.active = active;
    this.redraw();
    this.root.querySelector(`#option-${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }

  private show() {
    if (this.isDisabled || this.open) return;
    this.open = true;
    this.move(this.list.findIndex((option) => option.value === this.value));
  }

  private commit(value: string) {
    this.close();
    if (value === this.value) return;
    this.value = value;
    this.emit('tl-change', { value });
  }

  private choose(option: ElementOption | undefined) {
    if (option && !option.disabled) this.commit(option.value);
  }

  private seek(from: number, step: 1 | -1) {
    const { found: matches } = this;
    for (let i = from; i >= 0 && i < matches.length; i += step) if (!matches[i]!.disabled) return this.move(i);
  }

  private onKeyDown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown') {
      if (this.open) this.seek(this.active + 1, 1);
      else this.show();
    } else if (event.key === 'ArrowUp') {
      if (this.open) this.seek(this.active < 0 ? this.found.length - 1 : this.active - 1, -1);
      else this.show();
    } else if (event.key === 'Enter' && this.open) this.choose(this.found[this.active]);
    else return;
    event.preventDefault();
  }

  protected update() {
    const { value, open, active, found: matches, error, required } = this;
    const disabled = this.isDisabled;
    const selected = this.list.find((option) => option.value === value);
    patch(this.$('.tl-field'), field(this,
      h('span', {
        class: 'tl-combobox', part: 'control', 'data-variant': this.variant, 'data-size': this.size,
        'data-invalid': error !== '', 'data-disabled': disabled,
      },
      h('input', {
        ...fieldAria(this, this),
        id: 'input', type: 'text', role: 'combobox', autocomplete: 'off', class: 'tl-combobox__input',
        'aria-autocomplete': 'list', 'aria-expanded': open, 'aria-controls': open ? 'list' : undefined,
        'aria-activedescendant': open && active >= 0 ? `option-${active}` : undefined,
        placeholder: selected?.label ?? this.placeholder,
        value: this.query ?? selected?.label ?? '',
        required, disabled,
        onclick: () => this.show(),
        oninput: (event: Event) => {
          this.query = (event.target as HTMLInputElement).value;
          this.open = true;
          this.move(0);
        },
        onkeydown: (event: KeyboardEvent) => this.onKeyDown(event),
        onchange: (event: Event) => event.stopPropagation(),
        onblur: () => {
          // 消してから離れたら、選択を取り消したとみなす
          if (this.query === '') this.commit('');
          else if (this.open || this.query !== undefined) this.close();
        },
      }),
      h('button', {
        type: 'button', tabindex: -1, class: 'tl-combobox__toggle', 'aria-label': this.t('候補を表示'), disabled,
        onmousedown: (event: Event) => event.preventDefault(),
        onclick: () => {
          this.$('#input').focus();
          if (this.open) this.close();
          else this.show();
        },
      }, icon('chevron-down'))),
      open && h('div', {
        id: 'list', role: 'listbox', popover: 'manual', class: 'tl-combobox__list', part: 'list', 'data-size': this.size,
        'aria-label': this.label || this.getAttribute('aria-label') || this.t('候補'),
        onmousedown: (event: Event) => event.preventDefault(),
      },
      matches.map((option, index) => h('div', {
        key: option.value, id: `option-${index}`, role: 'option', class: 'tl-combobox__option',
        'aria-selected': option.value === value, 'aria-disabled': option.disabled || undefined, 'data-active': index === active,
        onpointermove: () => !option.disabled && index !== this.active && this.move(index),
        onclick: () => this.choose(option),
      },
      h('span', { class: 'tl-combobox__text' }, option.label,
        option.description && h('span', { class: 'tl-combobox__description' }, option.description)),
      option.value === value && icon('check'))),
      matches.length === 0 && h('p', { class: 'tl-combobox__empty' }, this.empty)),
    ));
    this.floating.sync();
    this.syncValue(value || null, required && !value, this.$('#input'));
  }
}

TlCombobox.define('tl-combobox');

declare global {
  interface HTMLElementTagNameMap {
    'tl-combobox': TlCombobox;
  }
}
