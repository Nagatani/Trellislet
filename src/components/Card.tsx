import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { Skeleton } from './Skeleton';
import styles from './Card.module.css';

export interface CardProps extends Omit<ComponentPropsWithRef<'section'>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  /** 見出しの右側に置く操作。 */
  action?: ReactNode;
  footer?: ReactNode;
  variant?: 'outline' | 'elevated' | 'filled';
  /** 余白の大きさ。 */
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

export function Card({
  title,
  description,
  action,
  footer,
  variant = 'outline',
  size = 'md',
  loading = false,
  headingLevel = 3,
  className,
  children,
  ...rest
}: CardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <section
      {...rest}
      className={cx(styles.root, className)}
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
    >
      {(title || description || action) && (
        <header className={styles.header}>
          <div className={styles.titles}>
            {title && <Heading className={styles.title}>{title}</Heading>}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {action}
        </header>
      )}
      {loading ? <Skeleton lines={3} /> : children && <div className={styles.body}>{children}</div>}
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}
