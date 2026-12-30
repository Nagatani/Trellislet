// src/components から `npm run generate` で生成。直接編集しない。
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { ChevronRightIcon, FileIcon, FolderIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import './TreeView.css';

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  /** 右端の補足（件数など）。 */
  meta?: ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
}

export interface TreeViewProps {
  nodes: TreeNode[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  expanded?: string[] | undefined;
  defaultExpanded?: string[] | undefined;
  onExpandedChange?: ((ids: string[]) => void) | undefined;
  /** フォルダーと書類のアイコンを付ける。 */
  icons?: boolean;
  /** 階層を示す縦線。 */
  guides?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label: string;
  className?: string;
}

interface Row {
  node: TreeNode;
  level: number;
  parent?: string | undefined;
  index: number;
  count: number;
}

/** フォルダーや組織図など、階層のある一覧。 */
export function TreeView({
  nodes,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  icons = true,
  guides = true,
  size = 'md',
  label,
  className,
}: TreeViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, onExpandedChange);
  const [cursor, setCursor] = useState(value);

  const flatten = (list: TreeNode[], level: number, parent?: string): Row[] =>
    list.flatMap((node, index) => [
      { node, level, parent, index, count: list.length },
      ...(node.children && expanded.includes(node.id) ? flatten(node.children, level + 1, node.id) : []),
    ]);
  const rows = flatten(nodes, 1);
  // 見えていない行を指していたら、先頭の行で受ける
  const current = rows.find((row) => row.node.id === cursor) ?? rows[0];

  const toggle = (id: string) =>
    setExpanded(expanded.includes(id) ? expanded.filter((other) => other !== id) : [...expanded, id]);
  const focus = (row: Row | undefined) => {
    if (!row) return;
    setCursor(row.node.id);
    rootRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]')[rows.indexOf(row)]?.focus();
  };
  const select = (node: TreeNode) => {
    if (!node.disabled) setValue(node.id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!current) return;
    const { node, parent } = current;
    const at = rows.indexOf(current);
    const open = expanded.includes(node.id);
    if (event.key === 'ArrowDown') focus(rows[at + 1]);
    else if (event.key === 'ArrowUp') focus(rows[at - 1]);
    else if (event.key === 'Home') focus(rows[0]);
    else if (event.key === 'End') focus(rows.at(-1));
    else if (event.key === 'ArrowRight') {
      if (node.children && !open) toggle(node.id);
      else if (node.children) focus(rows[at + 1]);
    } else if (event.key === 'ArrowLeft') {
      if (node.children && open) toggle(node.id);
      else focus(rows.find((row) => row.node.id === parent));
    } else if (event.key === 'Enter' || event.key === ' ') select(node);
    else return;
    event.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      role="tree"
      aria-label={label}
      className={cx('tl-tree-view', className)}
      data-size={size}
      data-guides={guides || undefined}
      onKeyDown={onKeyDown}
    >
      {rows.map(({ node, level, index, count }) => {
        const open = expanded.includes(node.id);
        return (
          <div
            key={node.id}
            role="treeitem"
            className="tl-tree-view__item"
            style={{ '--_level': level - 1 } as object}
            tabIndex={node === current?.node ? 0 : -1}
            aria-level={level}
            aria-posinset={index + 1}
            aria-setsize={count}
            aria-expanded={node.children ? open : undefined}
            aria-selected={node.id === value}
            aria-disabled={node.disabled || undefined}
            onFocus={() => setCursor(node.id)}
            onClick={() => select(node)}
          >
            <span className="tl-tree-view__guide" aria-hidden="true" />
            <span
              className="tl-tree-view__toggle"
              data-open={open || undefined}
              onClick={(event) => {
                if (!node.children) return;
                event.stopPropagation();
                toggle(node.id);
              }}
            >
              {node.children && <ChevronRightIcon />}
            </span>
            {(node.icon ?? icons) && (
              <span className="tl-tree-view__icon">{node.icon ?? (node.children ? <FolderIcon /> : <FileIcon />)}</span>
            )}
            <span className="tl-tree-view__label">{node.label}</span>
            {node.meta !== undefined && <span className="tl-tree-view__meta">{node.meta}</span>}
          </div>
        );
      })}
    </div>
  );
}
