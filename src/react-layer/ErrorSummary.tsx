// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { focusField } from './lib/focusField';
import { DangerIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './ErrorSummary.css';

export interface ErrorSummaryProps {
  /** 欄の id → エラーの文。欄の `error` と同じものを渡す。文が空の欄は出さない。並び順は、画面の欄の順にする。 */
  errors: Readonly<Record<string, ReactNode>>;
  /** 見出し。省くと、件数を入れた文になる。 */
  heading?: ReactNode;
  /** 見出しの階層。 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** 値が変わるたびに、このまとめへフォーカスを移す。送信した回数を渡す。省くと、現れたときだけ移す。 */
  focusKey?: string | number;
  /** 現れたときと focusKey が変わったときに、フォーカスを移す。 */
  autoFocus?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** フォームの誤りを上部にまとめ、各欄へのリンクを並べる。誤りがなければ何も描かない。 */
export function ErrorSummary({ errors, heading, headingLevel = 2, focusKey, autoFocus = true, size = 'md', className }: ErrorSummaryProps) {
  const { t } = useLocale();
  const headingId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const items = Object.entries(errors).filter(([, message]) => message);
  const shown = items.length > 0;
  useEffect(() => {
    if (shown && autoFocus) ref.current?.focus();
  }, [shown, focusKey, autoFocus]);
  if (!shown) return null;
  const Heading = `h${headingLevel}` as const;
  return (
    <div ref={ref} className={cx('tl-error-summary', className)} role="group" aria-labelledby={headingId} tabIndex={-1} data-size={size}>
      <span className="tl-error-summary__icon">
        <DangerIcon />
      </span>
      <div className="tl-error-summary__content">
        <Heading className="tl-error-summary__heading" id={headingId}>
          {heading ?? t('入力内容に {count} か所の誤りがあります', { count: items.length })}
        </Heading>
        <ul className="tl-error-summary__list" role="list">
          {items.map(([id, message]) => (
            <li key={id}>
              <a
                className="tl-error-summary__link"
                href={`#${id}`}
                onClick={(event) => {
                  // 画面の遷移に # を使うアプリもあるので、URL は変えない
                  if (focusField(event.currentTarget.getRootNode() as Document, id)) event.preventDefault();
                }}
              >
                {message}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
