// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from './IconButton';
import { cx } from './lib/cx';
import { CloseIcon } from './lib/icons';
import { useModalLayer } from './lib/useModalLayer';
import { usePresence } from './lib/usePresence';
import { useLocale } from './lib/useLocale';
import './Drawer.css';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  side?: 'left' | 'right' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  closeLabel?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  side = 'right',
  size = 'md',
  closeOnOverlayClick = true,
  closeOnEscape = true,
  closeLabel = '閉じる',
  initialFocusRef,
  className,
}: DrawerProps) {
  const { t } = useLocale();
  closeLabel = t(closeLabel);
  const id = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const { mounted, state } = usePresence(open, panelRef);
  useModalLayer({ open, onClose, containerRef: panelRef, initialFocusRef, closeOnEscape });

  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(
    <div className="tl-drawer" data-state={state} data-side={side} data-size={size}>
      <div className="tl-drawer__overlay" onClick={closeOnOverlayClick ? onClose : undefined} />
      <div
        ref={panelRef}
        className={cx('tl-drawer__panel', className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        tabIndex={-1}
      >
        <header className="tl-drawer__header">
          <div>
            <h2 className="tl-drawer__title" id={`${id}-title`}>
              {title}
            </h2>
            {description && (
              <p className="tl-drawer__description" id={`${id}-description`}>
                {description}
              </p>
            )}
          </div>
          <IconButton size="sm" label={closeLabel} icon={<CloseIcon />} onClick={onClose} />
        </header>
        <div className="tl-drawer__body">{children}</div>
        {footer && <footer className="tl-drawer__footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}
