// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, type ButtonProps } from './Button';
import { cx } from './lib/cx';
import { ChevronDownIcon } from './lib/icons';
import { useDismiss } from './lib/useDismiss';
import { useFloating } from './lib/useFloating';
import './Menu.css';

export interface MenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** 右端の補足（ショートカットなど）。 */
  hint?: ReactNode;
  /** 取り消せない操作として赤く示す。 */
  danger?: boolean;
  disabled?: boolean;
  /** この項目の前に区切り線を入れる。 */
  separated?: boolean;
  onSelect?: () => void;
}

export interface MenuProps extends Pick<ButtonProps, 'variant' | 'size' | 'disabled' | 'iconOnly' | 'leadingIcon'> {
  /** ボタンの文字。`iconOnly` のときは読み上げ名になる。 */
  label: string;
  items: MenuItem[];
  onSelect?: (id: string) => void;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** ボタンから開く操作の一覧。 */
export function Menu({
  label,
  items,
  onSelect,
  onOpenChange,
  variant = 'outline',
  size = 'md',
  iconOnly = false,
  leadingIcon,
  disabled,
  className,
}: MenuProps) {
  const id = useId();
  const [open, setOpenState] = useState(false);
  const start = useRef<'first' | 'last'>('first');
  const anchorRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const setOpen = (next: boolean) => {
    if (next === open) return;
    setOpenState(next);
    onOpenChange?.(next);
  };
  useFloating(open, anchorRef, listRef, { side: 'bottom', align: 'start' });
  useDismiss(open, () => setOpen(false), anchorRef, listRef);

  const enabled = () => [...(listRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [])];
  const trigger = () => anchorRef.current?.querySelector('button');

  useEffect(() => {
    if (open) enabled().at(start.current === 'first' ? 0 : -1)?.focus();
  }, [open]);

  const show = (from: 'first' | 'last') => {
    start.current = from;
    setOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const elements = enabled();
    const index = elements.indexOf(document.activeElement as HTMLElement);
    const move = (next: number) => elements.at(next % elements.length)?.focus();
    if (event.key === 'ArrowDown') move(index + 1);
    else if (event.key === 'ArrowUp') move(index - 1);
    else if (event.key === 'Home') move(0);
    else if (event.key === 'End') move(-1);
    else if (event.key === 'Tab') {
      setOpen(false);
      trigger()?.focus();
      return;
    } else if (event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey) {
      // 押した文字で始まる項目を、今の位置の次から探す
      const ordered = [...elements.slice(index + 1), ...elements.slice(0, index + 1)];
      ordered.find((el) => el.dataset.label?.toLowerCase().startsWith(event.key.toLowerCase()))?.focus();
    } else return;
    event.preventDefault();
  };

  return (
    <span ref={anchorRef} className={cx('tl-menu', className)}>
      <Button
        id={`${id}-trigger`}
        variant={variant}
        size={size}
        disabled={disabled}
        iconOnly={iconOnly}
        leadingIcon={iconOnly ? undefined : leadingIcon}
        trailingIcon={iconOnly ? undefined : <ChevronDownIcon />}
        aria-label={iconOnly ? label : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        onClick={() => (open ? setOpen(false) : show('first'))}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          show(event.key === 'ArrowDown' ? 'first' : 'last');
        }}
      >
        {iconOnly ? leadingIcon : label}
      </Button>
      {open && (
        <div
          ref={listRef}
          id={`${id}-menu`}
          role="menu"
          popover="manual"
          className="tl-menu__list"
          data-size={size}
          aria-labelledby={`${id}-trigger`}
          onKeyDown={onKeyDown}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="tl-menu__item"
              data-label={item.label}
              data-danger={item.danger || undefined}
              data-separated={item.separated || undefined}
              disabled={item.disabled}
              onPointerMove={(event) => event.currentTarget.focus()}
              onClick={() => {
                setOpen(false);
                trigger()?.focus();
                item.onSelect?.();
                onSelect?.(item.id);
              }}
            >
              <span className="tl-menu__icon">{item.icon}</span>
              <span className="tl-menu__label">{item.label}</span>
              {item.hint && <span className="tl-menu__hint">{item.hint}</span>}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}
