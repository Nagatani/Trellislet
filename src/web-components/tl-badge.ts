import { TlElement } from './tl-base';

// #region styles: Badge
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-badge {
  --_fill: var(--tl-inverse);
  --_on: var(--tl-on-inverse);
  --_soft: var(--tl-surface-sunken);
  --_text: var(--tl-text);

  display: inline-flex;
  align-items: center;
  gap: 0.375em;
  box-sizing: border-box;
  padding: 0.2em 0.6em;
  border: var(--tl-border-width) solid var(--tl-border-filled);
  border-radius: var(--tl-radius-full);
  background: var(--_soft);
  color: var(--_text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-xs);
  font-weight: var(--tl-weight-medium);
  line-height: var(--tl-leading-snug);
  white-space: nowrap;
}

.tl-badge[data-size='sm'] {
  padding: 0.1em 0.5em;
  font-size: var(--tl-text-2xs);
}

.tl-badge[data-size='lg'] {
  padding: 0.25em 0.75em;
  font-size: var(--tl-text-md);
}

.tl-badge[data-variant='accent'] {
  --_fill: var(--tl-accent);
  --_on: var(--tl-on-accent);
  --_soft: var(--tl-accent-soft);
  --_text: var(--tl-accent-text);
}

.tl-badge[data-variant='success'] {
  --_fill: var(--tl-success);
  --_on: var(--tl-on-success);
  --_soft: var(--tl-success-soft);
  --_text: var(--tl-success-text);
}

.tl-badge[data-variant='warning'] {
  --_fill: var(--tl-warning);
  --_on: var(--tl-on-warning);
  --_soft: var(--tl-warning-soft);
  --_text: var(--tl-warning-text);
}

.tl-badge[data-variant='danger'] {
  --_fill: var(--tl-danger);
  --_on: var(--tl-on-danger);
  --_soft: var(--tl-danger-soft);
  --_text: var(--tl-danger-text);
}

.tl-badge[data-variant='info'] {
  --_fill: var(--tl-info);
  --_on: var(--tl-on-info);
  --_soft: var(--tl-info-soft);
  --_text: var(--tl-info-text);
}

.tl-badge[data-appearance='solid'] {
  background: var(--_fill);
  color: var(--_on);
}

.tl-badge[data-appearance='outline'] {
  border-color: currentcolor;
  background: transparent;
}

.tl-badge__dot {
  flex: none;
  width: 0.5em;
  height: 0.5em;
  border-radius: var(--tl-radius-full);
  background: currentcolor;
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-badge__dot {
    background: CanvasText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/** `<tl-badge variant="success" dot>稼働中</tl-badge>` */
export class TlBadge extends TlElement {
  static override props = { variant: 'neutral', appearance: 'soft', size: 'md', dot: false };
  static override styles = `${styles}
:host { display: inline-flex; vertical-align: middle; }`;

  declare variant: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  declare appearance: 'soft' | 'solid' | 'outline';
  declare size: 'sm' | 'md' | 'lg';
  declare dot: boolean;

  protected template() {
    return '<span class="tl-badge" part="base"><span class="tl-badge__dot"></span><slot></slot></span>';
  }

  protected update() {
    const base = this.$('.tl-badge');
    base.dataset.variant = this.variant;
    base.dataset.appearance = this.appearance;
    base.dataset.size = this.size;
    this.$('.tl-badge__dot').hidden = !this.dot;
  }
}

TlBadge.define('tl-badge');

declare global {
  interface HTMLElementTagNameMap {
    'tl-badge': TlBadge;
  }
}
