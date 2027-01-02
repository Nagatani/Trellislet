import { h, icon, patch, type Content } from './lib/render';
import { setAttribute, TlElement } from './tl-base';

// #region styles: TreeView
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-tree-view {
  --_indent: 1.25em;

  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-snug);
}

.tl-tree-view[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-tree-view[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-tree-view__item {
  position: relative;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: var(--tl-target);
  gap: 0.375em;
  padding: 0.3em 0.5em 0.3em 0.25em;
  border-radius: var(--tl-radius-sm);
  cursor: pointer;
}

.tl-tree-view__item:hover {
  background: var(--tl-surface-sunken);
}

.tl-tree-view__item[aria-selected='true'] {
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
  font-weight: var(--tl-weight-medium);
}

.tl-tree-view__item:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-tree-view__item[aria-disabled='true'] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-tree-view__guide {
  flex: none;
  align-self: stretch;
  width: calc(var(--_level) * var(--_indent));
  margin-block: -0.3em;
  margin-inline-end: -0.375em;
}

.tl-tree-view[data-guides] .tl-tree-view__guide {
  background: repeating-linear-gradient(
    to right,
    transparent 0 calc(0.6em - 1px),
    var(--tl-border) calc(0.6em - 1px) 0.6em,
    transparent 0.6em var(--_indent)
  );
}

.tl-tree-view__toggle {
  display: inline-flex;
  flex: none;
  justify-content: center;
  width: 1.2em;
  color: var(--tl-text-muted);
}

.tl-tree-view__toggle > svg {
  transition: transform var(--tl-duration-fast);
}

.tl-tree-view__toggle[data-open] > svg {
  transform: rotate(90deg);
}

.tl-tree-view__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.1em;
}

.tl-tree-view__label {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.tl-tree-view__meta {
  flex: none;
  color: var(--tl-text-muted);
  font-size: 0.875em;
  font-variant-numeric: tabular-nums;
  font-weight: var(--tl-weight-regular);
}

@media (prefers-reduced-motion: reduce) {
  .tl-tree-view__toggle > svg {
    transition: none;
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-tree-view__item[aria-selected='true'] {
    --tl-focus: HighlightText;

    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  .tl-tree-view__item[aria-selected='true'] .tl-tree-view__guide {
    background: none;
  }

  .tl-tree-view__item[aria-selected='true'] * {
    color: inherit;
  }
}
`;
// #endregion

export interface TreeNode {
  id: string;
  label: string;
  /** 右端の補足（件数など）。 */
  meta?: Content;
  children?: TreeNode[];
  disabled?: boolean;
}

interface Row {
  node: TreeNode;
  level: number;
  parent?: string | undefined;
  index: number;
  count: number;
}

/**
 * ```html
 * <tl-tree-view label="社内文書" expanded='["rules"]'
 *   nodes='[{"id":"rules","label":"社内規程","children":[{"id":"work","label":"就業規則.pdf"}]}]'></tl-tree-view>
 * ```
 *
 * - `no-icons` でフォルダーと書類のアイコン、`no-guides` で階層の縦線を消す
 * - スロット：`icon-（項目の id）`
 * - イベント：`tl-change`（`detail.value` は項目の id）、`tl-toggle`（`detail` は `{ id, open, expanded }`）
 */
export class TlTreeView extends TlElement {
  static override props = { value: '', label: '', noIcons: false, noGuides: false, size: 'md' };
  static override data = { nodes: [], expanded: [] };
  static override styles = `${styles}
:host { display: block; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare value: string;
  declare label: string;
  declare noIcons: boolean;
  declare noGuides: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare nodes: TreeNode[];
  declare expanded: string[];
  private cursor?: string;

  protected template() {
    return '<div class="tl-tree-view" part="base" role="tree"></div>';
  }

  protected override setup() {
    this.watchChildren();
    this.$('.tl-tree-view').addEventListener('keydown', (event) => this.onKeyDown(event));
  }

  private rows(): Row[] {
    const { expanded } = this;
    const flatten = (list: TreeNode[], level: number, parent?: string): Row[] =>
      list.flatMap((node, index) => [
        { node, level, parent, index, count: list.length },
        ...(node.children && expanded.includes(node.id) ? flatten(node.children, level + 1, node.id) : []),
      ]);
    return flatten(this.nodes, 1);
  }

  /** 見えていない行を指していたら、先頭の行で受ける。 */
  private current(rows: Row[]): Row | undefined {
    return rows.find(({ node }) => node.id === (this.cursor ?? this.value)) ?? rows[0];
  }

  private toggle(id: string) {
    const { expanded } = this;
    const open = !expanded.includes(id);
    this.expanded = open ? [...expanded, id] : expanded.filter((other) => other !== id);
    this.emit('tl-toggle', { id, open, expanded: this.expanded });
  }

  private select(node: TreeNode) {
    if (node.disabled || node.id === this.value) return;
    this.value = node.id;
    this.emit('tl-change', { value: node.id });
  }

  private onKeyDown(event: KeyboardEvent) {
    const rows = this.rows();
    const current = this.current(rows);
    if (!current) return;
    const { node, parent } = current;
    const at = rows.indexOf(current);
    const open = this.expanded.includes(node.id);
    const focus = (row: Row | undefined) => {
      if (row) this.root.querySelectorAll<HTMLElement>('[role="treeitem"]')[rows.indexOf(row)]?.focus();
    };
    const { key } = event;
    if (key === 'ArrowDown') focus(rows[at + 1]);
    else if (key === 'ArrowUp') focus(rows[at - 1]);
    else if (key === 'Home') focus(rows[0]);
    else if (key === 'End') focus(rows.at(-1));
    else if (key === 'ArrowRight') {
      if (node.children && !open) this.toggle(node.id);
      else if (node.children) focus(rows[at + 1]);
    } else if (key === 'ArrowLeft') {
      if (node.children && open) this.toggle(node.id);
      else focus(rows.find((row) => row.node.id === parent));
    } else if (key === 'Enter' || key === ' ') this.select(node);
    else return;
    event.preventDefault();
  }

  protected update() {
    const { value, expanded } = this;
    const rows = this.rows();
    const current = this.current(rows);
    const base = this.$('.tl-tree-view');
    base.dataset.size = this.size;
    setAttribute(base, 'data-guides', !this.noGuides);
    setAttribute(base, 'aria-label', this.label);
    patch(base, rows.map(({ node, level, index, count }) => {
      const open = expanded.includes(node.id);
      const own = this.has(`icon-${node.id}`);
      return h('div', {
        key: node.id, role: 'treeitem', class: 'tl-tree-view__item', style: `--_level: ${level - 1}`,
        tabindex: node === current?.node ? 0 : -1,
        'aria-level': level, 'aria-posinset': index + 1, 'aria-setsize': count,
        'aria-expanded': node.children ? open : undefined, 'aria-selected': node.id === value, 'aria-disabled': node.disabled || undefined,
        onfocus: () => {
          if (this.cursor === node.id) return;
          this.cursor = node.id;
          this.redraw();
        },
        onclick: () => this.select(node),
      },
      h('span', { class: 'tl-tree-view__guide', 'aria-hidden': 'true' }),
      h('span', {
        class: 'tl-tree-view__toggle', 'data-open': open,
        onclick: (event: Event) => {
          if (!node.children) return;
          event.stopPropagation();
          this.toggle(node.id);
        },
      }, node.children && icon('chevron-right')),
      (own || !this.noIcons) && h('span', { class: 'tl-tree-view__icon' },
        own ? h('slot', { name: `icon-${node.id}` }) : icon(node.children ? 'folder' : 'file')),
      h('span', { class: 'tl-tree-view__label' }, node.label),
      node.meta !== undefined && h('span', { class: 'tl-tree-view__meta' }, node.meta));
    }));
  }
}

TlTreeView.define('tl-tree-view');

declare global {
  interface HTMLElementTagNameMap {
    'tl-tree-view': TlTreeView;
  }
}
