// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './FormSection.css';

export interface FormSectionProps extends Omit<ComponentPropsWithRef<'section'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** 「第 1 項」「1」など、見出しの前の番号。 */
  number?: ReactNode;
  /** 見出しの横の印。 */
  requirement?: 'required' | 'optional';
  /** `split` は見出しを左に置く。狭い画面では自動で縦に並ぶ。 */
  layout?: 'split' | 'stacked';
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** 申請書や設定画面の、項目のまとまり。続けて並べると罫線で区切られる。 */
export function FormSection({
  title,
  description,
  number,
  requirement,
  layout = 'split',
  headingLevel = 3,
  className,
  children,
  ...rest
}: FormSectionProps) {
  const { t } = useLocale();
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <section aria-labelledby={id} {...rest} className={cx('tl-form-section', className)} data-layout={layout}>
      <div className="tl-form-section__intro">
        <Heading className="tl-form-section__title" id={id}>
          {number !== undefined && <span className="tl-form-section__number">{number}</span>}
          {title}
          {requirement && (
            <span className="tl-form-section__requirement" data-requirement={requirement}>
              {requirement === 'required' ? t('必須') : t('任意')}
            </span>
          )}
        </Heading>
        {description && <p className="tl-form-section__description">{description}</p>}
      </div>
      <div className="tl-form-section__fields">{children}</div>
    </section>
  );
}
