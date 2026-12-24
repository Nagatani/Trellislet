import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import styles from './PageHeader.module.css';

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
    <header {...rest} className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      {navigation}
      <div className={styles.main}>
        <div className={styles.text}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <div className={styles.line}>
            <Heading className={styles.title}>{title}</Heading>
            {status}
          </div>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {meta && meta.length > 0 && (
        <dl className={styles.meta}>
          {meta.map((item, index) => (
            <div key={index} className={styles.pair}>
              <dt className={styles.term}>{item.label}</dt>
              <dd className={styles.value}>{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}
