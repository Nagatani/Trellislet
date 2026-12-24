// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { SpinnerIcon } from './lib/icons';
import './Switch.css';

export interface SwitchProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'type' | 'role'> {
  label?: ReactNode;
  description?: ReactNode;
  /** `card` は枠付きで、スイッチを右端に置く。設定の一覧向け。 */
  variant?: 'plain' | 'card';
  size?: 'sm' | 'md' | 'lg';
  /** 保存中など。切り替えを止めて、つまみに進行表示を出す。 */
  loading?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function Switch({
  label,
  description,
  variant = 'plain',
  size = 'md',
  loading = false,
  onCheckedChange,
  onChange,
  onClick,
  id: idProp,
  className,
  ...rest
}: SwitchProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <div className={cx('tl-switch', className)} data-variant={variant} data-size={size}>
      <span className="tl-switch__track">
        <input
          aria-describedby={description ? `${id}-description` : undefined}
          {...rest}
          id={id}
          type="checkbox"
          role="switch"
          className="tl-switch__input"
          aria-busy={loading || undefined}
          aria-disabled={loading || undefined}
          onClick={loading ? (event) => event.preventDefault() : onClick}
          onChange={(event) => {
            // React は checkbox の onChange を click の時点で呼ぶので、preventDefault だけでは止まらない
            if (loading) return;
            onChange?.(event);
            onCheckedChange?.(event.currentTarget.checked);
          }}
        />
        <span className="tl-switch__thumb">{loading && <SpinnerIcon />}</span>
      </span>
      {label && (
        <label className="tl-switch__label" htmlFor={id}>
          {label}
        </label>
      )}
      {description && (
        <span className="tl-switch__description" id={`${id}-description`}>
          {description}
        </span>
      )}
    </div>
  );
}
