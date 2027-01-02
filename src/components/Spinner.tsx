import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import { SpinnerIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import styles from './Spinner.module.css';

export interface SpinnerProps extends ComponentPropsWithRef<'span'> {
  variant?: 'ring' | 'dots' | 'bar';
  size?: 'sm' | 'md' | 'lg';
  /** 読み上げる文。 */
  label?: string;
  /** 文を見えるように添える。 */
  showLabel?: boolean;
}

/** 終わる時期が分からない待ち時間。進み具合が分かるなら ProgressBar を使う。 */
export function Spinner({
  variant = 'ring',
  size = 'md',
  label = '読み込み中',
  showLabel = false,
  className,
  ...rest
}: SpinnerProps) {
  const { t } = useLocale();
  label = t(label);
  return (
    <span role="status" {...rest} className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      {variant === 'ring' ? (
        <SpinnerIcon className={styles.ring} />
      ) : (
        <span className={styles.marks} aria-hidden="true">
          <i className={styles.mark} />
          <i className={styles.mark} />
          <i className={styles.mark} />
        </span>
      )}
      <span className={styles.label} data-visible={showLabel || undefined}>
        {label}
      </span>
    </span>
  );
}
