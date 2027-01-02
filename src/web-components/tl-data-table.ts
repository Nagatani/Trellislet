import './tl-checkbox';
import './tl-input';
import './tl-pagination';
import './tl-popover';
import './tl-skeleton';
import { button, h, icon, patch, type Attributes, type Content } from './lib/render';
import { compareValues, isBlank, type Comparable } from './lib/values';
import { TlElement } from './tl-base';

// #region styles: DataTable, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-data-table {
  --_y: 0.625rem;
  --_check: calc(var(--tl-space-4) + 1rem * var(--tl-text-scale));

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
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tl-space-3);
}

.tl-data-table__toolbar > :first-child:not(.tl-data-table__columns) {
  flex: 0 1 20rem;
  min-width: 0;
}

.tl-data-table__columns {
  margin-inline-start: auto;
}

.tl-data-table__picker {
  display: grid;
  gap: var(--tl-space-2);
}

/* 選んでいなくても場所を取り、選んだときに表が動かないようにする */
.tl-data-table__selection {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tl-space-2);
  min-height: var(--tl-control-sm);
}

.tl-data-table__selection:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-data-table__actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--tl-space-2);
  margin-inline-start: auto;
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

.tl-data-table__cell[data-sticky] {
  background: var(--tl-surface);
}

.tl-data-table__head[data-check],
.tl-data-table__cell[data-check] {
  width: var(--_check);
  padding-inline-end: 0;
}

/* 行内の要素のままだと、文字の基準線に合わせて上へずれる */
.tl-data-table__head[data-check] > *,
.tl-data-table__cell[data-check] > * {
  display: flex;
}

.tl-data-table__scroller[data-waiting] .tl-data-table__row {
  opacity: 0.6;
}

/* 罫線は重ねて動かすと消えるので、影で描く */
.tl-data-table__scroller[data-sticky-head] .tl-data-table__head {
  position: sticky;
  z-index: 2;
  top: 0;
  box-shadow: inset 0 calc(-1 * var(--tl-border-width)) var(--tl-border);
}

.tl-data-table__head[data-sticky],
.tl-data-table__cell[data-sticky] {
  position: sticky;
  z-index: 1;
  inset-inline-start: 0;
}

.tl-data-table__head[data-check] + .tl-data-table__head[data-sticky],
.tl-data-table__cell[data-check] + .tl-data-table__cell[data-sticky] {
  inset-inline-start: var(--_check);
}

.tl-data-table__head[data-sticky],
.tl-data-table__scroller[data-sticky-head] .tl-data-table__head[data-sticky] {
  z-index: 3;
}

.tl-data-table__row:hover .tl-data-table__cell {
  background: color-mix(in srgb, var(--tl-accent) 6%, var(--tl-surface-sunken));
}

.tl-data-table[data-variant='striped'] .tl-data-table__row:nth-child(even) .tl-data-table__cell {
  background: var(--tl-surface-sunken);
}

/* チェックボックスも付くので、色だけでは示していない */
.tl-data-table[data-variant] .tl-data-table__row[data-selected] .tl-data-table__cell {
  background: var(--tl-accent-soft);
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

.tl-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: var(--tl-target);
  min-height: var(--tl-control-md);
  margin: 0;
  padding: 0 0.875rem;
  border: var(--tl-border-width) solid transparent;
  border-radius: var(--tl-radius-md);
  background: transparent;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  font-weight: var(--tl-weight-medium);
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--tl-duration-fast),
    border-color var(--tl-duration-fast),
    box-shadow var(--tl-duration-fast),
    transform var(--tl-duration-fast);
}

.tl-button:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-button[data-size='sm'] {
  min-height: var(--tl-control-sm);
  padding: 0 0.625rem;
  font-size: var(--tl-text-sm);
}

.tl-button[data-size='lg'] {
  min-height: var(--tl-control-lg);
  padding: 0 1.25rem;
  font-size: var(--tl-text-lg);
}

.tl-button[data-full-width] {
  width: 100%;
}

.tl-button[data-icon-only] {
  flex: none;
  width: var(--tl-control-md);
  padding: 0;
  font-size: calc(1.125rem * var(--tl-text-scale));
}

.tl-button[data-icon-only][data-size='sm'] {
  width: var(--tl-control-sm);
  font-size: var(--tl-text-lg);
}

.tl-button[data-icon-only][data-size='lg'] {
  width: var(--tl-control-lg);
  font-size: calc(1.375rem * var(--tl-text-scale));
}

