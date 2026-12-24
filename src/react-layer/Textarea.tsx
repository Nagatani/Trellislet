// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { cx } from './lib/cx';
import './Textarea.css';

export interface TextareaProps extends Omit<ComponentPropsWithRef<'textarea'>, 'rows'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md' | 'lg';
  /** 内容に合わせて高さを変える。 */
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
  /** `maxLength` と併用すると残量を表示する。 */
  showCount?: boolean;
  onValueChange?: (value: string) => void;
}

export function Textarea({
  label,
  description,
  error,
  variant = 'outline',
  size = 'md',
  autoResize = true,
  minRows = 3,
  maxRows = 10,
  showCount = false,
  onValueChange,
  onChange,
  id: idProp,
  className,
  style,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(String(rest.defaultValue ?? ''));
  const text = rest.value === undefined ? typed : String(rest.value);

  useLayoutEffect(() => {
    const el = wrapRef.current?.querySelector('textarea');
    if (!el) return;
    el.style.height = 'auto';
    if (autoResize) el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, [text, autoResize, minRows, maxRows, size]);

  return (
    <Field
      id={id}
      label={label}
      description={description}
      error={error}
      required={rest.required}
      aside={showCount && (rest.maxLength ? `${text.length} / ${rest.maxLength}` : text.length)}
    >
      <div ref={wrapRef} className="tl-textarea__wrap">
        <textarea
          {...fieldAria({ id, description, error })}
          {...rest}
          id={id}
          rows={minRows}
          className={cx('tl-textarea', className)}
          style={{ '--_max-rows': maxRows, ...style } as CSSProperties}
          data-variant={variant}
          data-size={size}
          data-auto-resize={autoResize || undefined}
          onChange={(event) => {
            onChange?.(event);
            setTyped(event.currentTarget.value);
            onValueChange?.(event.currentTarget.value);
          }}
        />
      </div>
    </Field>
  );
}
