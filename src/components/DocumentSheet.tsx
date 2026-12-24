import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import styles from './DocumentSheet.module.css';

export interface DocumentSheetProps extends Omit<ComponentPropsWithRef<'article'>, 'title'> {
  title: ReactNode;
  /** 右上の文書番号や日付。 */
  reference?: ReactNode;
  /** 左上の宛先。 */
  recipient?: ReactNode;
  /** 宛先の下、右寄せの差出人。 */
  sender?: ReactNode;
  /** 題名の右の押印欄など。 */
  aside?: ReactNode;
  footer?: ReactNode;
  /** 紙の上に薄く重ねる文字。「写し」「案」など。 */
  watermark?: string;
  /** `letter` は題名を中央に置く書簡、`form` は罫で囲む申請書、`plain` は枠なし。 */
  variant?: 'letter' | 'form' | 'plain';
  size?: 'sm' | 'md' | 'lg';
  headingLevel?: 1 | 2 | 3;
}

/** 見積書・申請書・通知文などの紙面。印刷すると枠と影が消え、用紙いっぱいになる。 */
export function DocumentSheet({
  title,
  reference,
  recipient,
  sender,
  aside,
  footer,
  watermark,
  variant = 'letter',
  size = 'md',
  headingLevel = 2,
  className,
  children,
  ...rest
}: DocumentSheetProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article {...rest} className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      {watermark && (
        <span className={styles.watermark} aria-hidden="true">
          {watermark}
        </span>
      )}
      <header className={styles.header}>
        {reference && <div className={styles.reference}>{reference}</div>}
        {recipient && <div className={styles.recipient}>{recipient}</div>}
        {sender && <div className={styles.sender}>{sender}</div>}
        <div className={styles.heading}>
          <Heading className={styles.title}>{title}</Heading>
          {aside && <div className={styles.aside}>{aside}</div>}
        </div>
      </header>
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </article>
  );
}
