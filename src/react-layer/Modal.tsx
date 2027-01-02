// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from './IconButton';
import { cx } from './lib/cx';
import { CloseIcon } from './lib/icons';
import { useModalLayer } from './lib/useModalLayer';
import { usePresence } from './lib/usePresence';
import { useLocale } from './lib/useLocale';
import './Modal.css';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** 操作ボタンなど。下端に固定され、本文だけがスクロールする。 */
  footer?: ReactNode;
  /** `alert` は取り消せない操作の確認用。背面クリックでは閉じない。 */
  variant?: 'default' | 'alert';
  size?: 'sm' | 'md' | 'lg';
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  closeLabel?: string;
  /** 開いたときにフォーカスする要素。中身に `data-autofocus` を付けても指定できる。 */
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  variant = 'default',
  size = 'md',
  closeOnOverlayClick = variant !== 'alert',
  closeOnEscape = true,
  closeLabel = '閉じる',
  initialFocusRef,
  className,
}: ModalProps) {
  const { t } = useLocale();
  closeLabel = t(closeLabel);
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const { mounted, state } = usePresence(open, panelRef);
  useModalLayer({ open, onClose, containerRef: panelRef, initialFocusRef, closeOnEscape });

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(
    <div className="tl-modal" data-state={state} data-size={size} data-variant={variant}>
      <div className="tl-modal__overlay" onClick={closeOnOverlayClick ? onClose : undefined} />
      <div
        ref={panelRef}
        className={cx('tl-modal__panel', className)}
        role={variant === 'alert' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        tabIndex={-1}
      >
        <header className="tl-modal__header">
          <h2 className="tl-modal__title" id={`${id}-title`}>
            {title}
          </h2>
          {description && (
            <p className="tl-modal__description" id={`${id}-description`}>
              {description}
            </p>
          )}
        </header>
        {children && <div className="tl-modal__body">{children}</div>}
        {footer && <footer className="tl-modal__footer">{footer}</footer>}
        {/* 見た目は右上。DOM では最後に置き、最初のフォーカスが本文の操作へ向くようにする */}
        <span className="tl-modal__close">
          <IconButton size="sm" label={closeLabel} icon={<CloseIcon />} onClick={onClose} />
        </span>
      </div>
    </div>,
    document.body,
  );
}
