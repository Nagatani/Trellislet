import type { ReactNode } from 'react';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
import { useLocale } from './lib/useLocale';
import styles from './SideNav.module.css';

export interface SideNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  href?: string;
  /** 右端の件数や印。 */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface SideNavGroup {
  title?: string;
  items: SideNavItem[];
}

export interface SideNavProps {
  groups: SideNavGroup[];
  /** 今の画面の id。 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  header?: ReactNode;
  footer?: ReactNode;
  /** `solid` は紺色などの濃い面にする、業務システム風の見た目。 */
  variant?: 'plain' | 'solid';
  size?: 'sm' | 'md' | 'lg';
  /** アイコンだけに畳む。文字は読み上げと title に残る。 */
  collapsed?: boolean;
  label?: string;
  className?: string;
}

/** 画面の左に置く案内。 */
export function SideNav({
  groups,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  header,
  footer,
  variant = 'plain',
  size = 'md',
  collapsed = false,
  label = 'メインメニュー',
  className,
}: SideNavProps) {
  const { t } = useLocale();
  label = t(label);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  return (
    <nav
      aria-label={label}
      className={cx(styles.root, className)}
      data-variant={variant}
      data-size={size}
      data-collapsed={collapsed || undefined}
    >
      {header && <div className={styles.header}>{header}</div>}
      {groups.map((group, index) => (
        <div key={group.title ?? index}>
          {group.title && <p className={styles.title}>{group.title}</p>}
          <ul className={styles.list} aria-label={group.title}>
            {group.items.map((item) => {
              const Tag = item.href && !item.disabled ? 'a' : 'button';
              return (
                <li key={item.id}>
                  <Tag
                    {...(Tag === 'a' ? { href: item.href } : { type: 'button' as const, disabled: item.disabled })}
                    className={styles.item}
                    aria-current={item.id === value ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setValue(item.id)}
                  >
                    {item.icon && <span className={styles.icon}>{item.icon}</span>}
                    <span className={styles.label}>{item.label}</span>
                    {item.badge !== undefined && <span className={styles.badge}>{item.badge}</span>}
                  </Tag>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {footer && <div className={styles.footer}>{footer}</div>}
    </nav>
  );
}
