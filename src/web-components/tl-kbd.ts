import { TlElement } from './tl-base';

// #region styles: Kbd
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-kbd {
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
  color: var(--tl-text-muted);
  font-family: var(--tl-font-mono);
  font-size: var(--tl-text-xs);
  line-height: var(--tl-leading-none);
  white-space: nowrap;
}

.tl-kbd[data-size='sm'] {
  font-size: var(--tl-text-2xs);
}

.tl-kbd[data-size='lg'] {
  font-size: var(--tl-text-md);
}

.tl-kbd__key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 1.75em;
  height: 1.75em;
  padding: 0 0.4em;
  border: var(--tl-border-width) solid var(--tl-border);
  border-bottom-width: calc(var(--tl-border-width) + 1px);
  border-radius: var(--tl-radius-sm);
  background: var(--tl-surface);
  color: var(--tl-text);
  font: inherit;
}

.tl-kbd__plus {
  opacity: 0.8;
}
`;
// #endregion

/**
 * `<tl-kbd keys="Ctrl+K"></tl-kbd>`。同時に押すキーは `+` でつなぐ。
 */
export class TlKbd extends TlElement {
  static override props = {
    keys: '',
    size: 'md',
  };
  static override styles = `${styles}
:host { display: inline-flex; }
:host { vertical-align: middle; }`;

  declare keys: string;
  declare size: 'sm' | 'md' | 'lg';

  protected template() {
    return `
      <span class="tl-kbd" part="base"></span>`;
  }

  protected update() {
    const base = this.$('.tl-kbd');
    base.dataset.size = this.size;
    const parts = this.keys.split('+').filter(Boolean).flatMap((key, index) => {
      const cap = document.createElement('kbd');
      cap.className = 'tl-kbd__key';
      cap.textContent = key.trim();
      if (index === 0) return [cap];
      const plus = document.createElement('span');
      plus.className = 'tl-kbd__plus';
      plus.textContent = '+';
      return [plus, cap];
    });
    base.replaceChildren(...parts);
  }
}

TlKbd.define('tl-kbd');

declare global {
  interface HTMLElementTagNameMap {
    'tl-kbd': TlKbd;
  }
}
