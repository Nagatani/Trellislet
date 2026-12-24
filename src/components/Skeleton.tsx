import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import styles from './Skeleton.module.css';

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  variant?: 'text' | 'rect' | 'circle';
  size?: 'sm' | 'md' | 'lg';
  /** `text` のときの行数。最後の行は短くなる。 */
  lines?: number;
  width?: string | number;
  height?: string | number;
}

/** 読み込み中の仮の形。読み上げの対象にはせず、親に `aria-busy` を付けて使う。 */
export function Skeleton({
  variant = 'text',
  size = 'md',
  lines = 1,
  width,
  height,
  className,
  style,
  ...rest
}: SkeletonProps) {
  return (
    <span {...rest} aria-hidden="true" className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      {Array.from({ length: variant === 'text' ? Math.max(1, lines) : 1 }, (_, index) => (
        <span key={index} className={styles.bone} style={{ width, height, ...style }} />
      ))}
    </span>
  );
}
