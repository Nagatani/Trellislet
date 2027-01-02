// src/components から `npm run generate` で生成。直接編集しない。
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { ArrowDownIcon, ArrowUpIcon, SearchIcon, SortIcon } from './lib/icons';
import { cx } from './lib/cx';
import { Pagination } from './Pagination';
import { Popover } from './Popover';
import { Skeleton } from './Skeleton';
import { TextInput } from './TextInput';
import { compareValues, isBlank, type Comparable } from './lib/values';
import { useLocale } from './lib/useLocale';
import './DataTable.css';

export { compareValues } from './lib/values';

export type SortValue = Comparable;

export interface DataTableColumn<Row> {
  key: string;
  header: string;
  /** 並べ替えと検索に使う値。省略時は `row[key]`。 */
  value?: (row: Row) => SortValue;
  /** セルの表示。省略時は value を文字列にする。 */
  render?: (row: Row) => ReactNode;
  sortable?: boolean;
  align?: 'start' | 'end';
  width?: string;
  /** 折り返さない。番号や日付に使う。 */
  nowrap?: boolean;
  /** `columnVisibility` を使うとき、隠せないようにする。 */
  required?: boolean;
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

/** 差し替えられるアイコン。省略したものは既定のアイコンになる。 */
export interface DataTableIcons {
  search?: ReactNode;
  /** 並べ替えていない列。 */
  sort?: ReactNode;
  asc?: ReactNode;
  desc?: ReactNode;
}

export type RowKey = string | number;

/** 行の選択。選んだ行は、ページや検索を変えても残る。 */
export interface DataTableSelection<Row> {
  /** 選んでいる行のキー。`'all'` は、条件に合うものすべて（表示していない行も含む）。 */
  selected: readonly RowKey[] | 'all';
  onChange: (selected: RowKey[] | 'all') => void;
  /** 行のチェックボックスの読み上げ名。省略時は、先頭の列の値。 */
  labelOf?: (row: Row) => string;
  isDisabled?: (row: Row) => boolean;
  /** 選んだ行への操作。1 行以上を選んでいるときに出る。 */
  actions?: ReactNode;
}

export interface DataTableState {
  /** 1 から始まる。 */
  page: number;
  sort: SortState | null;
  query: string;
}

/** 検索・並べ替え・ページ分けを、サーバーなど外で行う。`rows` には、今のページの行だけを渡す。 */
export interface DataTableServer {
  /** 条件に合う行の総数。 */
  total: number;
  state: DataTableState;
  /** 検索は 1 文字ごとに呼ばれる。通信するまでの間は、使う側で決める。 */
  onChange: (state: DataTableState) => void;
}

export interface DataTableColumnVisibility {
  /** 隠している列の key。 */
  hidden: readonly string[];
  onChange: (hidden: string[]) => void;
}

export interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string | number;
  /** 表の読み上げ名。 */
  caption: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 0 にするとページ分けをしない。1,000 行を超えるときは、描画が遅くなるのでページ分けをする。 */
  pageSize?: number;
  defaultSort?: SortState;
  onSortChange?: (sort: SortState | null) => void;
  /** 利用者がページを移動したとき。1 から始まる。 */
  onPageChange?: (page: number) => void;
  icons?: DataTableIcons;
  variant?: 'line' | 'striped';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  empty?: ReactNode;
  selection?: DataTableSelection<Row>;
  server?: DataTableServer;
  /** 渡すと、表示する列を選ぶボタンが付く。 */
  columnVisibility?: DataTableColumnVisibility;
  /** 表の高さの上限（CSS の長さ）。超えると表の中で縦に動き、見出しは上に残る。 */
  maxHeight?: string;
  /** 横に動かしても、先頭の列を残す。 */
  stickyFirstColumn?: boolean;
  className?: string;
}

