import { useEffect, useId, useRef, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { CheckIcon, MinusIcon } from './lib/icons';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'type'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** `card` は枠付きで、全体が押せる領域になる。 */
  variant?: 'plain' | 'card';
  size?: 'sm' | 'md' | 'lg';
  /** 一部だけ選択された状態。 */
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function Checkbox({
  label,
  description,
  error,
  variant = 'plain',
  size = 'md',
  indeterminate = false,
  onCheckedChange,
  onChange,
  id: idProp,
  className,
  ...rest
}: CheckboxProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const boxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const input = boxRef.current?.querySelector('input');
    if (input) input.indeterminate = indeterminate;
  }, [indeterminate, rest.checked]);

  const describedBy = [error && `${id}-error`, description && `${id}-description`].filter(Boolean).join(' ');
  return (
    <div className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      <span ref={boxRef} className={styles.box}>
        <input
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : undefined}
          {...rest}
          id={id}
          type="checkbox"
          className={styles.input}
          onChange={(event) => {
            onChange?.(event);
            onCheckedChange?.(event.currentTarget.checked);
          }}
        />
        <CheckIcon className={styles.check} strokeWidth={3} />
        <MinusIcon className={styles.dash} strokeWidth={3} />
      </span>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      {description && (
        <span className={styles.description} id={`${id}-description`}>
          {description}
        </span>
      )}
      {error && (
        <span className={styles.error} id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  );
}
