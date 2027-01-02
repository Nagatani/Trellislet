import './tl-tag';
import { field, fieldAria } from './lib/field';
import { h, patch } from './lib/render';
import { TlFormElement } from './tl-base';

// #region styles: Field, TagInput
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

.tl-tag-input {
  --_pad: var(--tl-control-pad-md);
  --_control: var(--tl-control-md);
  --_tag: max(1.625rem * var(--tl-text-scale), (var(--tl-target) - 1.5rem) * 2);

  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  min-height: var(--_control);
  flex-wrap: wrap;
  gap: var(--tl-space-1);
  padding: calc((var(--_control) - var(--_tag)) / 2 - var(--tl-border-width)) var(--tl-space-1);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-snug);
}

.tl-tag-input[data-size='sm'] {
  --_pad: var(--tl-control-pad-sm);
  --_control: var(--tl-control-sm);
  --_tag: max(1.375rem * var(--tl-text-scale), (var(--tl-target) - 1.5rem) * 2);
  font-size: var(--tl-text-sm);
}

.tl-tag-input[data-size='lg'] {
  --_pad: var(--tl-control-pad-lg);
  --_control: var(--tl-control-lg);
  --_tag: max(2rem * var(--tl-text-scale), (var(--tl-target) - 1.5rem) * 2);
  font-size: var(--tl-text-lg);
}

.tl-tag-input[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-tag-input:has(.tl-tag-input__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-tag-input[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-tag-input[data-disabled] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-tag-input[data-disabled] > * {
  --tl-disabled-opacity: 1;
}

.tl-tag-input__input {
  flex: 1 1 6rem;
  box-sizing: border-box;
  min-width: 0;
  height: var(--_tag);
  margin: 0;
  padding: 0 calc(var(--_pad) - var(--tl-space-1));
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}

.tl-tag-input__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}
`;
// #endregion

/**
 * `<tl-tag-input label="キーワード" name="keyword" value='["見積","契約"]'></tl-tag-input>`
 *
 * - Enter か読点で区切って、複数の言葉を入れる。フォームには同じ名前で値の数だけ載る
 * - `value` は文字列の配列。属性には JSON で書く
 * - イベント：`tl-change`（`detail.value`）、`tl-remove`（`detail.value` は消した言葉）
 */
export class TlTagInput extends TlFormElement {
  static override props = {
    label: '', description: '', error: '', placeholder: '入力して Enter', max: 0, name: '',
    variant: 'outline', size: 'md', disabled: false, required: false,
  };
  static override data = { value: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string[];
  declare label: string;
  declare description: string;
  declare error: string;
  declare placeholder: string;
  /** 入れられる数の上限。0 なら制限しない。 */
  declare max: number;
  declare name: string;
  declare variant: 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  private initial: string[] = [];
  private text = '';

  protected template() {
    return '<div class="tl-field" part="base"></div>';
  }

  protected override setup() {
    this.initial = this.value;
  }

  protected override reset() {
    this.text = '';
    this.value = this.initial;
  }

  private add(raw: string) {
    const { value } = this;
    const words = raw.split(/[,、\n\t]/).map((word) => word.trim()).filter(Boolean);
    const next = [...new Set([...value, ...words])].slice(0, this.max || Infinity);
    this.text = '';
    if (next.length === value.length) return this.redraw();
    this.value = next;
    this.emit('tl-change', { value: next });
  }

  private drop(word: string) {
    this.value = this.value.filter((other) => other !== word);
    this.emit('tl-remove', { value: word });
    this.emit('tl-change', { value: this.value });
    this.$('#input').focus();
  }

  protected update() {
    const { value, size, error, required, name } = this;
    const disabled = this.isDisabled;
    patch(this.$('.tl-field'), field(this,
      h('span', {
        class: 'tl-tag-input', part: 'control', 'data-variant': this.variant, 'data-size': size,
        'data-invalid': error !== '', 'data-disabled': disabled,
        onclick: (event: Event) => event.target === event.currentTarget && this.$('#input').focus(),
      },
      value.map((word) => h('tl-tag', {
        key: word, size, disabled, removable: true, 'remove-label': this.t('{name}を削除', { name: word }),
        'ontl-remove': (event: Event) => {
          event.stopPropagation(); // 要素の出し入れは、この要素の描き直しで行う
          event.preventDefault();
          this.drop(word);
        },
      }, word)),
      h('input', {
        ...fieldAria(this, this),
        id: 'input', key: 'input', type: 'text', autocomplete: 'off', class: 'tl-tag-input__input',
        'aria-required': required || undefined, placeholder: value.length === 0 ? this.placeholder : undefined,
        value: this.text, disabled, readonly: this.max > 0 && value.length >= this.max,
        oninput: (event: Event) => {
          this.text = (event.target as HTMLInputElement).value;
          if (/[,、]/.test(this.text)) this.add(this.text);
        },
        onkeydown: (event: KeyboardEvent) => {
          if (event.isComposing) return;
          if (event.key === 'Enter' && this.text.trim()) {
            event.preventDefault();
            this.add(this.text);
          } else if (event.key === 'Backspace' && this.text === '' && value.length > 0) this.drop(value.at(-1)!);
        },
        onblur: () => this.text.trim() && this.add(this.text),
      })),
    ));
    const data = new FormData();
    if (name) for (const word of value) data.append(name, word);
    this.syncValue(data, required && value.length === 0, this.$('#input'));
  }
}

TlTagInput.define('tl-tag-input');

declare global {
  interface HTMLElementTagNameMap {
    'tl-tag-input': TlTagInput;
  }
}
