import { h, icon, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: Breadcrumb
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-breadcrumb {
  color: var(--tl-text-muted);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-breadcrumb[data-size='sm'] {
  font-size: var(--tl-text-xs);
}

.tl-breadcrumb[data-size='lg'] {
  font-size: var(--tl-text-md);
}

.tl-breadcrumb__list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-breadcrumb__item {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.tl-breadcrumb__separator {
  display: inline-flex;
  margin-inline: 0.5em;
  opacity: 0.8;
}

.tl-breadcrumb__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: var(--tl-accent-text);
  font: inherit;
  text-align: start;
  text-decoration: none;
  cursor: pointer;
}

/* 見た目を変えずに、押せる範囲だけを広げる */
.tl-breadcrumb__link::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(100%, var(--tl-target));
  height: max(100%, var(--tl-target));
  transform: translate(-50%, -50%);
}

.tl-breadcrumb__link:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.tl-breadcrumb__link:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-breadcrumb__text[aria-current='page'] {
  color: var(--tl-text);
  font-weight: var(--tl-weight-medium);
}
`;
// #endregion

export interface BreadcrumbItem {
  label: Content;
  href?: string;
  /** `href` の代わりに渡すと、押したときに `tl-select` が届く。 */
  id?: string;
}

/**
 * ```html
 * <tl-breadcrumb items='[{"label":"ホーム","href":"/"},{"label":"見積書"}]'></tl-breadcrumb>
 * ```
 *
 * - 上の階層から順に並べる。最後が今の画面
 * - `max-items` より多い階層は、間を「…」にまとめる
 * - イベント：`tl-select`（`detail.id`）。`href` のない項目を押したとき
 */
export class TlBreadcrumb extends TlElement {
  static override props = { separator: 'chevron', size: 'md', maxItems: 0, label: 'パンくずリスト' };
  static override data = { items: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare separator: 'chevron' | 'slash';
  declare size: 'sm' | 'md' | 'lg';
  declare maxItems: number;
  declare label: string;
  declare items: BreadcrumbItem[];
  private expanded = false;

  protected template() {
    return '<nav class="tl-breadcrumb" part="base"></nav>';
  }

  protected update() {
    const { items } = this;
    const base = this.$('.tl-breadcrumb');
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    const limit = Math.max(3, this.maxItems || Infinity);
    const hidden = !this.expanded && items.length > limit ? items.length - limit + 1 : 0;
    patch(base, [
      h('ol', { class: 'tl-breadcrumb__list' }, items.map((item, index) => {
        if (index > 1 && index <= hidden) return null;
        const last = index === items.length - 1;
        const { id } = item;
        return h('li', { class: 'tl-breadcrumb__item' },
          index > 0 && h('span', { class: 'tl-breadcrumb__separator', 'aria-hidden': 'true' }, this.separator === 'slash' ? '/' : icon('chevron-right')),
          hidden > 0 && index === 1
            ? h('button', {
                key: 'more', type: 'button', class: 'tl-breadcrumb__link', 'aria-label': this.t('省略した階層を表示'),
                onclick: () => {
                  this.expanded = true;
                  this.redraw();
                },
              }, icon('more'))
            : last || (!item.href && id === undefined)
              ? h('span', { class: 'tl-breadcrumb__text', 'aria-current': last ? 'page' : undefined }, item.label)
              : item.href
                ? h('a', { class: 'tl-breadcrumb__link', href: item.href }, item.label)
                : h('button', { type: 'button', class: 'tl-breadcrumb__link', onclick: () => this.emit('tl-select', { id }) }, item.label));
      })),
    ]);
  }
}

TlBreadcrumb.define('tl-breadcrumb');

declare global {
  interface HTMLElementTagNameMap {
    'tl-breadcrumb': TlBreadcrumb;
  }
}
