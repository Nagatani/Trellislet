// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './Timeline.css';

export interface TimelineItem {
  id: string;
  title: ReactNode;
  /** 日時。`dateTime` を添えると機械にも読める。 */
  time?: ReactNode;
  dateTime?: string;
  description?: ReactNode;
  icon?: ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
}

export interface TimelineProps {
  items: TimelineItem[];
  /** `ledger` は日時を左の列にそろえる、台帳のような形。 */
  variant?: 'line' | 'ledger';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

/** 出来事を時間の順に並べる。操作の履歴や沿革に使う。 */
export function Timeline({ items, variant = 'line', size = 'md', label = '履歴', className }: TimelineProps) {
  const { t } = useLocale();
  label = t(label);
  return (
    <ol aria-label={label} className={cx('tl-timeline', className)} data-variant={variant} data-size={size}>
      {items.map((item) => (
        <li key={item.id} className="tl-timeline__item" data-tone={item.tone ?? 'neutral'}>
          {item.time !== undefined && (
            <time className="tl-timeline__time" dateTime={item.dateTime}>
              {item.time}
            </time>
          )}
          <span className="tl-timeline__marker" data-icon={item.icon ? true : undefined} aria-hidden="true">
            {item.icon}
          </span>
          <div className="tl-timeline__content">
            <p className="tl-timeline__title">{item.title}</p>
            {item.description && <div className="tl-timeline__description">{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
