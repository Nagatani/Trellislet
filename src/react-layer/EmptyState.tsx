// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { InboxIcon } from './lib/icons';
import './EmptyState.css';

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
    <div {...rest} className={cx('tl-empty-state', className)} data-variant={variant} data-size={size}>
      <span className="tl-empty-state__icon">{icon ?? <InboxIcon />}</span>
      <p className="tl-empty-state__title">{title}</p>
      {description && <p className="tl-empty-state__description">{description}</p>}
      {action && <div className="tl-empty-state__action">{action}</div>}
    </div>
  );
}
