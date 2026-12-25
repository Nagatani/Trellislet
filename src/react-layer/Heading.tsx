// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import './Heading.css';

type Level = 1 | 2 | 3 | 4 | 5 | 6;
type Size = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';

export interface HeadingProps extends ComponentPropsWithRef<'h2'> {
  /** 見出しの階層。`h1`〜`h6` になる。 */
  level?: Level;
  /** 文字の大きさ。省略時は階層で決まる。 */
  size?: Size;
  /** 飾り。`theme` はテーマごとに形が変わる。 */
  decoration?: 'none' | 'theme' | 'underline' | 'bar' | 'double' | 'marker' | 'lines';
  align?: 'start' | 'center' | 'end';
  /** 見出しの上に添える短い文字。 */
  eyebrow?: ReactNode;
}

const SIZES: Record<Level, Size> = { 1: '3xl', 2: '2xl', 3: 'xl', 4: 'lg', 5: 'md', 6: 'md' };

/** 見出し。階層と大きさは別々に決められる。 */
export function Heading({ level = 2, size = SIZES[level], decoration = 'none', align = 'start', eyebrow, className, children, ...rest }: HeadingProps) {
  const Tag = `h${level}` as 'h2';
  return (
    <Tag {...rest} className={cx('tl-heading', className)} data-size={size} data-decoration={decoration} data-align={align}>
      {eyebrow && <span className="tl-heading__eyebrow">{eyebrow}</span>}
      <span className="tl-heading__text">{children}</span>
    </Tag>
  );
}
