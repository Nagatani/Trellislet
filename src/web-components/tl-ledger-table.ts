import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: LedgerTable
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-ledger-table {
  --_line: var(--tl-border-width) solid var(--tl-border);

  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-ledger-table[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-ledger-table[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-ledger-table__unit {
  margin: 0 0 var(--tl-space-1);
  color: var(--tl-text-muted);
  font-size: 0.875em;
  text-align: end;
}

.tl-ledger-table__scroll {
  overflow-x: auto;
}

.tl-ledger-table__scroll:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-ledger-table__table {
  width: 100%;
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-collapse: collapse;
  background: var(--tl-surface);
}

.tl-ledger-table__caption {
  padding-bottom: var(--tl-space-2);
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-weight: var(--tl-weight-bold);
  text-align: start;
}

/* 見た目からは隠し、読み上げには残す */
.tl-ledger-table__caption[data-hidden] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.tl-ledger-table__head,
.tl-ledger-table__cell {
  padding: 0.5em 0.75em;
  text-align: start;
  vertical-align: top;
}

.tl-ledger-table__head {
  border-bottom: var(--tl-border-width) solid var(--tl-border-strong);
  background: var(--tl-surface-sunken);
  font-weight: var(--tl-weight-bold);
  white-space: nowrap;
}

.tl-ledger-table__cell {
  border-bottom: var(--_line);
}

.tl-ledger-table__head[data-align='center'],
.tl-ledger-table__cell[data-align='center'] {
  text-align: center;
}

.tl-ledger-table__cell[data-align='number'] {
  font-variant-numeric: tabular-nums;
  text-align: end;
  white-space: nowrap;
}

.tl-ledger-table[data-variant='grid'] .tl-ledger-table__head,
.tl-ledger-table[data-variant='grid'] .tl-ledger-table__cell {
  border-inline-end: var(--_line);
}

.tl-ledger-table[data-variant='ruled'] .tl-ledger-table__table {
  border-inline: 0;
  border-block-width: max(2px, var(--tl-border-width));
}

.tl-ledger-table[data-variant='ruled'] .tl-ledger-table__head {
  background: transparent;
}

.tl-ledger-table[data-variant='striped'] .tl-ledger-table__cell {
  border-bottom-color: transparent;
}

.tl-ledger-table[data-variant='striped'] .tl-ledger-table__row:nth-child(even) .tl-ledger-table__cell {
  background: var(--tl-surface-sunken);
}

.tl-ledger-table__total .tl-ledger-table__cell {
  font-weight: var(--tl-weight-medium);
}

.tl-ledger-table__total:first-child .tl-ledger-table__cell {
  border-top: 3px double var(--tl-border-strong);
}

.tl-ledger-table__total[data-strong] .tl-ledger-table__cell {
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
  font-size: 1.125em;
  font-weight: var(--tl-weight-bold);
}
`;
// #endregion

export interface LedgerColumn {
  /** 行のどの値を出すか。 */
  id: string;
  header: Content;
  /** 表示を変える関数（プロパティで渡すときだけ使える）。省くと、数は桁を区切って出す。 */
  cell?: (row: any, index: number) => Content;
  align?: 'start' | 'center' | 'number';
  width?: string;
}

export interface LedgerTotal {
  label: Content;
  value: Content;
  /** 合計など、いちばん強く見せる行。 */
  strong?: boolean;
}

const show = (value: unknown, lang: string): Content =>
  typeof value === 'number' ? value.toLocaleString(lang) : value instanceof Node ? value : String(value ?? '');

/**
 * ```html
 * <tl-ledger-table caption="見積明細" unit="単位：円" numbered
 *   columns='[{"id":"name","header":"品名"},{"id":"amount","header":"金額","align":"number"}]'
 *   rows='[{"name":"ノートパソコン","amount":1782000}]'
 *   totals='[{"label":"合計","value":"1,960,200","strong":true}]'></tl-ledger-table>
 * ```
 *
 * 並べ替えや検索が要るなら `tl-data-table` を使う。
 */
export class TlLedgerTable extends TlElement {
  static override props = {
    caption: '', hideCaption: false, unit: '', variant: 'grid', size: 'md', numbered: false, minRows: 0, empty: '明細はありません',
  };
  static override data = { columns: [], rows: [], totals: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare caption: string;
  declare hideCaption: boolean;
  declare unit: string;
  declare variant: 'grid' | 'ruled' | 'striped';
  declare size: 'sm' | 'md' | 'lg';
  declare numbered: boolean;
  declare minRows: number;
  declare empty: string;
  declare columns: LedgerColumn[];
  declare rows: Array<Record<string, any>>;
  declare totals: LedgerTotal[];

  protected template() {
    return '<div class="tl-ledger-table" part="base"></div>';
  }

  protected update() {
    const { columns, rows, totals, numbered } = this;
    const base = this.$('.tl-ledger-table');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    const span = columns.length + (numbered ? 1 : 0);
    const blanks = Math.max(0, this.minRows - Math.max(rows.length, 1));
    patch(base, [
      this.unit && h('p', { class: 'tl-ledger-table__unit' }, this.unit),
      // 狭い画面では、フォーカスして矢印キーで横に動かす
      h('div', { class: 'tl-ledger-table__scroll', role: 'region', 'aria-label': this.caption, tabindex: 0 },
        h('table', { class: 'tl-ledger-table__table' },
          h('caption', { class: 'tl-ledger-table__caption', 'data-hidden': this.hideCaption }, this.caption),
          h('thead', null, h('tr', null,
            numbered && h('th', { scope: 'col', class: 'tl-ledger-table__head', 'data-align': 'center' }, 'No.'),
            columns.map((column) => h('th', {
              scope: 'col', class: 'tl-ledger-table__head',
              'data-align': column.align === 'number' ? 'center' : column.align,
              style: column.width && `width: ${column.width}; min-width: ${column.width}`,
            }, column.header)))),
          h('tbody', null,
            rows.map((row, index) => h('tr', { class: 'tl-ledger-table__row' },
              numbered && h('td', { class: 'tl-ledger-table__cell', 'data-align': 'center' }, index + 1),
              columns.map((column) => h('td', { class: 'tl-ledger-table__cell', 'data-align': column.align },
                column.cell ? column.cell(row, index) : show(row[column.id], this.locale))))),
            rows.length === 0 && h('tr', { class: 'tl-ledger-table__row' },
              h('td', { class: 'tl-ledger-table__cell', 'data-align': 'center', colspan: span }, this.empty)),
            Array.from({ length: blanks }, () => h('tr', { class: 'tl-ledger-table__row', 'aria-hidden': 'true' },
              Array.from({ length: span }, () => h('td', { class: 'tl-ledger-table__cell' }, '\u00a0'))))),
          totals.length > 0 && h('tfoot', null, totals.map((total) =>
            h('tr', { class: 'tl-ledger-table__total', 'data-strong': total.strong },
              h('th', { scope: 'row', class: 'tl-ledger-table__cell', 'data-align': 'number', colspan: Math.max(1, span - 1) }, total.label),
              h('td', { class: 'tl-ledger-table__cell', 'data-align': 'number' }, show(total.value, this.locale))))))),
    ]);
  }
}

TlLedgerTable.define('tl-ledger-table');

declare global {
  interface HTMLElementTagNameMap {
    'tl-ledger-table': TlLedgerTable;
  }
}
