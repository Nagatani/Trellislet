import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import styles from './Badge.module.css';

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
      className={cx(styles.root, className)}
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
    >
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}
