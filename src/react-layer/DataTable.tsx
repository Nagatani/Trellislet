// src/components から `npm run generate` で生成。直接編集しない。
import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDownIcon, ArrowUpIcon, SearchIcon, SortIcon } from './lib/icons';
import { cx } from './lib/cx';
import { Pagination } from './Pagination';
import { Skeleton } from './Skeleton';
import { TextInput } from './TextInput';
import './DataTable.css';

export type SortValue = string | number | boolean | Date | null | undefined;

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

export interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string | number;
  /** 表の読み上げ名。 */
  caption: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** 0 にするとページ分けをしない。 */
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
  className?: string;
}

const collator = new Intl.Collator('ja', { numeric: true, sensitivity: 'base' });

/** 昇順の比較。数値と日付は大小で、文字列は自然順で比べる。 */
export function compareValues(a: SortValue, b: SortValue): number {
  if (typeof a === 'string' || typeof b === 'string') return collator.compare(String(a), String(b));
  return Number(a) - Number(b);
}

const isBlank = (value: SortValue) => value === null || value === undefined || value === '';

export function DataTable<Row>({
  columns,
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
  className,
}: DataTableProps<Row>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortState | null>(defaultSort ?? null);
  const [page, setPage] = useState(1);

  const visible = useMemo(() => {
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
    return matched.toSorted((rowA, rowB) => {
      const a = read(rowA, column);
      const b = read(rowB, column);
      // 空の値は、昇順でも降順でも末尾に集める
      if (isBlank(a) || isBlank(b)) return Number(isBlank(a)) - Number(isBlank(b));
      return sign * compareValues(a, b);
    });
  }, [rows, columns, query, sort]);

  const pageCount = pageSize > 0 ? Math.max(1, Math.ceil(visible.length / pageSize)) : 1;
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  const shown = pageSize > 0 ? visible.slice(start, start + pageSize) : visible;

  /** 昇順 → 降順 → 元の並び、の順に切り替える。 */
  const toggleSort = (key: string) => {
    const next: SortState | null =
      sort?.key !== key ? { key, direction: 'asc' } : sort.direction === 'asc' ? { key, direction: 'desc' } : null;
    setSort(next);
    setPage(1);
    onSortChange?.(next);
  };

  return (
    <div className={cx('tl-data-table', className)} data-variant={variant} data-size={size}>
      {searchable && (
        <div className="tl-data-table__toolbar">
          <TextInput
            type="search"
            size={size}
            aria-label={`${caption}を検索`}
            placeholder={searchPlaceholder}
            leadingIcon={icons?.search ?? <SearchIcon />}
            clearable
            onValueChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
        </div>
      )}
      {/* 横スクロールをキーボードでも動かせるようにする */}
      <div className="tl-data-table__scroller" role="region" aria-label={caption} tabIndex={0}>
        <table className="tl-data-table__table" aria-busy={loading || undefined}>
          <caption className="tl-data-table__caption">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => {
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
            {loading
              ? Array.from({ length: Math.min(pageSize || 5, 5) }, (_, index) => (
                  <tr key={index} className="tl-data-table__row">
                    {columns.map((column) => (
                      <td key={column.key} className="tl-data-table__cell">
                        <Skeleton />
                      </td>
                    ))}
                  </tr>
                ))
              : shown.map((row) => (
                  <tr key={rowKey(row)} className="tl-data-table__row">
                    {columns.map((column) => (
                      <td key={column.key} className="tl-data-table__cell" data-align={column.align} data-nowrap={column.nowrap || undefined}>
                        {column.render
                          ? column.render(row)
                          : String(
                              (column.value ? column.value(row) : (row as Record<string, unknown>)[column.key]) ?? '',
                            )}
                      </td>
                    ))}
                  </tr>
                ))}
            {!loading && shown.length === 0 && (
              <tr>
                <td className="tl-data-table__empty" colSpan={columns.length}>
                  {empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pageSize > 0 && !loading && (
        <div className="tl-data-table__footer">
          <span className="tl-data-table__count" role="status">
            {visible.length === 0
              ? '0 件'
              : `${visible.length} 件中 ${start + 1}–${Math.min(start + pageSize, visible.length)} 件`}
          </span>
          {pageCount > 1 && (
            <Pagination
              size="sm"
              page={current}
              pageCount={pageCount}
              onPageChange={(next) => {
                setPage(next);
                onPageChange?.(next);
              }}
              label={`${caption}のページ送り`}
            />
          )}
        </div>
      )}
    </div>
  );
}
