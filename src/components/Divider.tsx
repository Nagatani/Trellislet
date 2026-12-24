import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import styles from './Divider.module.css';

export interface DividerProps extends ComponentPropsWithRef<'div'> {
  variant?: 'solid' | 'dashed' | 'double' | 'thick';
  orientation?: 'horizontal' | 'vertical';
  /** 線の途中に置く文字（`children`）の位置。 */
  align?: 'start' | 'center' | 'end';
}

/** 内容の区切り。文字を挟むこともできる。 */
export function Divider({ variant = 'solid', orientation = 'horizontal', align = 'center', className, children, ...rest }: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      {...rest}
      className={cx(styles.root, className)}
      data-variant={variant}
      data-orientation={orientation}
      data-align={align}
    >
      {children && <span className={styles.label}>{children}</span>}
    </div>
  );
}
