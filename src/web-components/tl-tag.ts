import { icons, setAttribute, TlElement } from './tl-base';

// #region styles: Tag
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  box-sizing: border-box;
  min-height: calc(1.625rem * var(--tl-text-scale));
  padding: 0 0.625rem;
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-sm);
  background: var(--tl-surface-sunken);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: 1.2;
}

.tl-tag[data-size='sm'] {
  min-height: calc(1.375rem * var(--tl-text-scale));
  padding: 0 0.5rem;
  font-size: var(--tl-text-xs);
}

.tl-tag[data-size='lg'] {
  min-height: calc(2rem * var(--tl-text-scale));
  padding: 0 0.75rem;
  font-size: var(--tl-text-md);
}

.tl-tag[data-variant='accent'] {
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
}

.tl-tag[data-variant='outline'] {
  border-color: var(--tl-border-strong);
  background: transparent;
}

.tl-tag[data-disabled] {
  opacity: var(--tl-disabled-opacity);
}

/* タッチでは、上下に並んだ × の範囲が重ならない高さにする（通常は 0 になり、変わらない） */
.tl-tag:has(.tl-tag__remove) {
  min-height: max(1.375rem * var(--tl-text-scale), (var(--tl-target) - 1.5rem) * 2);
}

.tl-tag:not([data-size='sm']):has(.tl-tag__remove) {
  min-height: max(1.625rem * var(--tl-text-scale), (var(--tl-target) - 1.5rem) * 2);
}

.tl-tag[data-size='lg']:has(.tl-tag__remove) {
  min-height: max(2rem * var(--tl-text-scale), (var(--tl-target) - 1.5rem) * 2);
}

.tl-tag__remove {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 1.5em;
  height: 1.5em;
  margin: 0 -0.375rem 0 0;
  padding: 0;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.tl-tag__remove::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100%, var(--tl-target));
  height: max(100%, var(--tl-target));
  transform: translate(-50%, -50%);
}

.tl-tag__remove:hover:not(:disabled) {
  background: var(--tl-inverse);
  color: var(--tl-on-inverse);
}

.tl-tag__remove:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-tag__remove:disabled {
  cursor: not-allowed;
}
`;
// #endregion

/**
 * `<tl-tag removable>デザイン</tl-tag>`
 *
 * - スロット：既定（文字）、`icon`
 * - イベント：`tl-remove`。削除ボタンを押すと届き、`preventDefault()` しなければ要素が消える
 */
export class TlTag extends TlElement {
  static override props = { variant: 'neutral', size: 'md', removable: false, disabled: false, removeLabel: '' };
  static override styles = `${styles}
:host { display: inline-flex; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare variant: 'neutral' | 'accent' | 'outline';
  declare size: 'sm' | 'md' | 'lg';
  declare removable: boolean;
  declare disabled: boolean;
  declare removeLabel: string;

  protected template() {
    return `<span class="tl-tag" part="base"><slot name="icon"></slot><slot></slot><button class="tl-tag__remove" type="button">${icons.close}</button></span>`;
  }

  protected override setup() {
    this.root.addEventListener('slotchange', () => this.update());
    this.$('button').addEventListener('click', () => {
      if (this.emit('tl-remove')) this.remove();
    });
  }

  protected update() {
    const base = this.$('.tl-tag');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    setAttribute(base, 'data-disabled', this.disabled);
    const button = this.$<HTMLButtonElement>('button');
    button.hidden = !this.removable;
    button.disabled = this.disabled;
    button.setAttribute('aria-label', this.removeLabel || this.t('{name}を削除', { name: this.textContent?.trim() ?? '' }));
  }
}

TlTag.define('tl-tag');

declare global {
  interface HTMLElementTagNameMap {
    'tl-tag': TlTag;
  }
}
