// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import './Badge.css';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  variant?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  appearance?: 'soft' | 'solid' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  /** 先頭に状態を示す点を付ける。 */
  dot?: boolean;
}

export function Badge({
  variant = 'neutral',
  appearance = 'soft',
  size = 'md',
  dot = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={cx('tl-badge', className)}
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
    >
      {dot && <span className="tl-badge__dot" />}
      {children}
    </span>
  );
}
