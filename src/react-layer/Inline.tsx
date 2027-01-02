// src/components から `npm run generate` で生成。直接編集しない。
import { cx } from './lib/cx';
import { listRole, type Gap, type LayoutProps } from './lib/layout';
import './Inline.css';

export interface InlineProps extends LayoutProps {
  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  gap?: Gap;
  /** 縦の位置。 */
  align?: 'start' | 'center' | 'end' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
}

/** 横に並べる。入りきらない分は、次の行へ折り返す。 */
export function Inline({ as = 'div', gap = 3, align = 'center', justify = 'start', className, ...rest }: InlineProps) {
  const Tag = as as 'div';
  return <Tag {...listRole(as)} {...rest} className={cx('tl-inline', className)} data-gap={gap} data-align={align} data-justify={justify} />;
}
