// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import './DescriptionList.css';

export interface DescriptionItem {
  term: ReactNode;
  description: ReactNode;
  /** `columns` が 2 以上のとき、横幅いっぱいに広げる。 */
  wide?: boolean;
}

export interface DescriptionListProps extends Omit<ComponentPropsWithRef<'dl'>, 'children'> {
  items: DescriptionItem[];
  /** `table` は罫線で囲む帳票の形、`ruled` は横線だけ、`plain` は線なし。 */
  variant?: 'table' | 'ruled' | 'plain';
  /** 横に並べる組の数。狭い画面では 1 列になる。 */
  columns?: 1 | 2;
  size?: 'sm' | 'md' | 'lg';
}

/** 項目名と内容の組。申請内容の確認や会社概要に使う。 */
export function DescriptionList({ items, variant = 'table', columns = 1, size = 'md', className, ...rest }: DescriptionListProps) {
  return (
    <dl {...rest} className={cx('tl-description-list', className)} data-variant={variant} data-columns={columns} data-size={size}>
      {items.map((item, index) => (
        <div key={index} className="tl-description-list__item" data-wide={item.wide || undefined}>
          <dt className="tl-description-list__term">{item.term}</dt>
          <dd className="tl-description-list__description">{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}
