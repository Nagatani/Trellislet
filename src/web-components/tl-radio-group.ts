import { readOptions, type ElementOption } from './lib/options';
import { h, patch } from './lib/render';
import { setAttribute, TlFormElement } from './tl-base';

// #region styles: RadioGroup
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-radio-group {
  /* タッチでは行を高くする。通常は 0 */
  --_grow: calc((var(--tl-target) - 1.5rem) * 0.6);
  --_dot: calc(1.125rem * var(--tl-text-scale));

  box-sizing: border-box;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-radio-group[data-size='sm'] {
  --_dot: calc(1rem * var(--tl-text-scale));

  font-size: var(--tl-text-sm);
}

.tl-radio-group[data-size='lg'] {
  --_dot: calc(1.375rem * var(--tl-text-scale));

  font-size: var(--tl-text-lg);
}

.tl-radio-group__legend {
  margin: 0 0 var(--tl-space-2);
  padding: 0;
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-medium);
}

.tl-radio-group__description,
.tl-radio-group__error {
  margin: 0 0 var(--tl-space-2);
  font-size: var(--tl-text-sm);
}

.tl-radio-group__error {
  margin: var(--tl-space-2) 0 0;
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-medium);
}

.tl-radio-group__description,
.tl-radio-group__note {
  color: var(--tl-text-muted);
}

.tl-radio-group__options {
  display: flex;
  flex-direction: column;
  gap: var(--tl-space-2);
}

.tl-radio-group[data-orientation='horizontal'] .tl-radio-group__options {
  flex-flow: row wrap;
  gap: var(--tl-space-3) var(--tl-space-5);
}

.tl-radio-group__option {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  box-sizing: border-box;
}

.tl-radio-group__option:has(.tl-radio-group__input:disabled) {
  opacity: var(--tl-disabled-opacity);
}

.tl-radio-group[data-variant='card'] .tl-radio-group__option {
  --_grow: calc((var(--tl-target) - 1.5rem) * 0.1);

  padding: var(--tl-space-3) var(--tl-space-4);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
}

.tl-radio-group[data-variant='card'][data-orientation='horizontal'] .tl-radio-group__options {
  gap: var(--tl-space-3);
}

.tl-radio-group[data-variant='card'][data-orientation='horizontal'] .tl-radio-group__option {
  flex: 1 1 11rem;
}

.tl-radio-group[data-variant='card'] .tl-radio-group__option:has(.tl-radio-group__input:checked) {
  border-color: var(--tl-accent);
  background: var(--tl-accent-soft);
}

.tl-radio-group__input {
  box-sizing: border-box;
  width: var(--_dot);
  height: var(--_dot);
  margin: calc((1.5em - var(--_dot)) / 2 + var(--_grow)) 0;
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: 50%;
  background: var(--tl-surface);
  font-size: inherit;
  appearance: none;
  cursor: pointer;
}

.tl-radio-group__input:checked {
  border: calc(var(--_dot) * 0.3) solid var(--tl-accent);
  background: var(--tl-on-accent);
}

.tl-radio-group__input:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-radio-group__label {
  /* 間隔はラベル側の余白で取り、押しても反応しない隙間を作らない */
  padding-block: var(--_grow);
  padding-inline-start: 0.625rem;
  cursor: pointer;
}

/* 記号の列も含めて、行のどこを押しても反応させる */
.tl-radio-group__label::after {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: calc(1.5em + var(--_grow) * 2);
}

.tl-radio-group[data-variant='card'] .tl-radio-group__label::after {
  inset: 0;
  height: auto;
}

.tl-radio-group__option:has(.tl-radio-group__input:disabled) .tl-radio-group__label,
.tl-radio-group__input:disabled {
  cursor: not-allowed;
}

.tl-radio-group__note {
  grid-column: 2;
  padding-inline-start: 0.625rem;
  font-size: var(--tl-text-sm);
}
`;
// #endregion

/**
 * ```html
 * <tl-radio-group label="プラン" name="plan" value="team">
 *   <option value="free">フリー</option>
 *   <option value="team" data-description="10 人まで">チーム</option>
 * </tl-radio-group>
 * ```
 *
 * - 選択肢は `<option>` か、`options`（`[{ value, label, description, disabled }]`）で渡す
 * - イベント：`tl-change`（`detail.value`）
 */
export class TlRadioGroup extends TlFormElement {
  static override props = {
    value: '', label: '', description: '', error: '', name: '', variant: 'plain', size: 'md',
    orientation: 'vertical', disabled: false, required: false,
  };
  static override data = { options: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: string;
  declare label: string;
  declare description: string;
  declare error: string;
  declare name: string;
  declare variant: 'plain' | 'card';
  declare size: 'sm' | 'md' | 'lg';
  declare orientation: 'vertical' | 'horizontal';
  declare required: boolean;
  declare options: ElementOption[];
  private initial = '';

  protected template() {
    return '<fieldset class="tl-radio-group" part="base" role="radiogroup"></fieldset>';
  }

  protected override setup() {
    this.initial = this.value;
    this.watchChildren();
  }

  protected override reset() {
    this.value = this.initial;
  }

  protected update() {
    const { value, label, description, error, required } = this;
    const base = this.$<HTMLFieldSetElement>('.tl-radio-group');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.dataset.orientation = this.orientation;
    base.disabled = this.isDisabled;
    this.forwardAria(base);
    setAttribute(base, 'aria-invalid', error && 'true');
    setAttribute(base, 'aria-required', required && 'true');
    setAttribute(base, 'aria-describedby', [error && 'error', description && 'description'].filter(Boolean).join(' '));
    patch(base, [
      label && h('legend', { class: 'tl-radio-group__legend' }, label),
      description && h('p', { class: 'tl-radio-group__description', id: 'description' }, description),
      h('div', { class: 'tl-radio-group__options' }, readOptions(this, this.options).map((option, index) =>
        h('div', { key: option.value, class: 'tl-radio-group__option' },
          h('input', {
            id: `option-${index}`, type: 'radio', class: 'tl-radio-group__input', name: 'option', value: option.value,
            checked: option.value === value, disabled: option.disabled,
            'aria-describedby': option.description ? `note-${index}` : undefined,
            onchange: () => {
              this.value = option.value;
              this.emit('tl-change', { value: option.value });
            },
          }),
          h('label', { class: 'tl-radio-group__label', for: `option-${index}` }, option.label),
          option.description && h('span', { class: 'tl-radio-group__note', id: `note-${index}` }, option.description)))),
      error && h('p', { class: 'tl-radio-group__error', id: 'error' }, error),
    ]);
    this.syncValue(value || null, required && !value, this.root.querySelector<HTMLElement>('input') ?? base);
  }
}

TlRadioGroup.define('tl-radio-group');

declare global {
  interface HTMLElementTagNameMap {
    'tl-radio-group': TlRadioGroup;
  }
}
