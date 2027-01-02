// src/components から `npm run generate` で生成。直接編集しない。
import { cx } from './lib/cx';
import { listRole, type Gap, type LayoutProps } from './lib/layout';
import './Grid.css';

export interface GridProps extends LayoutProps {
  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  gap?: Gap;
  /** 1 列の最小の幅（sm 12rem、md 16rem、lg 22rem）。`aside` は、主な内容と添える内容の 2 列。 */
  column?: 'sm' | 'md' | 'lg' | 'aside';
  /** 縦の位置。省くと、高さをそろえる。 */
  align?: 'stretch' | 'start' | 'center' | 'end';
}

/** 同じ幅の列に並べる。列の数は、置いた場所の幅に合わせて変わる。 */
export function Grid({ as = 'div', gap = 4, column = 'md', align = 'stretch', className, ...rest }: GridProps) {
  const Tag = as as 'div';
  return <Tag {...listRole(as)} {...rest} className={cx('tl-grid', className)} data-gap={gap} data-column={column} data-align={align} />;
}
