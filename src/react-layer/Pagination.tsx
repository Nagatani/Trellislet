// src/components から `npm run generate` で生成。直接編集しない。
import { cx } from './lib/cx';
import { ChevronLeftIcon, ChevronRightIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import './Pagination.css';

/** 表示するページ番号を求める。`null` は省略記号。表示数を一定に保ち、押す位置が動かないようにする。 */
export function getPageRange(page: number, pageCount: number, siblings = 1): Array<number | null> {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const slots = siblings * 2 + 5;
  if (pageCount <= slots) return range(1, pageCount);
  const edge = slots - 2;
  if (page <= edge - siblings) return [...range(1, edge), null, pageCount];
  if (page > pageCount - edge + siblings) return [1, null, ...range(pageCount - edge + 1, pageCount)];
  return [1, null, ...range(page - siblings, page + siblings), null, pageCount];
}

export interface PaginationProps {
  pageCount: number;
  /** 1 から始まるページ番号。 */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** 現在のページの両隣に出す数。 */
  siblings?: number;
  variant?: 'plain' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function Pagination({
  pageCount,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  siblings = 1,
  variant = 'plain',
  size = 'md',
  disabled = false,
  label = 'ページ送り',
  className,
}: PaginationProps) {
  const [page, setPage] = useControllable(pageProp, defaultPage, onPageChange);
  return (
    <nav className={cx('tl-pagination', className)} data-variant={variant} data-size={size} aria-label={label}>
      <button
        type="button"
        className="tl-pagination__page"
        aria-label="前のページ"
        disabled={disabled || page <= 1}
        onClick={() => setPage(page - 1)}
      >
        <ChevronLeftIcon />
      </button>
      {getPageRange(page, pageCount, siblings).map((item, index) =>
        item === null ? (
          <span key={`gap-${index}`} className="tl-pagination__gap" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className="tl-pagination__page"
            aria-label={`${item} ページ目`}
            aria-current={item === page ? 'page' : undefined}
            disabled={disabled}
            onClick={() => setPage(item)}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className="tl-pagination__page"
        aria-label="次のページ"
        disabled={disabled || page >= pageCount}
        onClick={() => setPage(page + 1)}
      >
        <ChevronRightIcon />
      </button>
    </nav>
  );
}
