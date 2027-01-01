// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { SpinnerIcon } from './lib/icons';
import './Button.css';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  /** 処理中の表示にして操作を止める。フォーカスは失われない。 */
  loading?: boolean;
  /**
   * 押すたびにオンとオフが切り替わるボタンにする。今の状態を渡す。省略時の variant は `outline` になる。
   * オンの見た目が付くのは `secondary` `outline` `ghost`。ラベルは、オンとオフで変えない。
   */
  pressed?: boolean | undefined;
  /** アイコンだけの正方形ボタンにする。通常は IconButton を使う。 */
  iconOnly?: boolean;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

export function Button({
  pressed,
  variant = pressed === undefined ? 'primary' : 'outline',
  size = 'md',
  loading = false,
  iconOnly = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  type = 'button',
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx('tl-button', className)}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      data-full-width={fullWidth || undefined}
      data-loading={loading || undefined}
      aria-pressed={pressed ?? rest['aria-pressed']}
      aria-busy={loading || undefined}
      aria-disabled={loading || rest['aria-disabled']}
      onClick={loading ? (event) => event.preventDefault() : onClick}
    >
      {loading && (
        <span className="tl-button__spinner">
          <SpinnerIcon />
        </span>
      )}
      <span className="tl-button__content">
        {leadingIcon && <span className="tl-button__icon">{leadingIcon}</span>}
        {children}
        {trailingIcon && <span className="tl-button__icon">{trailingIcon}</span>}
      </span>
    </button>
  );
}
