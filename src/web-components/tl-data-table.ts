import './tl-input';
import './tl-pagination';
import './tl-skeleton';
import { h, icon, patch, type Content } from './lib/render';
import { compareValues, isBlank, type Comparable } from './lib/values';
import { TlElement } from './tl-base';

// #region styles: DataTable
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-data-table {
  --_y: 0.625rem;

  display: flex;
  flex-direction: column;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-normal);
}

.tl-data-table[data-size='sm'] {
  --_y: 0.375rem;

  font-size: var(--tl-text-sm);
}

.tl-data-table[data-size='lg'] {
  --_y: 0.875rem;

  font-size: var(--tl-text-lg);
}

.tl-data-table__toolbar {
  max-width: 20rem;
}

.tl-data-table__scroller {
  overflow-x: auto;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
}

.tl-data-table__scroller:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-data-table__table {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}

/* 見た目からは隠し、読み上げには残す */
.tl-data-table__caption {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.tl-data-table__head {
  box-sizing: border-box;
  padding: 0.5rem var(--tl-space-4);
  border-bottom: var(--tl-border-width) solid var(--tl-border);
  background: var(--tl-surface-sunken);
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-medium);
  text-align: start;
  white-space: nowrap;
}

.tl-data-table__head[data-align='end'],
.tl-data-table__cell[data-align='end'] {
  text-align: end;
}

.tl-data-table__sort {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  box-sizing: border-box;
  min-width: var(--tl-target);
  min-height: var(--tl-target);
  margin: 0 -0.375rem;
  padding: 0.125rem 0.375rem;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.tl-data-table__sort:hover,
.tl-data-table__sort[data-active] {
  color: var(--tl-text);
}

.tl-data-table__sort:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-data-table__cell {
  box-sizing: border-box;
  padding: var(--_y) var(--tl-space-4);
  text-align: start;
  vertical-align: middle;
}

.tl-data-table__cell[data-nowrap] {
  white-space: nowrap;
}

.tl-data-table__row + .tl-data-table__row .tl-data-table__cell {
  border-top: var(--tl-border-width) solid var(--tl-border);
}

.tl-data-table__row:hover .tl-data-table__cell {
  background: color-mix(in srgb, var(--tl-accent) 6%, var(--tl-surface-sunken));
}

.tl-data-table[data-variant='striped'] .tl-data-table__row:nth-child(even) .tl-data-table__cell {
  background: var(--tl-surface-sunken);
}

.tl-data-table__empty {
  padding: var(--tl-space-6) var(--tl-space-4);
  color: var(--tl-text-muted);
  text-align: center;
}

.tl-data-table__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--tl-space-3);
  min-height: var(--tl-control-sm);
}

.tl-data-table__count {
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
}
`;
// #endregion

type Row = Record<string, any>;

export interface DataTableColumn {
  key: string;
  header: string;
  /** 並べ替えと検索に使う値（プロパティで渡すときだけ使える）。省略時は `row[key]`。 */
  value?: (row: any) => Comparable;
  /** セルの表示。文字か要素を返す（プロパティで渡すときだけ使える）。 */
  render?: (row: any) => Content;
  sortable?: boolean;
  align?: 'start' | 'end';
  width?: string;
  /** 折り返さない。番号や日付に使う。 */
  nowrap?: boolean;
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

const valueOf = (row: Row, column: DataTableColumn): Comparable => (column.value ? column.value(row) : row[column.key]);

/**
 * ```html
 * <tl-data-table caption="請求書" searchable page-size="5"
 *   columns='[{"key":"no","header":"番号","sortable":true},{"key":"client","header":"取引先"}]'
 *   rows='[{"no":"INV-001","client":"みどり商事"}]'></tl-data-table>
 * ```
 *
 * - データが多いときや、`render` などの関数を使うときは、プロパティで渡す
 * - `sort`：最初の並び。`{ key, direction }`
 * - イベント：`tl-sort`（`detail.sort`。並べ替えなしは `null`）、`tl-change`（`detail.page`）
 */
export class TlDataTable extends TlElement {
  static override props = {
    caption: '', searchable: false, searchPlaceholder: '検索', pageSize: 10, variant: 'line', size: 'md', loading: false,
    empty: '該当するデータがありません',
  };
  static override data = { columns: [], rows: [], sort: null };
  static override styles = `${styles}
