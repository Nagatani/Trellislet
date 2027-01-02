import { cx } from './lib/cx';
import { listRole, type Gap, type LayoutProps } from './lib/layout';
import styles from './Stack.module.css';

export interface StackProps extends LayoutProps {
  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  gap?: Gap;
  /** 横の位置。省くと、幅いっぱいに広げる。 */
  align?: 'stretch' | 'start' | 'center' | 'end';
}

/** 縦に並べて、間隔をそろえる。 */
export function Stack({ as = 'div', gap = 4, align = 'stretch', className, ...rest }: StackProps) {
  const Tag = as as 'div';
  return <Tag {...listRole(as)} {...rest} className={cx(styles.root, className)} data-gap={gap} data-align={align} />;
}
