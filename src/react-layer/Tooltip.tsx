// src/components から `npm run generate` で生成。直接編集しない。
import { cloneElement, useEffect, useId, useRef, useState, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { useFloating, type Side } from './lib/useFloating';
import './Tooltip.css';

export interface TooltipProps {
  /** 補足の短い文。操作できる要素は入れない。 */
  content: ReactNode;
  /** フォーカスできる要素をひとつ渡す。 */
  children: ReactElement<HTMLAttributes<HTMLElement>>;
  placement?: Side;
  variant?: 'inverse' | 'surface';
  size?: 'sm' | 'md' | 'lg';
  /** ポインタを乗せてから表示するまでのミリ秒。フォーカス時は即座に表示する。 */
  delay?: number;
  disabled?: boolean;
}

export function Tooltip({
  content,
  children,
  placement = 'top',
  variant = 'inverse',
  size = 'md',
  delay = 300,
  disabled = false,
}: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const visible = open && !disabled;
  useFloating(visible, anchorRef, tipRef, { side: placement, gap: 8 });

  const schedule = (next: boolean, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), ms);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!visible) return;
    // capture で先に受け取り、Esc では Tooltip だけを消す
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      clearTimeout(timer.current);
      setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [visible]);

  const describedBy = [children.props['aria-describedby'], visible && id].filter(Boolean).join(' ');
  return (
    <span
      ref={anchorRef}
      className="tl-tooltip"
      onPointerEnter={(event) => event.pointerType !== 'touch' && schedule(true, delay)}
      onPointerLeave={() => schedule(false, 100)}
      onFocus={(event) => {
        // クリックによるフォーカスでは出さない
        if (event.target.matches(':focus-visible')) schedule(true, 0);
      }}
      onBlur={() => schedule(false, 0)}
    >
      {cloneElement(children, { 'aria-describedby': describedBy || undefined })}
      {visible && (
        <span
          ref={tipRef}
          id={id}
          role="tooltip"
          popover="manual"
          className="tl-tooltip__tip"
          data-variant={variant}
          data-size={size}
        >
          {content}
        </span>
      )}
    </span>
  );
}
