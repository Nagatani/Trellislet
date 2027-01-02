import { icons, setAttribute, TlElement } from './tl-base';

// #region styles: Stat
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-stat {
  display: grid;
  gap: var(--tl-space-1);
  align-content: start;
  box-sizing: border-box;
  min-width: 0;
  padding: var(--tl-space-4);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-stat[data-size='sm'] {
  padding: var(--tl-space-3);
  font-size: var(--tl-text-sm);
}

.tl-stat[data-size='lg'] {
  padding: var(--tl-space-5);
  font-size: var(--tl-text-lg);
}

.tl-stat[data-variant='plain'] {
  padding: 0;
  border-color: transparent;
  background: transparent;
}

.tl-stat[data-variant='band'] {
  border-top: 4px solid var(--tl-accent);
}

.tl-stat__label,
.tl-stat__value,
.tl-stat__detail {
  margin: 0;
}

.tl-stat__label {
  display: flex;
  align-items: center;
  gap: 0.4em;
  color: var(--tl-text-muted);
  font-size: 0.9375em;
}

.tl-stat__value {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: 2em;
  font-variant-numeric: tabular-nums;
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-tight);
}

.tl-stat__unit {
  margin-inline-start: 0.25em;
  font-size: 0.5em;
  font-weight: var(--tl-weight-medium);
}

.tl-stat__detail {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em 0.75em;
  font-size: 0.875em;
}

.tl-stat__change {
  display: inline-flex;
  align-items: center;
  gap: 0.3em;
  font-variant-numeric: tabular-nums;
  font-weight: var(--tl-weight-medium);
}

.tl-stat__change[data-tone='positive'] {
  color: var(--tl-success-text);
}

.tl-stat__change[data-tone='negative'] {
  color: var(--tl-danger-text);
}

.tl-stat__note {
  color: var(--tl-text-muted);
}
`;
// #endregion

const TREND_LABEL: Record<string, string> = { up: '増加', down: '減少', flat: '横ばい' };

/**
 * `<tl-stat label="売上高" value="1,284" unit="万円" change="+12.4%" trend="up"></tl-stat>`
 *
 * `tone`（positive / negative / neutral）を省くと、増加が緑、減少が赤になる。
 */
export class TlStat extends TlElement {
  static override props = {
    label: '',
    value: '',
    unit: '',
    change: '',
    trend: 'flat',
    tone: '',
    note: '',
    variant: 'outline',
    size: 'md',
  };
  static override styles = `${styles}
:host { display: block; }
[data-trend] { display: inline-flex; }`;

  declare label: string;
  declare value: string;
  declare unit: string;
  declare change: string;
  declare trend: 'up' | 'down' | 'flat';
  declare tone: '' | 'positive' | 'negative' | 'neutral';
  declare note: string;
  declare variant: 'outline' | 'plain' | 'band';
  declare size: 'sm' | 'md' | 'lg';

  protected template() {
    return `
      <div class="tl-stat" part="base">
        <p class="tl-stat__label"><slot name="icon"></slot><span id="label"></span></p>
        <p class="tl-stat__value" part="value"><span id="value"></span><span class="tl-stat__unit"></span></p>
        <p class="tl-stat__detail">
          <span class="tl-stat__change">
            <span data-trend="up" role="img">${icons.trendUp}</span>
            <span data-trend="down" role="img">${icons.trendDown}</span>
            <span data-trend="flat" role="img">${icons.minus()}</span>
            <span id="change"></span>
          </span>
          <span class="tl-stat__note"></span>
        </p>
      </div>`;
  }

  protected update() {
    const base = this.$('.tl-stat');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    this.$('#label').textContent = this.label;
    this.$('#value').textContent = this.value;
    this.$('.tl-stat__unit').textContent = this.unit;
    this.$('.tl-stat__unit').hidden = !this.unit;
    this.$('#change').textContent = this.change;
    this.$('.tl-stat__note').textContent = this.note;
    this.$('.tl-stat__note').hidden = !this.note;
    this.$('.tl-stat__detail').hidden = !this.change && !this.note;
    const change = this.$('.tl-stat__change');
    change.hidden = !this.change;
    setAttribute(change, 'data-tone', this.tone || { up: 'positive', down: 'negative', flat: 'neutral' }[this.trend]);
    for (const mark of change.querySelectorAll<HTMLElement>('[data-trend]')) {
      mark.hidden = mark.dataset.trend !== this.trend;
      mark.setAttribute('aria-label', this.t(TREND_LABEL[mark.dataset.trend!]!));
    }
  }
}

TlStat.define('tl-stat');

declare global {
  interface HTMLElementTagNameMap {
    'tl-stat': TlStat;
  }
}
