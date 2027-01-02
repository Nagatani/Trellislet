import type { ComponentPropsWithRef, ReactNode } from 'react';
import { IconButton } from './IconButton';
import { cx } from './lib/cx';
import { CloseIcon, DangerIcon, InfoIcon, SuccessIcon, WarningIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import styles from './Banner.module.css';

const ICONS = { neutral: InfoIcon, info: InfoIcon, success: SuccessIcon, warning: WarningIcon, danger: DangerIcon };

export interface BannerProps extends ComponentPropsWithRef<'div'> {
  variant?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  /** 文の後ろに置くリンクやボタン。 */
  action?: ReactNode;
  /** 渡すと閉じるボタンが付く。 */
  onClose?: (() => void) | undefined;
  closeLabel?: string;
}

/** 画面の幅いっぱいに出す、全体へのお知らせ。1 か所の結果を伝えるときは Alert を使う。 */
export function Banner({
  variant = 'neutral',
  size = 'md',
  icon,
  action,
  onClose,
  closeLabel = '閉じる',
  className,
  children,
  ...rest
}: BannerProps) {
  const { t } = useLocale();
  closeLabel = t(closeLabel);
  const Icon = ICONS[variant];
  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      {...rest}
      className={cx(styles.root, className)}
      data-variant={variant}
      data-size={size}
    >
      <span className={styles.icon}>{icon ?? <Icon />}</span>
      <div className={styles.text}>{children}</div>
      {action && <div className={styles.action}>{action}</div>}
      {onClose && <IconButton size="sm" label={closeLabel} icon={<CloseIcon />} className={styles.close} onClick={onClose} />}
    </div>
  );
}
