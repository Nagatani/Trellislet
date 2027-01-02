import { h, icon, patch } from './lib/render';
import { getPageRange } from './lib/values';
import { TlElement } from './tl-base';

// #region styles: Pagination
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tl-space-1);
  box-sizing: border-box;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
}

.tl-pagination[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-pagination[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-pagination__page,
.tl-pagination__gap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: var(--tl-control-md);
  height: var(--tl-control-md);
}

.tl-pagination[data-size='sm'] .tl-pagination__page,
.tl-pagination[data-size='sm'] .tl-pagination__gap {
  min-width: var(--tl-control-sm);
  height: var(--tl-control-sm);
}

.tl-pagination[data-size='lg'] .tl-pagination__page,
.tl-pagination[data-size='lg'] .tl-pagination__gap {
  min-width: var(--tl-control-lg);
  height: var(--tl-control-lg);
}

.tl-pagination__gap {
  color: var(--tl-text-muted);
}

.tl-pagination__page {
  margin: 0;
  padding: 0 0.375rem;
  border: var(--tl-border-width) solid transparent;
  border-radius: var(--tl-radius-md);
  background: transparent;
  color: inherit;
  font: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.tl-pagination[data-variant='outline'] .tl-pagination__page {
  border-color: var(--tl-border);
  background: var(--tl-surface);
}

.tl-pagination__page:hover:not(:disabled) {
  background: var(--tl-accent-soft);
}

.tl-pagination .tl-pagination__page[aria-current='page'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-accent);
  color: var(--tl-on-accent);
  font-weight: var(--tl-weight-medium);
}

.tl-pagination__page:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-pagination__page:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-pagination .tl-pagination__page[aria-current='page'] {
    --tl-focus: CanvasText;

    border-color: Highlight;
    background: Highlight;
    color: HighlightText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/**
 * `<tl-pagination page="1" page-count="12"></tl-pagination>`
 *
 * イベント：`tl-change`（`detail.page` は 1 から始まる）
 */
export class TlPagination extends TlElement {
  static override props = { page: 1, pageCount: 1, siblings: 1, variant: 'plain', size: 'md', disabled: false, label: 'ページ送り' };
  static override styles = `${styles}
:host { display: block; }`;

  declare page: number;
  declare pageCount: number;
  declare siblings: number;
  declare variant: 'plain' | 'outline';
  declare size: 'sm' | 'md' | 'lg';
  declare disabled: boolean;
  declare label: string;

  protected template() {
    return '<nav class="tl-pagination" part="base"></nav>';
  }

  private go(page: number) {
    if (page === this.page) return;
    this.page = page;
    this.emit('tl-change', { page });
  }

  protected update() {
    const { page, pageCount, disabled } = this;
    const base = this.$('.tl-pagination');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    const step = (key: string, label: string, to: number, off: boolean, name: 'chevron-left' | 'chevron-right') =>
      h('button', { key, type: 'button', class: 'tl-pagination__page', 'aria-label': label, disabled: disabled || off, onclick: () => this.go(to) }, icon(name));
    patch(base, [
      step('prev', this.t('前のページ'), page - 1, page <= 1, 'chevron-left'),
      getPageRange(page, pageCount, this.siblings).map((item, index) =>
        item === null
          ? h('span', { key: `gap-${index}`, class: 'tl-pagination__gap', 'aria-hidden': 'true' }, '…')
          : h('button', {
              key: item, type: 'button', class: 'tl-pagination__page', disabled,
              'aria-label': this.t('{page} ページ目', { page: item }),
              'aria-current': item === page ? 'page' : undefined,
              onclick: () => this.go(item),
            }, item)),
      step('next', this.t('次のページ'), page + 1, page >= pageCount, 'chevron-right'),
    ]);
  }
}

TlPagination.define('tl-pagination');

declare global {
  interface HTMLElementTagNameMap {
    'tl-pagination': TlPagination;
  }
}
