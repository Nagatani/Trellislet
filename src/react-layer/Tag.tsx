// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { CloseIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './Tag.css';

export interface TagProps extends ComponentPropsWithRef<'span'> {
  variant?: 'neutral' | 'accent' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  icon?: ReactNode;
  /** 渡すと削除ボタンが付く。 */
  onRemove?: (() => void) | undefined;
  removeLabel?: string;
}

export function Tag({
  variant = 'neutral',
  size = 'md',
  disabled = false,
  icon,
  onRemove,
  removeLabel,
  className,
  children,
  ...rest
}: TagProps) {
  const { t } = useLocale();
  const name = typeof children === 'string' ? t('{name}を削除', { name: children }) : t('削除');
  return (
    <span
      {...rest}
      className={cx('tl-tag', className)}
      data-variant={variant}
      data-size={size}
      data-disabled={disabled || undefined}
    >
      {icon}
      {children}
      {onRemove && (
        <button
          type="button"
          className="tl-tag__remove"
          aria-label={removeLabel ?? name}
          disabled={disabled}
          onClick={onRemove}
        >
          <CloseIcon />
        </button>
      )}
    </span>
  );
}
