import { TlFormElement } from './tl-base';

// #region styles: Slider
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-slider {
  --_track: 0.375rem;
  --_thumb: calc(1.125rem * var(--tl-text-scale));
  --_fill: var(--tl-accent);
  --_rest: color-mix(in srgb, var(--tl-border-strong) 35%, transparent);

  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  box-sizing: border-box;
  width: 100%;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-slider[data-size='sm'] {
  --_track: 0.25rem;
  --_thumb: calc(0.875rem * var(--tl-text-scale));
}

.tl-slider[data-size='lg'] {
  --_track: 0.625rem;
  --_thumb: calc(1.5rem * var(--tl-text-scale));

  font-size: var(--tl-text-md);
}

.tl-slider[data-variant='neutral'] {
  --_fill: var(--tl-border-strong);
}

.tl-slider:has(.tl-slider__input:disabled) {
  opacity: 0.5;
}

.tl-slider__header {
  display: flex;
  justify-content: space-between;
  gap: var(--tl-space-3);
}

.tl-slider__label {
  font-weight: var(--tl-weight-medium);
}

.tl-slider__value {
  margin-inline-start: auto;
  color: var(--tl-text-muted);
  font-variant-numeric: tabular-nums;
}

.tl-slider__input {
  /* つまみの中心に合わせて塗りの終端を補正する */
  --_stop: calc(var(--_thumb) / 2 + (100% - var(--_thumb)) * var(--_ratio));

  box-sizing: border-box;
  width: 100%;
  height: var(--_thumb);
  margin: 0;
  background:
    linear-gradient(to right, var(--_fill) var(--_stop), var(--_rest) var(--_stop))
    center / 100% var(--_track) no-repeat;
  border-radius: var(--tl-radius-full);
  appearance: none;
  cursor: pointer;
}

.tl-slider__input:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 3px;
}

.tl-slider__input:disabled {
  cursor: not-allowed;
}

.tl-slider__input::-webkit-slider-thumb {
  box-sizing: border-box;
  width: var(--_thumb);
  height: var(--_thumb);
  border: 2px solid var(--_fill);
  border-radius: var(--tl-radius-full);
  background: var(--tl-surface);
  appearance: none;
}

.tl-slider__input::-moz-range-thumb {
  box-sizing: border-box;
  width: var(--_thumb);
  height: var(--_thumb);
  border: 2px solid var(--_fill);
  border-radius: var(--tl-radius-full);
  background: var(--tl-surface);
}
`;
// #endregion

/**
 * `<tl-slider label="音量" value="40" unit="%"></tl-slider>`
 *
 * イベント：`tl-input`（ドラッグ中）、`tl-change`（確定時）。`detail.value` は数値
 */
export class TlSlider extends TlFormElement {
  static override props = {
    value: 0,
    min: 0,
    max: 100,
    step: 1,
    label: '',
    unit: '',
    name: '',
    variant: 'accent',
    size: 'md',
    hideValue: false,
    disabled: false,
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare value: number;
  declare min: number;
  declare max: number;
  declare step: number;
  declare label: string;
  declare unit: string;
  declare name: string;
  declare variant: 'accent' | 'neutral';
  declare size: 'sm' | 'md' | 'lg';
  declare hideValue: boolean;
  private initial = 0;

  protected template() {
    return `
      <div class="tl-slider" part="base">
        <div class="tl-slider__header">
          <label class="tl-slider__label" for="input"></label>
          <output class="tl-slider__value" for="input"></output>
        </div>
        <input class="tl-slider__input" id="input" type="range" part="input">
      </div>`;
  }

  protected override setup() {
    this.initial = this.value;
    const input = this.$<HTMLInputElement>('input');
    input.addEventListener('input', () => {
      this.value = Number(input.value);
      this.emit('tl-input', { value: this.value });
    });
    input.addEventListener('change', () => this.emit('tl-change', { value: this.value }));
  }

  protected override reset() {
    this.value = this.initial;
  }

  protected update() {
    const { min, max } = this;
    const input = this.$<HTMLInputElement>('input');
    input.min = String(min);
    input.max = String(max);
    input.step = String(this.step);
    input.value = String(this.value);
    input.disabled = this.isDisabled;
    this.forwardAria(input);
    const current = Number(input.value); // 範囲と刻みに合わせてブラウザが丸めた値
    const text = `${current}${this.unit}`;
    input.setAttribute('aria-valuetext', text);

    const base = this.$('.tl-slider');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.style.setProperty('--_ratio', String(max > min ? (current - min) / (max - min) : 0));
    this.$('.tl-slider__header').hidden = !this.label && this.hideValue;
    this.$('.tl-slider__label').textContent = this.label;
    this.$('.tl-slider__value').textContent = text;
    this.$('.tl-slider__value').hidden = this.hideValue;
    this.syncForm(String(current), input);
  }
}

TlSlider.define('tl-slider');

declare global {
  interface HTMLElementTagNameMap {
    'tl-slider': TlSlider;
  }
}
