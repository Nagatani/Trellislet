// src/components から `npm run generate` で生成。直接編集しない。
import type { CSSProperties, HTMLAttributes, Ref } from 'react';
import { cx } from './lib/cx';
import './Text.css';

const BLOCKS = ['p', 'div', 'figcaption'];

export interface TextProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<any>;
  /** `span` などの行内の要素では、大きさと行間を周りの文から引き継ぐ。 */
  as?: 'p' | 'div' | 'figcaption' | 'span' | 'strong' | 'em' | 'small' | 'label' | 'time';
  /** 文字の大きさ。省略時は、段落なら本文の大きさ（`--tl-text-body`）。 */
  size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  weight?: 'regular' | 'medium' | 'bold';
  tone?: 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  font?: 'body' | 'heading' | 'mono';
  align?: 'start' | 'center' | 'end' | 'justify';
  /** 文字の飾り。`dots` は圏点。 */
  decoration?: 'none' | 'marker' | 'underline' | 'wavy' | 'dots' | 'strike';
  /** 数字の幅をそろえる。 */
  tabular?: boolean;
  /** この行数を超えたら「…」で省略する。 */
  lines?: number;
}

/** 本文、補足、強調など、見出し以外の文字。 */
export function Text({ as = 'p', size, weight, tone, font, align, decoration = 'none', tabular = false, lines, className, style, ref, ...rest }: TextProps) {
  const Tag = as as 'p';
  return (
    <Tag
      {...rest}
      ref={ref}
      className={cx('tl-text', className)}
      style={lines ? ({ '--_lines': lines, ...style } as CSSProperties) : style}
      data-inline={!BLOCKS.includes(as) || undefined}
      data-size={size}
      data-weight={weight}
      data-tone={tone}
      data-font={font}
      data-align={align}
      data-decoration={decoration}
      data-tabular={tabular || undefined}
      data-clamp={lines ? true : undefined}
    />
  );
}
