// src/components から `npm run generate` で生成。直接編集しない。
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { CloseIcon, DangerIcon, InfoIcon, SpinnerIcon, SuccessIcon, WarningIcon } from './lib/icons';
import './Toast.css';

const ICONS = {
  neutral: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  danger: DangerIcon,
};

export interface ToastOptions {
  /** 同じ id で呼ぶと、表示中の通知を置き換える（保存中 → 完了 など）。 */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  variant?: keyof typeof ICONS;
  /** 省略時は variant に応じたアイコン。loading 中は進行表示が優先される。 */
  icon?: ReactNode;
  loading?: boolean;
  /** 自動で消えるまでのミリ秒。0 なら閉じるまで残る。既定は 5000、loading 中は 0。 */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastItem extends ToastOptions {
  id: string;
  revision: number;
}

interface ToastApi {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast は ToastProvider の内側で使ってください');
  return api;
}

export interface ToastProviderProps {
  children: ReactNode;
  position?: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center';
  size?: 'sm' | 'md' | 'lg';
  /** 同時に表示する件数。超えた分は古いものから消える。 */
  limit?: number;
  regionLabel?: string;
  closeLabel?: string;
}

export function ToastProvider({
  children,
  position = 'bottom-right',
  size = 'md',
  limit = 4,
  regionLabel = '通知',
  closeLabel = '通知を閉じる',
}: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const count = useRef(0);
  useEffect(() => setReady(true), []);

  const dismiss = useCallback((id: string) => setItems((prev) => prev.filter((item) => item.id !== id)), []);
  const toast = useCallback(
    (options: ToastOptions) => {
      const revision = ++count.current;
      const item = { ...options, id: options.id ?? `toast-${revision}`, revision };
      setItems((prev) =>
        prev.some((other) => other.id === item.id)
          ? prev.map((other) => (other.id === item.id ? item : other))
          : [...prev, item].slice(-limit),
      );
      return item.id;
    },
    [limit],
  );
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  // 消えた通知の上にポインタが残っていても、停止したままにしない
  useEffect(() => {
    if (items.length === 0) setPaused(false);
  }, [items.length]);

  return (
    <ToastContext value={api}>
      {children}
      {ready &&
        createPortal(
          <section
            className="tl-toast"
            data-position={position}
            data-size={size}
            aria-label={regionLabel}
            aria-live="polite"
            aria-relevant="additions text"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {items.map((item) => (
              <ToastCard key={item.id} item={item} paused={paused} closeLabel={closeLabel} onDismiss={dismiss} />
            ))}
          </section>,
          document.body,
        )}
    </ToastContext>
  );
}

function ToastCard({ item, paused, closeLabel, onDismiss }: {
  item: ToastItem;
  paused: boolean;
  closeLabel: string;
  onDismiss: (id: string) => void;
}) {
  const { id, title, description, variant = 'neutral', icon, loading = false, action, revision } = item;
  const duration = item.duration ?? (loading ? 0 : 5000);
  const Icon = ICONS[variant];

  useEffect(() => {
    if (paused || duration <= 0) return;
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [paused, duration, id, revision, onDismiss]);

  return (
    <div
      className="tl-toast__toast"
      data-variant={variant}
      role={variant === 'danger' ? 'alert' : undefined}
      aria-busy={loading || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onDismiss(id);
      }}
    >
      <span className="tl-toast__icon">
        {loading ? <SpinnerIcon /> : (icon ?? <Icon />)}
      </span>
      <div className="tl-toast__content">
        <p className="tl-toast__title">{title}</p>
        {description && <p className="tl-toast__description">{description}</p>}
      </div>
      {action && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            action.onClick();
            onDismiss(id);
          }}
        >
          {action.label}
        </Button>
      )}
      <IconButton size="sm" label={closeLabel} icon={<CloseIcon />} onClick={() => onDismiss(id)} />
    </div>
  );
}
