// src/components から `npm run generate` で生成。直接編集しない。
import { useState, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { ChevronRightIcon, MoreIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './Breadcrumb.css';

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  /** 上の階層から順に。最後が今の画面。 */
  items: BreadcrumbItem[];
  separator?: 'chevron' | 'slash';
  size?: 'sm' | 'md' | 'lg';
  /** これより多い階層は、間を「…」にまとめる。 */
  maxItems?: number;
  label?: string;
  className?: string;
}

/** 今いる場所を階層で示す。 */
export function Breadcrumb({
  items,
  separator = 'chevron',
  size = 'md',
  maxItems = Infinity,
  label = 'パンくずリスト',
  className,
}: BreadcrumbProps) {
  const { t } = useLocale();
  label = t(label);
  const [expanded, setExpanded] = useState(false);
  const collapsed = !expanded && items.length > Math.max(3, maxItems);
  const hidden = collapsed ? items.length - Math.max(3, maxItems) + 1 : 0;
  const mark = separator === 'slash' ? '/' : <ChevronRightIcon />;
  return (
    <nav aria-label={label} className={cx('tl-breadcrumb', className)} data-size={size}>
      <ol className="tl-breadcrumb__list">
        {items.map((item, index) => {
          if (index > 1 && index <= hidden) return null;
          const last = index === items.length - 1;
          const Tag = item.href ? 'a' : 'button';
          return (
            <li key={index} className="tl-breadcrumb__item">
              {index > 0 && (
                <span className="tl-breadcrumb__separator" aria-hidden="true">
                  {mark}
                </span>
              )}
              {hidden > 0 && index === 1 ? (
                <button type="button" className="tl-breadcrumb__link" aria-label={t('省略した階層を表示')} onClick={() => setExpanded(true)}>
                  <MoreIcon />
                </button>
              ) : last || (!item.href && !item.onClick) ? (
                <span className="tl-breadcrumb__text" aria-current={last ? 'page' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Tag {...(item.href ? { href: item.href } : { type: 'button' as const })} className="tl-breadcrumb__link" onClick={item.onClick}>
                  {item.label}
                </Tag>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
