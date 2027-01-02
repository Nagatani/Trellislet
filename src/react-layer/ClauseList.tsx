// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './ClauseList.css';

export interface Clause {
  /** ページ内リンクの宛先にもなる。 */
  id: string;
  title: ReactNode;
  body?: ReactNode;
  /** 項。2 つ目からの番号は自動で付く。 */
  paragraphs?: Array<{ text: ReactNode; items?: ReactNode[] }>;
}

export interface ClauseListProps {
  clauses: Clause[];
  /** 最初の条の番号。章を分けるときに使う。 */
  start?: number;
  /** `article` は「第 1 条」、`decimal` は「1.」。 */
  numbering?: 'article' | 'decimal';
  size?: 'sm' | 'md' | 'lg';
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

/** 規約や契約書の条文。条・項・号の番号を自動で付ける。 */
export function ClauseList({ clauses, start = 1, numbering = 'article', size = 'md', headingLevel = 3, className }: ClauseListProps) {
  const { t } = useLocale();
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cx('tl-clause-list', className)} data-size={size}>
      {clauses.map((clause, index) => (
        <section key={clause.id} id={clause.id} aria-labelledby={`${clause.id}-title`} className="tl-clause-list__clause">
          <Heading id={`${clause.id}-title`} className="tl-clause-list__title">
            <span className="tl-clause-list__number">{numbering === 'article' ? t('第{number}条', { number: start + index }) : `${start + index}.`}</span>
            {numbering === 'article' ? <>{t('（')}{clause.title}{t('）')}</> : clause.title}
          </Heading>
          {clause.body && <div className="tl-clause-list__body">{clause.body}</div>}
          {clause.paragraphs && (
            <ol className="tl-clause-list__paragraphs">
              {clause.paragraphs.map((paragraph, at) => (
                <li key={at} className="tl-clause-list__paragraph">
                  <span className="tl-clause-list__mark">{at + 1}</span>
                  <div className="tl-clause-list__text">
                    {paragraph.text}
                    {paragraph.items && (
                      <ol className="tl-clause-list__items">
                        {paragraph.items.map((item, no) => (
                          <li key={no} className="tl-clause-list__paragraph">
                            <span className="tl-clause-list__mark">({no + 1})</span>
                            <div className="tl-clause-list__text">{item}</div>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
