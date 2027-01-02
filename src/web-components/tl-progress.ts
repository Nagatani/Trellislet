import { setAttribute, TlElement } from './tl-base';

// #region styles: ProgressBar
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-progress-bar {
  --_fill: var(--tl-accent);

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

.tl-progress-bar[data-variant='success'] {
  --_fill: var(--tl-success);
}

.tl-progress-bar[data-variant='warning'] {
  --_fill: var(--tl-warning);
}

.tl-progress-bar[data-variant='danger'] {
  --_fill: var(--tl-danger);
}

.tl-progress-bar[data-variant='info'] {
  --_fill: var(--tl-info);
}

.tl-progress-bar__header {
  display: flex;
  justify-content: space-between;
  gap: var(--tl-space-3);
}

.tl-progress-bar__label {
  font-weight: var(--tl-weight-medium);
}

.tl-progress-bar__value {
  margin-inline-start: auto;
  color: var(--tl-text-muted);
  font-variant-numeric: tabular-nums;
}

.tl-progress-bar__track {
  box-sizing: border-box;
  width: 100%;
  height: 0.5rem;
  overflow: hidden;
  border-radius: var(--tl-radius-full);
  background: color-mix(in srgb, var(--tl-border-strong) 25%, transparent);
}

.tl-progress-bar[data-size='sm'] .tl-progress-bar__track {
  height: 0.25rem;
}

.tl-progress-bar[data-size='lg'] .tl-progress-bar__track {
  height: 0.875rem;
}

.tl-progress-bar__bar {
  width: calc(var(--_ratio) * 100%);
  height: 100%;
  border-radius: inherit;
  background: var(--_fill);
  transition: width var(--tl-duration) var(--tl-ease);
}

.tl-progress-bar[data-indeterminate] .tl-progress-bar__bar {
  width: 40%;
  animation: tl-progress-slide 1.3s ease-in-out infinite;
}

/* 動きを減らす設定では、移動させずに全幅を明滅させる */
@media (prefers-reduced-motion: reduce) {
  .tl-progress-bar[data-indeterminate] .tl-progress-bar__bar {
    width: 100%;
    animation: tl-progress-pulse 2.4s ease-in-out infinite;
  }
}

@keyframes tl-progress-slide {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(250%);
  }
}

@keyframes tl-progress-pulse {
  50% {
    opacity: 0.4;
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-progress-bar__track {
    outline: 1px solid CanvasText;
  }

  .tl-progress-bar__bar {
    background: Highlight;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/** `<tl-progress label="アップロード" value="40" show-value></tl-progress>`。value を省くと終わりの分からない表示になる。 */
export class TlProgress extends TlElement {
  static override props = {
    value: Number.NaN,
    max: 100,
    label: '',
    showValue: false,
    variant: 'accent',
    size: 'md',
  };
  static override styles = `${styles}
:host { display: block; }`;

  /** 未指定のときは NaN。 */
  declare value: number;
  declare max: number;
  declare label: string;
  declare showValue: boolean;
  declare variant: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  declare size: 'sm' | 'md' | 'lg';

  protected template() {
    return `
      <div class="tl-progress-bar" part="base">
        <div class="tl-progress-bar__header">
          <span class="tl-progress-bar__label" id="label"></span>
          <span class="tl-progress-bar__value"></span>
        </div>
        <div class="tl-progress-bar__track" part="track" role="progressbar" aria-valuemin="0">
          <div class="tl-progress-bar__bar" part="bar"></div>
        </div>
      </div>`;
  }

  protected update() {
    const { max } = this;
    const known = !Number.isNaN(this.value);
    const current = Math.min(max, Math.max(0, known ? this.value : 0));
    const ratio = max > 0 ? current / max : 0;
    const text = `${Math.round(ratio * 100)}%`;

    const base = this.$('.tl-progress-bar');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    setAttribute(base, 'data-indeterminate', !known);
    base.style.setProperty('--_ratio', String(ratio));

    const showValue = this.showValue && known;
    this.$('.tl-progress-bar__header').hidden = !this.label && !showValue;
    this.$('.tl-progress-bar__label').textContent = this.label;
    this.$('.tl-progress-bar__value').textContent = text;
    this.$('.tl-progress-bar__value').hidden = !showValue;

    const track = this.$('[role="progressbar"]');
    this.forwardAria(track);
    setAttribute(track, 'aria-labelledby', this.label && 'label');
    track.setAttribute('aria-valuemax', String(max));
    setAttribute(track, 'aria-valuenow', known ? current : null);
    setAttribute(track, 'aria-valuetext', known ? text : null);
  }
}

TlProgress.define('tl-progress');

declare global {
  interface HTMLElementTagNameMap {
    'tl-progress': TlProgress;
  }
}
