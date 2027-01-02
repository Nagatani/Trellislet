// src/components から `npm run generate` で生成。直接編集しない。
import { cx } from './lib/cx';
import { type Gap, type LayoutProps } from './lib/layout';
import './Container.css';

export interface ContainerProps extends Omit<LayoutProps, 'as'> {
  /** 画面の主な内容なら `main` にする。 */
  as?: 'div' | 'main' | 'section';
  /** 最大の幅（sm 26rem、md 48rem、lg 72rem）。 */
  size?: 'sm' | 'md' | 'lg';
  /** まとまりの間隔。`--tl-space-1`〜`6` の番号。 */
  gap?: Gap;
  /** 上下の余白をなくす。 */
  flush?: boolean;
}

/** 画面の外枠。読みやすい最大幅と余白を決め、中のまとまりを縦に並べる。 */
export function Container({ as = 'div', size = 'lg', gap = 6, flush = false, className, ...rest }: ContainerProps) {
  const Tag = as as 'div';
  return <Tag {...rest} className={cx('tl-container', className)} data-size={size} data-gap={gap} data-flush={flush || undefined} />;
}
