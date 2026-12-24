// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useControllable } from './lib/useControllable';
import './Tabs.css';

export interface TabItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  content?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  /** タブ全体の読み上げ名。 */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'line' | 'pill';
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'horizontal' | 'vertical';
  /** 選択中のタブに合わせてパネルを表示する。false ならタブ列だけを出す。 */
  showPanel?: boolean;
  className?: string;
}

export function Tabs({
  items,
  label,
  value: valueProp,
  defaultValue,
  onValueChange,
  variant = 'line',
  size = 'md',
  orientation = 'horizontal',
  showPanel = true,
  className,
}: TabsProps) {
  const id = useId();
  const firstEnabled = items.find((item) => !item.disabled)?.value ?? '';
  const [value, setValue] = useControllable(valueProp, defaultValue ?? firstEnabled, onValueChange);
  const listRef = useRef<HTMLDivElement>(null);
  const selectedIndex = items.findIndex((item) => item.value === value);
  const selected = items[selectedIndex];

  // 選択中のタブの位置と大きさを測り、インジケーターを重ねる
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelector<HTMLElement>('[aria-selected="true"]');
      list.style.setProperty('--_x', `${tab?.offsetLeft ?? 0}px`);
      list.style.setProperty('--_y', `${tab?.offsetTop ?? 0}px`);
      list.style.setProperty('--_w', `${tab?.offsetWidth ?? 0}px`);
      list.style.setProperty('--_h', `${tab?.offsetHeight ?? 0}px`);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    for (const tab of list.querySelectorAll('[role="tab"]')) observer.observe(tab);
    return () => observer.disconnect();
  }, [value, items, size, variant, orientation]);

  const onKeyDown = (event: KeyboardEvent) => {
    const [prev, next] = orientation === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    const enabled = items.map((item, index) => ({ item, index })).filter(({ item }) => !item.disabled);
    const at = enabled.findIndex(({ index }) => index === selectedIndex);
    const target =
      event.key === next
        ? enabled[(at + 1) % enabled.length]
        : event.key === prev
          ? enabled.at(at <= 0 ? -1 : at - 1)
          : event.key === 'Home'
            ? enabled[0]
            : event.key === 'End'
              ? enabled.at(-1)
              : undefined;
    if (!target) return;
    event.preventDefault();
    setValue(target.item.value);
    const tab = listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[target.index];
    tab?.focus();
    tab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <div
      className={cx('tl-tabs', className)}
      data-variant={variant}
      data-size={size}
      data-orientation={orientation}
    >
      <div
        ref={listRef}
        className="tl-tabs__list"
        role="tablist"
        aria-label={label}
        aria-orientation={orientation}
        onKeyDown={onKeyDown}
      >
        {items.map((item, index) => (
          <button
            key={item.value}
            id={`${id}-tab-${index}`}
            type="button"
            role="tab"
            className="tl-tabs__tab"
            aria-selected={index === selectedIndex}
            aria-controls={showPanel && index === selectedIndex ? `${id}-panel-${index}` : undefined}
            tabIndex={index === selectedIndex || (selectedIndex < 0 && item.value === firstEnabled) ? 0 : -1}
            disabled={item.disabled}
            onClick={() => setValue(item.value)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
        <span className="tl-tabs__indicator" aria-hidden="true" />
      </div>
      {showPanel && selected && (
        <div
          key={selected.value}
          id={`${id}-panel-${selectedIndex}`}
          className="tl-tabs__panel"
          role="tabpanel"
          aria-labelledby={`${id}-tab-${selectedIndex}`}
          tabIndex={0}
        >
          {selected.content}
        </div>
      )}
    </div>
  );
}
