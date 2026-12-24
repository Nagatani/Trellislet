// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { Skeleton } from './Skeleton';
import './Card.css';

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
      className={cx('tl-card', className)}
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
    >
      {(title || description || action) && (
        <header className="tl-card__header">
          <div className="tl-card__titles">
            {title && <Heading className="tl-card__title">{title}</Heading>}
            {description && <p className="tl-card__description">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {loading ? <Skeleton lines={3} /> : children && <div className="tl-card__body">{children}</div>}
      {footer && <footer className="tl-card__footer">{footer}</footer>}
    </section>
  );
}
