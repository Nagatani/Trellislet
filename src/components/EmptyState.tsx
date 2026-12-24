import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { InboxIcon } from './lib/icons';
import styles from './EmptyState.module.css';

export interface EmptyStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** 次にすること。ボタンなど。 */
  action?: ReactNode;
  variant?: 'plain' | 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
}

/** 一覧が空のときや、検索に一致しないときの表示。 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  variant = 'plain',
  size = 'md',
  className,
  ...rest
}: EmptyStateProps) {
  return (
    <div {...rest} className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      <span className={styles.icon}>{icon ?? <InboxIcon />}</span>
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