:host { display: block; }`;

  declare caption: string;
  declare searchable: boolean;
  declare searchPlaceholder: string;
  /** 0 にするとページ分けをしない。 */
  declare pageSize: number;
  declare variant: 'line' | 'striped';
  declare size: 'sm' | 'md' | 'lg';
  declare loading: boolean;
  declare empty: string;
  declare columns: DataTableColumn[];
  declare rows: Row[];
  declare sort: SortState | null;
  private query = '';
  private page = 1;
  /** 見出しを押して変えた並び。`undefined` なら `sort` に従う。 */
  private chosen?: SortState | null;

  protected template() {
    return '<div class="tl-data-table" part="base"></div>';
  }

  private visible(sort: SortState | null): Row[] {
    const { columns, rows } = this;
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = words.length
      ? rows.filter((row) => {
          const text = columns.map((column) => String(valueOf(row, column) ?? '')).join('\n').toLowerCase();
          return words.every((word) => text.includes(word));
        })
      : rows;
    const column = sort && columns.find(({ key }) => key === sort.key);
    if (!column) return matched;
    const sign = sort.direction === 'asc' ? 1 : -1;
    return [...matched].sort((rowA, rowB) => {
      const [a, b] = [valueOf(rowA, column), valueOf(rowB, column)];
      // 空の値は、昇順でも降順でも末尾に集める
      if (isBlank(a) || isBlank(b)) return Number(isBlank(a)) - Number(isBlank(b));
      return sign * compareValues(a, b);
    });
  }

  /** 昇順 → 降順 → 元の並び、の順に切り替える。 */
  private toggleSort(key: string, sort: SortState | null) {
    this.chosen = sort?.key !== key ? { key, direction: 'asc' } : sort.direction === 'asc' ? { key, direction: 'desc' } : null;
    this.page = 1;
    this.redraw();
    this.emit('tl-sort', { sort: this.chosen });
  }

  private search(event: Event) {
    event.stopPropagation();
    const { value } = event.currentTarget as HTMLElementTagNameMap['tl-input'];
    if (value === this.query) return;
    this.query = value;
    this.page = 1;
    this.redraw();
  }

  protected update() {
    const { columns, caption, pageSize, loading, size } = this;
    const sort = this.chosen === undefined ? this.sort : this.chosen;
    const base = this.$('.tl-data-table');
    base.dataset.variant = this.variant;
    base.dataset.size = size;
    const visible = this.visible(sort);
    const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(visible.length / pageSize)) : 1;
    const page = Math.min(this.page, pageCount);
    const start = (page - 1) * pageSize;
    const shown = pageSize > 0 ? visible.slice(start, start + pageSize) : visible;
    const search = (event: Event) => this.search(event);
    patch(base, [
      this.searchable && h('div', { class: 'tl-data-table__toolbar' },
        h('tl-input', {
          type: 'search', size, clearable: true, 'aria-label': `${caption}を検索`, placeholder: this.searchPlaceholder,
          'ontl-input': search, 'ontl-change': search, 'ontl-clear': search,
        }, icon('search', { slot: 'leading' }))),
      // 横スクロールをキーボードでも動かせるようにする
      h('div', { class: 'tl-data-table__scroller', role: 'region', 'aria-label': caption, tabindex: 0 },
        h('table', { class: 'tl-data-table__table', 'aria-busy': loading || undefined },
          h('caption', { class: 'tl-data-table__caption' }, caption),
          h('thead', null, h('tr', null, columns.map((column) => {
            const direction = sort?.key === column.key ? sort.direction : undefined;
            return h('th', {
              key: column.key, scope: 'col', class: 'tl-data-table__head', 'data-align': column.align,
              style: column.width && `width: ${column.width}`,
              'aria-sort': column.sortable ? (direction ? `${direction}ending` : 'none') : undefined,
            }, column.sortable
              ? h('button', {
                  type: 'button', class: 'tl-data-table__sort', 'data-active': direction !== undefined,
                  onclick: () => this.toggleSort(column.key, sort),
                }, column.header, icon(direction === 'asc' ? 'arrow-up' : direction === 'desc' ? 'arrow-down' : 'sort'))
              : column.header);
          }))),
          h('tbody', null,
            loading
              ? Array.from({ length: Math.min(pageSize || 5, 5) }, () => h('tr', { class: 'tl-data-table__row' },
                  columns.map(() => h('td', { class: 'tl-data-table__cell' }, h('tl-skeleton')))))
              : shown.map((row) => h('tr', { class: 'tl-data-table__row' }, columns.map((column) =>
                  h('td', { class: 'tl-data-table__cell', 'data-align': column.align, 'data-nowrap': column.nowrap },
                    column.render ? column.render(row) : String(valueOf(row, column) ?? ''))))),
            !loading && shown.length === 0 && h('tr', { key: 'empty' },
              h('td', { class: 'tl-data-table__empty', colspan: columns.length }, this.empty))))),
      pageSize > 0 && !loading && h('div', { class: 'tl-data-table__footer' },
        h('span', { class: 'tl-data-table__count', role: 'status' },
          visible.length === 0 ? '0 件' : `${visible.length} 件中 ${start + 1}–${Math.min(start + pageSize, visible.length)} 件`),
        pageCount > 1 && h('tl-pagination', {
          size: 'sm', '.page': page, 'page-count': pageCount, label: `${caption}のページ送り`,
          'ontl-change': (event: CustomEvent) => {
            event.stopPropagation();
            this.page = event.detail.page;
            this.redraw();
            this.emit('tl-change', { page: this.page });
          },
        })),
    ]);
  }
}

TlDataTable.define('tl-data-table');

declare global {
  interface HTMLElementTagNameMap {
    'tl-data-table': TlDataTable;
  }
}