.tl-button[data-variant='primary'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-accent);
  color: var(--tl-on-accent);
  box-shadow: var(--tl-shadow-control);
}

.tl-button[data-variant='secondary'] {
  background: var(--tl-surface-sunken);
}

.tl-button[data-variant='outline'] {
  border-color: var(--tl-border-strong);
  background: var(--tl-surface);
  box-shadow: var(--tl-shadow-control);
}

.tl-button[data-variant='danger'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-danger);
  color: var(--tl-on-danger);
  box-shadow: var(--tl-shadow-control);
}

@media (hover: hover) {
  .tl-button[data-variant='primary']:hover {
    background: var(--tl-accent-hover);
  }

  .tl-button[data-variant='danger']:hover {
    background: var(--tl-danger-hover);
  }

  .tl-button[data-variant='secondary']:hover,
  .tl-button[data-variant='outline']:hover,
  .tl-button[data-variant='ghost']:hover {
    background: var(--tl-accent-soft);
  }
}

.tl-button:active:not(:disabled):not([data-loading]) {
  transform: translate(var(--tl-press), var(--tl-press));
}

.tl-button[data-variant='primary']:active,
.tl-button[data-variant='outline']:active,
.tl-button[data-variant='danger']:active {
  box-shadow: var(--tl-shadow-control-active);
}

/* 切り替えボタンのオン。色だけに頼らないよう、枠も太くする */
.tl-button[data-variant='secondary'][aria-pressed='true'],
.tl-button[data-variant='outline'][aria-pressed='true'],
.tl-button[data-variant='ghost'][aria-pressed='true'] {
  border-color: var(--tl-accent);
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
  box-shadow: inset 0 0 0 1px var(--tl-accent);
}

/* 背景色と影が消える表示でも、オンだと分かるようにする */
@media (forced-colors: active) {
  .tl-button[aria-pressed='true'] {
    outline: 2px solid Highlight;
    outline-offset: -1px;
  }
}

.tl-button:disabled {
  opacity: var(--tl-disabled-opacity);
  box-shadow: none;
  cursor: not-allowed;
}

.tl-button[data-loading] {
  cursor: progress;
}

.tl-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--tl-space-2);
}

.tl-button[data-loading] .tl-button__content {
  opacity: 0;
}

.tl-button__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.15em;
}

.tl-button__spinner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25em;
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
  /** `column-picker` を付けたとき、隠せないようにする。 */
  required?: boolean;
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

export type RowKey = string | number;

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
 * - イベント：`tl-sort`（`detail.sort`。並べ替えなしは `null`）、`tl-change`（`detail.page`）、`tl-selection`（`detail.selected`、`detail.previous`）、`tl-query`（`detail` は `{ page, sort, query }`）、`tl-columns`（`detail.hidden`）
 * - 行の選択：`selectable` を付け、行を見分ける項目を `row-key`（既定は `id`）で示す。`selected` は選んだ行のキーの配列。選んだ行への操作は、スロット `actions` に置く
 * - サーバー側の処理：`remote` を付け、`rows` に今のページの行だけ、`total` に総数を渡す。`tl-query` を受け取ったら、読み直して `rows` を入れ替える。そのあいだは `loading` を付ける。条件に合うものすべてを選ぶと、`selected` は `'all'` になる
 * - `column-picker`：表示する列を選ぶボタンを付ける。隠した列は `hiddenColumns`
 * - `max-height`：表の高さの上限。超えると表の中で縦に動き、見出しは上に残る。`sticky-first-column`：横に動かしても先頭の列を残す
 */
export class TlDataTable extends TlElement {
  static override props = {
    caption: '', searchable: false, searchPlaceholder: '検索', pageSize: 10, variant: 'line', size: 'md', loading: false,
    empty: '該当するデータがありません', selectable: false, rowKey: 'id', remote: false, total: 0, columnPicker: false, maxHeight: '', stickyFirstColumn: false,
  };
  static override data = { columns: [], rows: [], sort: null, selected: [], hiddenColumns: [] };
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
  declare selectable: boolean;
  declare rowKey: string;
  declare remote: boolean;
  declare total: number;
  declare columnPicker: boolean;
  declare maxHeight: string;
  declare stickyFirstColumn: boolean;
  declare selected: RowKey[] | 'all';
  declare hiddenColumns: string[];
  private query = '';
  private page = 1;
  /** 見出しを押して変えた並び。`undefined` なら `sort` に従う。 */
  private chosen?: SortState | null;

