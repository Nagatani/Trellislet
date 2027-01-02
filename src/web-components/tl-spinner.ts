import { icons, setAttribute, TlElement } from './tl-base';

// #region styles: Spinner
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-spinner {
  --_size: calc(1.5rem * var(--tl-text-scale));

  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--tl-space-2);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
}

.tl-spinner[data-size='sm'] {
  --_size: calc(1rem * var(--tl-text-scale));

  font-size: var(--tl-text-sm);
}

.tl-spinner[data-size='lg'] {
  --_size: calc(2.5rem * var(--tl-text-scale));

  font-size: var(--tl-text-lg);
}

.tl-spinner__ring {
  width: var(--_size);
  height: var(--_size);
  color: var(--tl-accent-text);
}

.tl-spinner__marks {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--_size) * 0.16);
  height: var(--_size);
}

.tl-spinner__mark {
  width: calc(var(--_size) * 0.28);
  height: calc(var(--_size) * 0.28);
  border-radius: var(--tl-radius-full);
  background: var(--tl-accent-text);
  animation: tl-spinner-pulse 1.1s infinite ease-in-out;
}

.tl-spinner[data-variant='bar'] .tl-spinner__mark {
  height: calc(var(--_size) * 0.9);
  border-radius: var(--tl-radius-sm);
}

.tl-spinner__mark:nth-child(2) {
  animation-delay: 0.16s;
}

.tl-spinner__mark:nth-child(3) {
  animation-delay: 0.32s;
}

/* 見た目からは隠し、読み上げには残す */
.tl-spinner__label:not([data-visible]) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@keyframes tl-spinner-pulse {
  0%,
  70%,
  100% {
    opacity: 0.25;
  }

  35% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tl-spinner__mark {
    animation-duration: 2.4s;
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-spinner__ring {
    color: CanvasText;
  }

  .tl-spinner__mark {
    background: CanvasText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/**
 * `<tl-spinner variant="dots" label="読み込み中" show-label></tl-spinner>`
 */
export class TlSpinner extends TlElement {
  static override props = {
    variant: 'ring',
    size: 'md',
    label: '読み込み中',
    showLabel: false,
  };
  static override styles = `${styles}
:host { display: inline-flex; }
.tl-spinner__ring svg { display: block; width: 100%; height: 100%; }`;

  declare variant: 'ring' | 'dots' | 'bar';
  declare size: 'sm' | 'md' | 'lg';
  declare label: string;
  declare showLabel: boolean;

  protected template() {
    return `
      <span class="tl-spinner" part="base" role="status">
        <span class="tl-spinner__ring">${icons.spinner}</span>
        <span class="tl-spinner__marks" aria-hidden="true">
          <i class="tl-spinner__mark"></i><i class="tl-spinner__mark"></i><i class="tl-spinner__mark"></i>
        </span>
        <span class="tl-spinner__label"></span>
      </span>`;
  }

  protected update() {
    const base = this.$('.tl-spinner');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    this.$('.tl-spinner__ring').hidden = this.variant !== 'ring';
    this.$('.tl-spinner__marks').hidden = this.variant === 'ring';
    this.$('.tl-spinner__label').textContent = this.label;
    setAttribute(this.$('.tl-spinner__label'), 'data-visible', this.showLabel);
  }
}

TlSpinner.define('tl-spinner');

declare global {
  interface HTMLElementTagNameMap {
    'tl-spinner': TlSpinner;
  }
}
