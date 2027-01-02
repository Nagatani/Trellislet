// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { IconButton } from './IconButton';
import { cx } from './lib/cx';
import { CloseIcon, DangerIcon, InfoIcon, SuccessIcon, WarningIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './Alert.css';

const ICONS = { info: InfoIcon, success: SuccessIcon, warning: WarningIcon, danger: DangerIcon };

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  appearance?: 'soft' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  title?: ReactNode;
  icon?: ReactNode;
  /** 右端に置く操作。 */
  action?: ReactNode;
  /** 渡すと閉じるボタンが付く。 */
  onClose?: (() => void) | undefined;
  closeLabel?: string;
}

export function Alert({
  variant = 'info',
  appearance = 'soft',
  size = 'md',
  title,
  icon,
  action,
  onClose,
  closeLabel = '閉じる',
  className,
  children,
  ...rest
}: AlertProps) {
  const { t } = useLocale();
  closeLabel = t(closeLabel);
  const Icon = ICONS[variant];
  return (
    <div
      role={variant === 'danger' || variant === 'warning' ? 'alert' : 'status'}
      {...rest}
      className={cx('tl-alert', className)}
      data-variant={variant}
      data-appearance={appearance}
      data-size={size}
    >
      <span className="tl-alert__icon">{icon ?? <Icon />}</span>
      <div className="tl-alert__content">
        {title && <p className="tl-alert__title">{title}</p>}
        {children && <div className="tl-alert__body">{children}</div>}
      </div>
      {action}
      {onClose && (
        <span className="tl-alert__close">
          <IconButton size="sm" label={closeLabel} icon={<CloseIcon />} onClick={onClose} />
        </span>
      )}
    </div>
  );
}
