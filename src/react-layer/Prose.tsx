// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import './Prose.css';

export interface ProseProps extends ComponentPropsWithRef<'div'> {
  size?: 'sm' | 'md' | 'lg';
  /** 中の `h2` `h3` に、テーマごとの飾りを付けるか。 */
  headings?: 'theme' | 'plain';
  /** 段落の頭を 1 字下げ、段落の間を詰める。 */
  indent?: boolean;
  /** 最初の段落の 1 文字目を大きくする。 */
  dropCap?: boolean;
  /** 読みやすい行の長さで折り返さず、幅いっぱいに広げる。 */
  wide?: boolean;
}

/** 記事や規約など、素の HTML（見出し、段落、リスト、引用、表、コード）をまとめて整える。 */
export function Prose({ size = 'md', headings = 'theme', indent = false, dropCap = false, wide = false, className, ...rest }: ProseProps) {
  return (
    <div
      {...rest}
      className={cx('tl-prose', className)}
      data-size={size}
      data-headings={headings}
      data-indent={indent || undefined}
      data-drop-cap={dropCap || undefined}
      data-wide={wide || undefined}
    />
  );
}
