// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import './PageHeader.css';

export interface PageHeaderProps extends Omit<ComponentPropsWithRef<'header'>, 'title'> {
  title: ReactNode;
  /** 題名の上の小さな文字。部署名や文書の種類など。 */
  eyebrow?: ReactNode;
  description?: ReactNode;
  /** 題名の横に置く状態の印。 */
  status?: ReactNode;
  /** 右側の操作。 */
  actions?: ReactNode;
  /** Breadcrumb など、いちばん上に置くもの。 */
  navigation?: ReactNode;
  /** 番号・日付・担当などの短い情報。 */
  meta?: Array<{ label: ReactNode; value: ReactNode }>;
  /** `rule` は二重罫、`band` は左に太い帯。 */
  variant?: 'plain' | 'rule' | 'band';
  size?: 'sm' | 'md' | 'lg';
  headingLevel?: 1 | 2 | 3;
}

/** 画面のいちばん上の題名と操作。 */
export function PageHeader({
  title,
  eyebrow,
  description,
  status,
  actions,
  navigation,
  meta,
  variant = 'plain',
  size = 'md',
  headingLevel = 1,
  className,
  ...rest
}: PageHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <header {...rest} className={cx('tl-page-header', className)} data-variant={variant} data-size={size}>
      {navigation}
      <div className="tl-page-header__main">
        <div className="tl-page-header__text">
          {eyebrow && <p className="tl-page-header__eyebrow">{eyebrow}</p>}
          <div className="tl-page-header__line">
            <Heading className="tl-page-header__title">{title}</Heading>
            {status}
          </div>
          {description && <p className="tl-page-header__description">{description}</p>}
        </div>
        {actions && <div className="tl-page-header__actions">{actions}</div>}
      </div>
      {meta && meta.length > 0 && (
        <dl className="tl-page-header__meta">
          {meta.map((item, index) => (
            <div key={index} className="tl-page-header__pair">
              <dt className="tl-page-header__term">{item.label}</dt>
              <dd className="tl-page-header__value">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
