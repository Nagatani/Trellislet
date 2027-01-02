import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: SideNav
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-side-nav {
  --_text: var(--tl-text);
  --_muted: var(--tl-text-muted);
  --_hover: var(--tl-surface-sunken);
  --_active: var(--tl-accent-soft);
  --_on-active: var(--tl-accent-text);
  --_mark: var(--tl-accent);

  display: flex;
  flex-direction: column;
  gap: var(--tl-space-4);
  box-sizing: border-box;
  width: 15rem;
  max-width: 100%;
  padding: var(--tl-space-3);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--_text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-snug);
}

.tl-side-nav[data-variant='solid'] {
  --_text: var(--tl-on-inverse);
  --_muted: var(--tl-on-inverse);
  --_hover: color-mix(in srgb, var(--tl-on-inverse) 12%, transparent);
  --_active: var(--tl-accent);
  --_on-active: var(--tl-on-accent);
  --_mark: var(--tl-on-accent);

  border-color: var(--tl-inverse);
  background: var(--tl-inverse);
}

.tl-side-nav[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-side-nav[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-side-nav__header {
  padding: var(--tl-space-1) var(--tl-space-2);
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-weight: var(--tl-weight-bold);
}

.tl-side-nav__title {
  margin: 0 0 var(--tl-space-1);
  padding-inline: var(--tl-space-2);
  color: var(--_muted);
  font-size: var(--tl-text-xs);
  font-weight: var(--tl-weight-medium);
}

.tl-side-nav__list {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-side-nav__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6em;
  box-sizing: border-box;
  width: 100%;
  min-height: var(--tl-target);
  margin: 0;
  padding: 0.5em 0.625em;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  text-decoration: none;
  cursor: pointer;
}

.tl-side-nav__item:hover:not(:disabled) {
  background: var(--_hover);
}

.tl-side-nav__item[aria-current='page'] {
  background: var(--_active);
  color: var(--_on-active);
  font-weight: var(--tl-weight-medium);
}

.tl-side-nav__item[aria-current='page']::before {
  position: absolute;
  inset-block: 0.35em;
  inset-inline-start: 0;
  width: max(3px, calc(var(--tl-border-width) * 2));
  border-radius: var(--tl-radius-full);
  background: var(--_mark);
  content: '';
}

.tl-side-nav__item:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-side-nav[data-variant='solid'] .tl-side-nav__item:focus-visible {
  outline-color: var(--tl-on-inverse);
}

.tl-side-nav__item:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-side-nav__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.2em;
}

.tl-side-nav__label {
  flex: 1;
  min-width: 0;
}

.tl-side-nav__badge {
  flex: none;
  font-size: 0.8125em;
  font-variant-numeric: tabular-nums;
}

.tl-side-nav__footer {
  margin-top: auto;
  padding: var(--tl-space-3) var(--tl-space-2) 0;
  border-top: var(--tl-border-width) solid color-mix(in srgb, currentcolor 25%, transparent);
  font-size: var(--tl-text-sm);
}

.tl-side-nav[data-collapsed] {
  width: max-content;
}

.tl-side-nav[data-collapsed] .tl-side-nav__item {
  justify-content: center;
}

.tl-side-nav[data-collapsed] .tl-side-nav__header,
.tl-side-nav[data-collapsed] .tl-side-nav__footer,
.tl-side-nav[data-collapsed] .tl-side-nav__badge {
  display: none;
}

/* 見た目からは隠し、読み上げには残す */
.tl-side-nav[data-collapsed] .tl-side-nav__title,
.tl-side-nav[data-collapsed] .tl-side-nav__label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-side-nav .tl-side-nav__item[aria-current='page'] {
    --tl-focus: HighlightText;

    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }

  .tl-side-nav .tl-side-nav__item[aria-current='page']::before {
    background: HighlightText;
  }

  .tl-side-nav .tl-side-nav__item[aria-current='page']:focus-visible {
    outline-color: HighlightText;
  }

  .tl-side-nav .tl-side-nav__item[aria-current='page'] * {
    color: inherit;
  }
}
`;
// #endregion

export interface SideNavItem {
  id: string;
  label: string;
  href?: string;
  /** 右端の件数や印。 */
  badge?: Content;
  disabled?: boolean;
}

export interface SideNavGroup {
  title?: string;
  items: SideNavItem[];
}

/**
 * ```html
 * <tl-side-nav variant="solid" value="inbox"
 *   groups='[{"items":[{"id":"home","label":"ホーム"},{"id":"inbox","label":"承認待ち","badge":5}]}]'>
 *   <span slot="header">文書管理システム</span>
 * </tl-side-nav>
 * ```
 *
 * - スロット：`header`、`footer`、`icon-（項目の id）`
 * - イベント：`tl-change`（`detail.value` は項目の id）
 */
export class TlSideNav extends TlElement {
  static override props = { value: '', variant: 'plain', size: 'md', collapsed: false, label: 'メインメニュー' };
  static override data = { groups: [] };
  static override styles = `${styles}
:host { display: block; }
.tl-side-nav { min-height: 100%; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare value: string;
  declare variant: 'plain' | 'solid';
  declare size: 'sm' | 'md' | 'lg';
  declare collapsed: boolean;
  declare label: string;
  declare groups: SideNavGroup[];

  protected template() {
    return '<nav class="tl-side-nav" part="base"></nav>';
  }

  protected override setup() {
    this.watchChildren();
  }

  private select(id: string) {
    if (id === this.value) return;
    this.value = id;
    this.emit('tl-change', { value: id });
  }

  protected update() {
    const { value, collapsed } = this;
    const base = this.$('.tl-side-nav');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.toggleAttribute('data-collapsed', collapsed);
    base.setAttribute('aria-label', this.label);
    patch(base, [
      this.has('header') && h('div', { class: 'tl-side-nav__header' }, h('slot', { name: 'header' })),
      this.groups.map((group) => h('div', null,
        group.title && h('p', { class: 'tl-side-nav__title' }, group.title),
        h('ul', { class: 'tl-side-nav__list', 'aria-label': group.title }, group.items.map((item) => {
          const link = item.href && !item.disabled;
          return h('li', { key: item.id },
            h(link ? 'a' : 'button', {
              ...(link ? { href: item.href } : { type: 'button', disabled: item.disabled }),
              class: 'tl-side-nav__item',
              'aria-current': item.id === value ? 'page' : undefined,
              title: collapsed ? item.label : undefined,
              onclick: () => this.select(item.id),
            },
            this.has(`icon-${item.id}`) && h('span', { class: 'tl-side-nav__icon' }, h('slot', { name: `icon-${item.id}` })),
            h('span', { class: 'tl-side-nav__label' }, item.label),
            item.badge !== undefined && h('span', { class: 'tl-side-nav__badge' }, item.badge)));
        })))),
      this.has('footer') && h('div', { class: 'tl-side-nav__footer' }, h('slot', { name: 'footer' })),
    ]);
  }
}

TlSideNav.define('tl-side-nav');

declare global {
  interface HTMLElementTagNameMap {
    'tl-side-nav': TlSideNav;
  }
}
