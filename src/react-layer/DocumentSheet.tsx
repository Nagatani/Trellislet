// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import './DocumentSheet.css';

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
    <article {...rest} className={cx('tl-document-sheet', className)} data-variant={variant} data-size={size}>
      {watermark && (
        <span className="tl-document-sheet__watermark" aria-hidden="true">
          {watermark}
        </span>
      )}
      <header className="tl-document-sheet__header">
        {reference && <div className="tl-document-sheet__reference">{reference}</div>}
        {recipient && <div className="tl-document-sheet__recipient">{recipient}</div>}
        {sender && <div className="tl-document-sheet__sender">{sender}</div>}
        <div className="tl-document-sheet__heading">
          <Heading className="tl-document-sheet__title">{title}</Heading>
          {aside && <div className="tl-document-sheet__aside">{aside}</div>}
        </div>
      </header>
      <div className="tl-document-sheet__body">{children}</div>
      {footer && <footer className="tl-document-sheet__footer">{footer}</footer>}
    </article>
  );
}
