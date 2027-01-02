import { cx } from './lib/cx';
import { ChevronLeftIcon, ChevronRightIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { getPageRange } from './lib/values';
import { useLocale } from './lib/useLocale';
import styles from './Pagination.module.css';

export { getPageRange } from './lib/values';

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
  const { t } = useLocale();
  label = t(label);
  const [page, setPage] = useControllable(pageProp, defaultPage, onPageChange);
  return (
    <nav className={cx(styles.root, className)} data-variant={variant} data-size={size} aria-label={label}>
      <button
        type="button"
        className={styles.page}
        aria-label={t('前のページ')}
        disabled={disabled || page <= 1}
        onClick={() => setPage(page - 1)}
      >
        <ChevronLeftIcon />
      </button>
      {getPageRange(page, pageCount, siblings).map((item, index) =>
        item === null ? (
          <span key={`gap-${index}`} className={styles.gap} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={styles.page}
            aria-label={t('{page} ページ目', { page: item })}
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
        className={styles.page}
        aria-label={t('次のページ')}
        disabled={disabled || page >= pageCount}
        onClick={() => setPage(page + 1)}
      >
        <ChevronRightIcon />
      </button>
    </nav>
  );
}
