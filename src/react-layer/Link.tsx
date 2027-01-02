// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import { ExternalLinkIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './Link.css';

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  /** `underline` は文中、`quiet` は一覧やフッター、`strong` は単独で目立たせるとき。 */
  variant?: 'underline' | 'quiet' | 'strong';
  /** 新しいタブで開き、印と読み上げの補足を付ける。 */
  external?: boolean;
  externalLabel?: string;
}

export function Link({
  variant = 'underline',
  external = false,
  externalLabel = '（新しいタブで開きます）',
  className,
  children,
  ...rest
}: LinkProps) {
  const { t } = useLocale();
  externalLabel = t(externalLabel);
  return (
    <a
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : undefined)}
      {...rest}
      className={cx('tl-link', className)}
      data-variant={variant}
    >
      {children}
      {external && (
        <>
          <ExternalLinkIcon className="tl-link__icon" />
          <span className="tl-link__note">{externalLabel}</span>
        </>
      )}
    </a>
  );
}