  protected template() {
    return '<div class="tl-data-table" part="base"></div>';
  }

  private visible(sort: SortState | null): Row[] {
    const { columns, rows } = this; // 隠した列も、検索と並べ替えの対象にする
    if (this.remote) return rows;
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
      return sign * compareValues(a, b, this.locale);
    });
  }

  /** 昇順 → 降順 → 元の並び、の順に切り替える。 */
  private toggleSort(key: string, sort: SortState | null) {
    this.chosen = sort?.key !== key ? { key, direction: 'asc' } : sort.direction === 'asc' ? { key, direction: 'desc' } : null;
    this.page = 1;
    this.redraw();
    this.emit('tl-sort', { sort: this.chosen });
    this.request();
  }

  /** 条件が変わったことを知らせる。`remote` でなくても、利用の記録などに使える。 */
  private request() {
    this.emit('tl-query', { page: this.page, sort: this.chosen === undefined ? this.sort : this.chosen, query: this.query });
  }

  private select(next: RowKey[] | 'all', focusBar = false) {
    const previous = this.selected;
    this.selected = next;
    this.emit('tl-selection', { selected: next, previous });
    // 押したボタンが消えるので、フォーカスを帯に移して、続きから操作できるようにする
    if (focusBar) this.$('.tl-data-table__selection').focus();
  }

  private search(event: Event) {
    event.stopPropagation();
    const { value } = event.currentTarget as HTMLElementTagNameMap['tl-input'];
    if (value === this.query) return;
    this.query = value;
    this.page = 1;
    this.redraw();
    this.request();
  }

  protected update() {
    const { caption, pageSize, size, remote, selectable, selected, hiddenColumns } = this;
    const columns = this.columnPicker ? this.columns.filter(({ key }) => !hiddenColumns.includes(key)) : this.columns;
    const sort = this.chosen === undefined ? this.sort : this.chosen;
    const base = this.$('.tl-data-table');
    base.dataset.variant = this.variant;
    base.dataset.size = size;
    const visible = this.visible(sort);
    const total = remote ? this.total : visible.length;
    const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
    const page = Math.min(this.page, pageCount);
    const start = (page - 1) * pageSize;
    const shown = pageSize > 0 && !remote ? visible.slice(start, start + pageSize) : visible;
    // サーバーから次のページを待つ間は、前の行を残す。フォーカスと高さが失われないようにするため
    const waiting = this.loading && remote && shown.length > 0;
    const loading = this.loading && !waiting;
    const search = (event: Event) => this.search(event);

    const all = selected === 'all';
    const keyOf = (row: Row) => row[this.rowKey] as RowKey;
    const chosenKeys = new Set(all ? [] : selected);
    const isChosen = (row: Row) => all || chosenKeys.has(keyOf(row));
    const onPage = shown.filter(isChosen).length;
    const count = all ? total : selected.length;
    const hasMore = shown.length > 0 && onPage === shown.length && !all && (remote ? total > shown.length : visible.some((row) => !isChosen(row)));
    const toggleRows = (targets: Row[], on: boolean) => {
      const keys = targets.map(keyOf);
      const next = new Set(chosenKeys);
      for (const key of keys) next[on ? 'add' : 'delete'](key);
      this.select([...next]);
    };
    const check = (attrs: Attributes, onchange: (on: boolean) => void, ...label: string[]) => h('tl-checkbox', {
      size: 'sm', ...attrs,
      'ontl-change': (event: CustomEvent) => {
        event.stopPropagation();
        onchange(event.detail.checked);
      },
    }, ...label);
    const sticky = this.stickyFirstColumn;
    const stop = (event: Event) => event.stopPropagation();
    patch(base, [
      (this.searchable || this.columnPicker) && h('div', { class: 'tl-data-table__toolbar' },
        this.searchable && h('tl-input', {
          type: 'search', size, clearable: true, 'aria-label': this.t('{caption}を検索', { caption }), placeholder: this.searchPlaceholder,
          'ontl-input': search, 'ontl-change': search, 'ontl-clear': search,
        }, icon('search', { slot: 'leading' })),
        this.columnPicker && h('span', { class: 'tl-data-table__columns' },
          h('tl-popover', { label: this.t('表示する列'), size, 'ontl-open': stop, 'ontl-close': stop },
            h('div', { class: 'tl-data-table__picker', role: 'group', 'aria-label': this.t('表示する列') }, this.columns.map(({ key, header, required }, index) =>
              h('div', { key },
                check({ '.checked': !hiddenColumns.includes(key), disabled: required || index === 0 }, (on) => {
                  this.hiddenColumns = on ? hiddenColumns.filter((item) => item !== key) : [...hiddenColumns, key];
                  this.emit('tl-columns', { hidden: this.hiddenColumns });
                }, header))))))),
      selectable && h('div', { class: 'tl-data-table__selection', role: 'group', 'aria-label': this.t('{caption}の選択', { caption }), tabindex: -1 },
        h('span', { class: 'tl-data-table__count', role: 'status' },
          count === 0 ? this.t('選択していません') : all ? this.t('条件に合う {total} 件すべてを選択中', { total }) : this.t('{count} 件を選択中', { count })),
        hasMore && button({ 'data-size': 'sm', 'data-variant': 'ghost', onclick: () => this.select(remote ? 'all' : visible.map(keyOf), true) }, this.t('{total} 件すべてを選ぶ', { total })),
        count > 0 && button({ 'data-size': 'sm', 'data-variant': 'ghost', onclick: () => this.select([], true) }, this.t('選択を外す')),
        count > 0 && h('span', { class: 'tl-data-table__actions' }, h('slot', { name: 'actions' }))),
      // 横スクロールをキーボードでも動かせるようにする
      h('div', {
        class: 'tl-data-table__scroller', role: 'region', 'aria-label': caption, tabindex: 0,
        'data-waiting': waiting, 'data-sticky-head': this.maxHeight !== '', style: this.maxHeight && `max-height: ${this.maxHeight}`,
      },
        h('table', { class: 'tl-data-table__table', 'aria-busy': this.loading || undefined },
          h('caption', { class: 'tl-data-table__caption' }, caption),
          h('thead', null, h('tr', null,
            selectable && h('th', { scope: 'col', class: 'tl-data-table__head', 'data-check': true, 'data-sticky': sticky },
              check({
                'aria-label': this.t('このページの {count} 件を選ぶ', { count: shown.length }), '.checked': shown.length > 0 && onPage === shown.length,
                '.indeterminate': onPage > 0 && onPage < shown.length, disabled: all || loading || shown.length === 0,
              }, (on) => toggleRows(shown, on))),
            columns.map((column, index) => {
            const direction = sort?.key === column.key ? sort.direction : undefined;
            return h('th', {
              key: column.key, scope: 'col', class: 'tl-data-table__head', 'data-align': column.align, 'data-sticky': sticky && index === 0,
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
                  selectable && h('td', { class: 'tl-data-table__cell', 'data-check': true }),
                  columns.map(() => h('td', { class: 'tl-data-table__cell' }, h('tl-skeleton')))))
              : shown.map((row) => h('tr', { key: selectable ? String(keyOf(row)) : undefined, class: 'tl-data-table__row', 'data-selected': selectable && isChosen(row) },
                  selectable && h('td', { class: 'tl-data-table__cell', 'data-check': true, 'data-sticky': sticky },
                    check({ 'aria-label': this.t('{name}を選ぶ', { name: String(valueOf(row, this.columns[0]!) ?? '') }), '.checked': isChosen(row), disabled: all }, (on) => toggleRows([row], on))),
                  columns.map((column, index) => h('td', { class: 'tl-data-table__cell', 'data-sticky': sticky && index === 0, 'data-align': column.align, 'data-nowrap': column.nowrap },
                    column.render ? column.render(row) : String(valueOf(row, column) ?? ''))))),
            !loading && shown.length === 0 && h('tr', { key: 'empty' },
              h('td', { class: 'tl-data-table__empty', colspan: columns.length + (selectable ? 1 : 0) }, this.empty))))),
      pageSize > 0 && !loading && h('div', { class: 'tl-data-table__footer' },
        h('span', { class: 'tl-data-table__count', role: 'status' },
          total === 0 ? this.t('0 件') : this.t('{total} 件中 {start}–{end} 件', { total, start: start + 1, end: Math.min(start + pageSize, total) })),
        pageCount > 1 && h('tl-pagination', {
          size: 'sm', '.page': page, 'page-count': pageCount, label: this.t('{caption}のページ送り', { caption }),
          'ontl-change': (event: CustomEvent) => {
            event.stopPropagation();
            this.page = event.detail.page;
            this.redraw();
            this.emit('tl-change', { page: this.page });
            this.request();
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
