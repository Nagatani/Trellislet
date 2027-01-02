import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: ApprovalStamps
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-approval-stamps {
  --_cell: calc(5rem * var(--tl-text-scale));

  display: inline-flex;
  max-width: 100%;
  border: var(--tl-border-width) solid var(--tl-border-strong);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-snug);
}

.tl-approval-stamps[data-size='sm'] {
  --_cell: calc(4rem * var(--tl-text-scale));

  font-size: var(--tl-text-xs);
}

.tl-approval-stamps[data-size='lg'] {
  --_cell: calc(6.25rem * var(--tl-text-scale));

  font-size: var(--tl-text-md);
}

.tl-approval-stamps__heading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5em 0.4em;
  /* 縦書きなので、論理プロパティでは右にならない */
  border-right: var(--tl-border-width) solid var(--tl-border-strong);
  background: var(--tl-surface-sunken);
  font-weight: var(--tl-weight-medium);
  letter-spacing: 0.3em;
  writing-mode: vertical-rl;
}

.tl-approval-stamps__list {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-approval-stamps__slot {
  display: flex;
  flex-direction: column;
  width: var(--_cell);
}

.tl-approval-stamps__slot + .tl-approval-stamps__slot {
  border-inline-start: var(--tl-border-width) solid var(--tl-border-strong);
}

.tl-approval-stamps__role {
  padding: 0.25em;
  border-bottom: var(--tl-border-width) solid var(--tl-border-strong);
  background: var(--tl-surface-sunken);
  font-weight: var(--tl-weight-medium);
  text-align: center;
}

.tl-approval-stamps__space {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--_cell);
}

.tl-approval-stamps__stamp {
  --_ink: var(--tl-danger-text);

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: calc(var(--_cell) * 0.82);
  height: calc(var(--_cell) * 0.82);
  overflow: hidden;
  border: 2px solid var(--_ink);
  border-radius: 50%;
  color: var(--_ink);
  font-size: calc(var(--_cell) * 0.155);
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-tight);
  white-space: nowrap;
  transform: rotate(-4deg);
}

.tl-approval-stamps__slot:nth-child(even) .tl-approval-stamps__stamp {
  transform: rotate(3deg);
}

.tl-approval-stamps__date {
  align-self: stretch;
  margin-block: 0.15em;
  padding-block: 0.1em;
  border-block: 1px solid var(--_ink);
  font-size: 0.88em;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.tl-approval-stamps[data-variant='seal'] .tl-approval-stamps__stamp {
  width: calc(var(--_cell) * 0.6);
  height: calc(var(--_cell) * 0.6);
  font-family: 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif JP', serif;
  font-size: calc(var(--_cell) * 0.2);
  line-height: 1.1;
  writing-mode: vertical-rl;
}

.tl-approval-stamps__status {
  color: var(--tl-text-muted);
  text-align: center;
}

.tl-approval-stamps__slot[data-status='approved'] .tl-approval-stamps__status {
  color: var(--tl-success-text);
  font-weight: var(--tl-weight-bold);
}

.tl-approval-stamps__slot[data-status='rejected'] .tl-approval-stamps__status {
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-bold);
}

.tl-approval-stamps__by {
  display: block;
  color: var(--tl-text);
  font-size: 0.9em;
  font-weight: var(--tl-weight-regular);
}

/* 見た目からは隠し、読み上げには残す */
.tl-approval-stamps__reading {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media print {
  .tl-approval-stamps__stamp {
    print-color-adjust: exact;
  }
}
`;
// #endregion

export interface ApprovalSlot {
  /** 「部長」「担当」などの役職。 */
  role: Content;
  /** 印に入れる姓。 */
  name?: string;
  date?: string;
  status?: 'approved' | 'rejected' | 'pending' | 'skipped';
}

const STATUS = { approved: '承認', rejected: '差戻し', pending: '未承認', skipped: '省略' };

/**
 * ```html
 * <tl-approval-stamps heading="承認" slots='[{"role":"部長"},{"role":"担当","name":"佐藤","date":"26.4.1"}]'></tl-approval-stamps>
 * ```
 *
 * 実際の印影ではなく、承認の状態を示す飾り。`status` を省くと、`name` があれば承認になる。
 */
export class TlApprovalStamps extends TlElement {
  static override props = { variant: 'date', size: 'md', heading: '', label: '承認欄' };
  static override data = { slots: [] };
  static override styles = `${styles}
/* inline-block だと、置いた場所の行の高さが加わる */
:host { display: inline-flex; }`;

  declare variant: 'date' | 'seal' | 'text';
  declare size: 'sm' | 'md' | 'lg';
  declare heading: string;
  declare label: string;
  declare slots: ApprovalSlot[];

  protected template() {
    return '<div class="tl-approval-stamps" part="base"></div>';
  }

  protected update() {
    const { variant } = this;
    const base = this.$('.tl-approval-stamps');
    base.dataset.variant = variant;
    base.dataset.size = this.size;
    patch(base, [
      this.heading && h('span', { class: 'tl-approval-stamps__heading' }, this.heading),
      h('ul', { class: 'tl-approval-stamps__list', 'aria-label': this.label }, this.slots.map((slot) => {
        const { name, date } = slot;
        const status = slot.status ?? (name ? 'approved' : 'pending');
        const known = status !== 'pending';
        return h('li', { class: 'tl-approval-stamps__slot', 'data-status': status },
          h('span', { class: 'tl-approval-stamps__role' }, slot.role),
          h('span', { class: 'tl-approval-stamps__space' },
            variant !== 'text' && status === 'approved' && name
              ? [
                  h('span', { class: 'tl-approval-stamps__stamp', 'aria-hidden': 'true' },
                    variant === 'date' && [h('span', null, this.t(STATUS[status])), h('span', { class: 'tl-approval-stamps__date' }, date)],
                    h('span', null, name)),
                  h('span', { class: 'tl-approval-stamps__reading' }, `${this.t(STATUS[status])} ${name} ${date ?? ''}`),
                ]
              : h('span', { class: 'tl-approval-stamps__status' }, this.t(STATUS[status]),
                  known && name && h('span', { class: 'tl-approval-stamps__by' }, name),
                  known && date && h('span', { class: 'tl-approval-stamps__by' }, date))));
      })),
    ]);
  }
}

TlApprovalStamps.define('tl-approval-stamps');

declare global {
  interface HTMLElementTagNameMap {
    'tl-approval-stamps': TlApprovalStamps;
  }
}
