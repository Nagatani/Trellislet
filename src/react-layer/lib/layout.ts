// src/components から `npm run generate` で生成。直接編集しない。
import type { HTMLAttributes, Ref } from 'react';

/** 間隔。`--tl-space-1`〜`6`（4・8・12・16・24・32px）の番号。 */
export type Gap = 1 | 2 | 3 | 4 | 5 | 6;

export interface LayoutProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<any>;
  /** 出力する要素。項目の並びなら `ul` にして、中に `li` を置く。 */
  as?: 'div' | 'section' | 'article' | 'main' | 'header' | 'footer' | 'nav' | 'ul' | 'ol';
}

/** 行頭の記号を消した `ul` は、Safari が一覧として読まなくなる。役割を書いて補う。 */
export const listRole = (as: string) => (as === 'ul' || as === 'ol' ? { role: 'list' } : {});
