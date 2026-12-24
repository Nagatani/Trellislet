// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button, type ButtonProps } from './Button';
import { cx } from './lib/cx';
import { getTabbable } from './lib/useModalLayer';
import { useControllable } from './lib/useControllable';
import { useDismiss } from './lib/useDismiss';
import { useFloating, type Side } from './lib/useFloating';
import './Popover.css';

export interface PopoverProps extends Pick<ButtonProps, 'variant' | 'size' | 'disabled' | 'leadingIcon' | 'trailingIcon'> {
  /** 開くボタンの文字。 */
  label: ReactNode;
  title?: ReactNode;
  /** `title` を置かない場合の読み上げ名。 */
  'aria-label'?: string;
  /** 中身。関数で渡すと、閉じる処理を受け取れる。 */
  children: ReactNode | ((close: () => void) => ReactNode);
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Side;
  className?: string;
}

/** ボタンのそばに出す小さな面。補足の説明や、絞り込みなどの短い入力に使う。 */
export function Popover({
  label,
  title,
  'aria-label': ariaLabel,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom',
  variant = 'outline',
  className,
  ...button
}: PopoverProps) {
  const id = useId();
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFloating(open, anchorRef, panelRef, { side: placement, align: 'start', gap: 8 });
  useDismiss(open, () => setOpen(false), anchorRef, panelRef);

  useEffect(() => {
    const panel = panelRef.current;
    if (open && panel) (getTabbable(panel)[0] ?? panel).focus({ preventScroll: true });
  }, [open]);

  const close = () => {
    setOpen(false);
    anchorRef.current?.querySelector('button')?.focus();
  };
  return (
    <span ref={anchorRef} className={cx('tl-popover', className)}>
      <Button
        {...button}
        variant={variant}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        {label}
      </Button>
      {open && (
        <div
          ref={panelRef}
          id={id}
          role="dialog"
          popover="manual"
          tabIndex={-1}
          className="tl-popover__panel"
          aria-label={ariaLabel}
          aria-labelledby={title ? `${id}-title` : undefined}
        >
          {title && (
            <p className="tl-popover__title" id={`${id}-title`}>
              {title}
            </p>
          )}
          {typeof children === 'function' ? children(close) : children}
        </div>
      )}
    </span>
  );
}
