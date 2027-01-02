// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { SearchIcon, SpinnerIcon } from './lib/icons';
import { useModalLayer } from './lib/useModalLayer';
import { usePresence } from './lib/usePresence';
import { useLocale } from './lib/useLocale';
import './CommandPalette.css';

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  /** 右端に出す補足（ショートカットなど）。 */
  hint?: string;
  /** 表示しない検索語。別名や読みがな。 */
  keywords?: string;
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: CommandItem[];
  /** ⌘K / Ctrl+K で開閉する。 */
  hotkey?: boolean;
  label?: string;
  placeholder?: string;
  empty?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function CommandPalette({
  open,
  onOpenChange,
  commands,
  hotkey = true,
  label = 'コマンドパレット',
  placeholder = 'コマンドを検索',
  empty = '一致するコマンドがありません',
  size = 'md',
  loading = false,
}: CommandPaletteProps) {
  const { t } = useLocale();
  label = t(label);
  placeholder = t(placeholder);
  empty = t(empty);
  const latest = useRef({ open, onOpenChange });
  useEffect(() => {
    latest.current = { open, onOpenChange };
  });

  useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      event.preventDefault();
      latest.current.onOpenChange(!latest.current.open);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hotkey]);

  const panelRef = useRef<HTMLDivElement>(null);
  const { mounted, state } = usePresence(open, panelRef);
  if (!mounted || typeof document === 'undefined') return null;
  // 開くたびに作り直し、前回の検索語を残さない
  return createPortal(
    <Palette {...{ state, panelRef, onOpenChange, commands, label, placeholder, empty, size, loading }} />,
    document.body,
  );
}

type PaletteProps = Required<Omit<CommandPaletteProps, 'open' | 'hotkey'>> & {
  state: 'open' | 'closing';
  panelRef: RefObject<HTMLDivElement | null>;
};

function Palette({ state, panelRef, onOpenChange, commands, label, placeholder, empty, size, loading }: PaletteProps) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const close = () => onOpenChange(false);
  useModalLayer({ open: state === 'open', onClose: close, containerRef: panelRef });

  // 同じグループをまとめ、キー操作の順番と見た目の順番をそろえる
  const { groups, items } = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const map = new Map<string, CommandItem[]>();
    for (const command of commands) {
      // グループ名は対象にしない。一致すると、無関係な項目がまとめて残ってしまう
      const text = `${command.label} ${command.keywords ?? ''}`.toLowerCase();
      if (command.disabled || !words.every((word) => text.includes(word))) continue;
      const group = command.group ?? '';
      map.set(group, [...(map.get(group) ?? []), command]);
    }
    return { groups: [...map], items: [...map.values()].flat() };
  }, [commands, query]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [active, items]);

  const run = (command: CommandItem | undefined) => {
    if (!command) return;
    close();
    command.onSelect();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return; // 日本語変換の確定で実行しない
    const count = items.length;
    const moves: Record<string, number> = {
      ArrowDown: (active + 1) % count,
      ArrowUp: (active - 1 + count) % count,
      PageDown: Math.min(active + 5, count - 1),
      PageUp: Math.max(active - 5, 0),
    };
    const next = moves[event.key];
    if (next !== undefined) {
      event.preventDefault();
      if (count > 0) setActive(next);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(items[active]);
    }
  };

  return (
    <div className="tl-command-palette" data-state={state} data-size={size}>
      <div className="tl-command-palette__overlay" onClick={close} />
      <div ref={panelRef} className="tl-command-palette__panel" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <div className="tl-command-palette__search">
          {loading ? <SpinnerIcon /> : <SearchIcon />}
          <input
            className="tl-command-palette__input"
            type="text"
            role="combobox"
            aria-label={label}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={`${id}-list`}
            aria-activedescendant={items[active] ? `${id}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <kbd className="tl-command-palette__key">esc</kbd>
        </div>
        <div
          ref={listRef}
          id={`${id}-list`}
          className="tl-command-palette__list"
          role="listbox"
          aria-label={label}
          aria-busy={loading || undefined}
          onMouseDown={(event) => event.preventDefault()}
        >
          {groups.map(([group, members]) => (
            <div key={group} role="group" aria-label={group || undefined}>
              {group && (
                <div className="tl-command-palette__group" aria-hidden="true">
                  {group}
                </div>
              )}
              {members.map((command) => {
                const index = items.indexOf(command);
                return (
                  <div
                    key={command.id}
                    id={`${id}-${index}`}
                    role="option"
                    aria-selected={index === active}
                    className="tl-command-palette__item"
                    onPointerMove={() => setActive(index)}
                    onClick={() => run(command)}
                  >
                    {command.icon}
                    <span className="tl-command-palette__label">{command.label}</span>
                    {command.hint && <span className="tl-command-palette__hint">{command.hint}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {items.length === 0 && !loading && (
          <p className="tl-command-palette__empty" role="status">
            {empty}
          </p>
        )}
      </div>
    </div>
  );
}