export function DataTable<Row>({
  columns: allColumns,
  rows,
  rowKey,
  caption,
  searchable = false,
  searchPlaceholder = '検索',
  pageSize = 10,
  defaultSort,
  onSortChange,
  onPageChange,
  icons,
  variant = 'line',
  size = 'md',
  loading = false,
  empty = '該当するデータがありません',
  selection,
  server,
  columnVisibility,
  maxHeight,
  stickyFirstColumn = false,
  className,
}: DataTableProps<Row>) {
  const { lang, t } = useLocale();
  searchPlaceholder = t(searchPlaceholder);
  empty = t(empty);
  const [local, setLocal] = useState<DataTableState>({ page: 1, sort: defaultSort ?? null, query: '' });
  const { page, sort, query } = server?.state ?? local;
  const change = (next: Partial<DataTableState>) => {
    const state = { page, sort, query, ...next };
    if (server) server.onChange(state);
    else setLocal(state);
  };
  const remote = Boolean(server);
  const columns = columnVisibility ? allColumns.filter(({ key }) => !columnVisibility.hidden.includes(key)) : allColumns;

  const visible = useMemo(() => {
    if (remote) return rows;
    const columns = allColumns; // 隠した列も、検索と並べ替えの対象にする
    const read = (row: Row, column: DataTableColumn<Row>): SortValue =>
      column.value ? column.value(row) : ((row as Record<string, unknown>)[column.key] as SortValue);
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matched = words.length
      ? rows.filter((row) => {
          const text = columns.map((column) => String(read(row, column) ?? '')).join('\n').toLowerCase();
          return words.every((word) => text.includes(word));
        })
      : rows;
    const column = sort && columns.find(({ key }) => key === sort.key);
    if (!column) return matched;
    const sign = sort.direction === 'asc' ? 1 : -1;
    return [...matched].sort((rowA, rowB) => {
      const a = read(rowA, column);
      const b = read(rowB, column);
      // 空の値は、昇順でも降順でも末尾に集める
      if (isBlank(a) || isBlank(b)) return Number(isBlank(a)) - Number(isBlank(b));
      return sign * compareValues(a, b, lang);
    });
  }, [remote, rows, allColumns, query, sort]);

  const total = server?.total ?? visible.length;
  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const shown = pageSize > 0 && !remote ? visible.slice(start, start + pageSize) : visible;
  // サーバーから次のページを待つ間は、前の行を残す。フォーカスと高さが失われないようにするため
  const waiting = loading && remote && shown.length > 0;
  const pending = loading && !waiting;

  /** 昇順 → 降順 → 元の並び、の順に切り替える。 */
  const toggleSort = (key: string) => {
    const next: SortState | null =
      sort?.key !== key ? { key, direction: 'asc' } : sort.direction === 'asc' ? { key, direction: 'desc' } : null;
    change({ sort: next, page: 1 });
    onSortChange?.(next);
  };

  const chosen = selection?.selected;
  const all = chosen === 'all';
  const chosenKeys = useMemo(() => new Set(chosen === 'all' ? [] : chosen), [chosen]);
  const isChosen = (row: Row) => all || chosenKeys.has(rowKey(row));
  const selectable = selection ? shown.filter((row) => !selection.isDisabled?.(row)) : [];
  const onPage = selectable.filter(isChosen).length;
  const count = all ? total : (chosen?.length ?? 0);
  const toggleRows = (targets: Row[], on: boolean) => {
    const keys = targets.map(rowKey);
    const next = new Set(chosenKeys);
    for (const key of keys) next[on ? 'add' : 'delete'](key);
    selection?.onChange([...next]);
  };
  /** 表示していない行も含めて選ぶ。手元に全件があれば、キーを並べて渡す。 */
  const everything = visible.filter((row) => !selection?.isDisabled?.(row));
  // 押したボタンが消えるので、フォーカスを帯に移して、続きから操作できるようにする
  const barRef = useRef<HTMLDivElement>(null);
  const choose = (next: RowKey[] | 'all') => {
    selection?.onChange(next);
    barRef.current?.focus();
  };
  const hasMore = selectable.length > 0 && onPage === selectable.length && !all && (remote ? total > shown.length : everything.some((row) => !isChosen(row)));
  const labelOf = (row: Row) => {
    const [first] = allColumns;
    const value = first && (first.value ? first.value(row) : (row as Record<string, unknown>)[first.key]);
    return selection?.labelOf?.(row) ?? String(value ?? '');
  };
  const sticky = (index: number) => (stickyFirstColumn && index === 0 ? true : undefined);
  const span = columns.length + (selection ? 1 : 0);

  return (
    <div className={cx('tl-data-table', className)} data-variant={variant} data-size={size}>
      {(searchable || columnVisibility) && (
        <div className="tl-data-table__toolbar">
          {searchable && (
            <TextInput
              type="search"
              size={size}
              aria-label={t('{caption}を検索', { caption })}
              placeholder={searchPlaceholder}
              leadingIcon={icons?.search ?? <SearchIcon />}
              clearable
              value={query}
              onValueChange={(value) => change({ query: value, page: 1 })}
            />
          )}
          {columnVisibility && (
            <span className="tl-data-table__columns">
              <Popover label={t('表示する列')} size={size}>
                <div className="tl-data-table__picker" role="group" aria-label={t('表示する列')}>
                  {allColumns.map(({ key, header, required }, index) => (
                    <Checkbox
                      key={key}
                      size="sm"
                      label={header}
                      checked={!columnVisibility.hidden.includes(key)}
                      disabled={required || index === 0}
                      onCheckedChange={(on) => columnVisibility.onChange(on ? columnVisibility.hidden.filter((item) => item !== key) : [...columnVisibility.hidden, key])}
                    />
                  ))}
                </div>
              </Popover>
            </span>
          )}
        </div>
      )}
      {selection && (
        <div ref={barRef} className="tl-data-table__selection" role="group" aria-label={t('{caption}の選択', { caption })} tabIndex={-1}>
          <span className="tl-data-table__count" role="status">
            {count === 0 ? t('選択していません') : all ? t('条件に合う {total} 件すべてを選択中', { total }) : t('{count} 件を選択中', { count })}
          </span>
          {hasMore && (
            <Button size="sm" variant="ghost" onClick={() => choose(remote ? 'all' : everything.map(rowKey))}>
              {t('{total} 件すべてを選ぶ', { total })}
            </Button>
          )}
          {count > 0 && (
            <>
              <Button size="sm" variant="ghost" onClick={() => choose([])}>
                {t('選択を外す')}
              </Button>
              <span className="tl-data-table__actions">{selection.actions}</span>
            </>
          )}
        </div>
      )}
      {/* 横スクロールをキーボードでも動かせるようにする */}
      <div
        className="tl-data-table__scroller"
        role="region"
        aria-label={caption}
        tabIndex={0}
        data-waiting={waiting || undefined}
        data-sticky-head={maxHeight !== undefined || undefined}
        style={maxHeight === undefined ? undefined : ({ maxHeight } as CSSProperties)}
      >
        <table className="tl-data-table__table" aria-busy={loading || undefined}>
          <caption className="tl-data-table__caption">{caption}</caption>
          <thead>
            <tr>
              {selection && (
                <th scope="col" className="tl-data-table__head" data-check="" data-sticky={stickyFirstColumn || undefined}>
                  <Checkbox
                    size="sm"
                    aria-label={t('このページの {count} 件を選ぶ', { count: selectable.length })}
                    checked={selectable.length > 0 && onPage === selectable.length}
                    indeterminate={onPage > 0 && onPage < selectable.length}
                    disabled={all || pending || selectable.length === 0}
                    onCheckedChange={(on) => toggleRows(selectable, on)}
                  />
                </th>
              )}
              {columns.map((column, index) => {
                const direction = sort?.key === column.key ? sort.direction : undefined;
                const icon =
                  direction === 'asc'
                    ? (icons?.asc ?? <ArrowUpIcon />)
                    : direction === 'desc'
                      ? (icons?.desc ?? <ArrowDownIcon />)
                      : (icons?.sort ?? <SortIcon />);
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className="tl-data-table__head"
                    data-align={column.align}
                    data-sticky={sticky(index)}
                    style={{ width: column.width }}
                    aria-sort={
                      column.sortable ? (direction ? `${direction}ending` : 'none') : undefined
                    }
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        className="tl-data-table__sort"
                        data-active={direction ? true : undefined}
                        onClick={() => toggleSort(column.key)}
                      >
                        {column.header}
                        {icon}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pending
              ? Array.from({ length: Math.min(pageSize || 5, 5) }, (_, index) => (
                  <tr key={index} className="tl-data-table__row">
                    {selection && <td className="tl-data-table__cell" data-check="" />}
                    {columns.map((column) => (
                      <td key={column.key} className="tl-data-table__cell">
                        <Skeleton />
                      </td>
                    ))}
                  </tr>
                ))
              : shown.map((row) => (
                  <tr key={rowKey(row)} className="tl-data-table__row" data-selected={(selection && isChosen(row)) || undefined}>
                    {selection && (
                      <td className="tl-data-table__cell" data-check="" data-sticky={stickyFirstColumn || undefined}>
                        <Checkbox
                          size="sm"
                          aria-label={t('{name}を選ぶ', { name: labelOf(row) })}
                          checked={isChosen(row)}
                          disabled={all || selection.isDisabled?.(row)}
                          onCheckedChange={(on) => toggleRows([row], on)}
                        />
                      </td>
                    )}
                    {columns.map((column, index) => (
                      <td key={column.key} className="tl-data-table__cell" data-align={column.align} data-sticky={sticky(index)} data-nowrap={column.nowrap || undefined}>
                        {column.render
                          ? column.render(row)
                          : String(
                              (column.value ? column.value(row) : (row as Record<string, unknown>)[column.key]) ?? '',
                            )}
                      </td>
                    ))}
                  </tr>
                ))}
            {!pending && shown.length === 0 && (
              <tr>
                <td className="tl-data-table__empty" colSpan={span}>
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pageSize > 0 && !pending && (
        <div className="tl-data-table__footer">
          <span className="tl-data-table__count" role="status">
            {total === 0 ? t('0 件') : t('{total} 件中 {start}–{end} 件', { total, start: start + 1, end: Math.min(start + pageSize, total) })}
          </span>
          {pageCount > 1 && (
            <Pagination
              size="sm"
              page={current}
              pageCount={pageCount}
              onPageChange={(next) => {
                change({ page: next });
                onPageChange?.(next);
              }}
              label={t('{caption}のページ送り', { caption })}
            />
          )}
        </div>
      )}
    </div>
  );
}
