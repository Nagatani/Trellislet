import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: DescriptionList
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-description-list {
  --_line: var(--tl-border-width) solid var(--tl-border);

  display: grid;
  box-sizing: border-box;
  margin: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-description-list[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-description-list[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-description-list__item {
  display: grid;
  grid-template-columns: minmax(6em, 11em) minmax(0, 1fr);
  min-width: 0;
}

.tl-description-list__term {
  padding: 0.6em 0.9em;
  color: var(--tl-text-muted);
  font-weight: var(--tl-weight-medium);
}

.tl-description-list__description {
  min-width: 0;
  margin: 0;
  padding: 0.6em 0.9em;
  overflow-wrap: anywhere;
}

/* 組ごとに右と下の線を引き、外枠の左と上で閉じる */
.tl-description-list[data-variant='table'] {
  border-top: var(--_line);
  border-inline-start: var(--_line);
  border-color: var(--tl-border-strong);
  background: var(--tl-surface);
}

.tl-description-list[data-variant='table'] .tl-description-list__item {
  border-bottom: var(--_line);
  border-inline-end: var(--_line);
  border-color: var(--tl-border-strong);
}

.tl-description-list[data-variant='table'] .tl-description-list__term {
  border-inline-end: var(--_line);
  border-color: var(--tl-border-strong);
  background: var(--tl-surface-sunken);
  color: var(--tl-text);
}

.tl-description-list[data-variant='ruled'] {
  border-top: var(--_line);
}

.tl-description-list[data-variant='ruled'] .tl-description-list__item {
  border-bottom: var(--_line);
}

.tl-description-list[data-variant='ruled'] .tl-description-list__term,
.tl-description-list[data-variant='plain'] .tl-description-list__term {
  padding-inline-start: 0;
}

.tl-description-list[data-variant='plain'] .tl-description-list__term,
.tl-description-list[data-variant='plain'] .tl-description-list__description {
  padding-block: 0.25em;
}

@media (min-width: 45rem) {
  .tl-description-list[data-columns='2'] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tl-description-list[data-columns='2']:not([data-variant='table']) {
    column-gap: var(--tl-space-5);
  }

  .tl-description-list__item[data-wide] {
    grid-column: 1 / -1;
  }

  .tl-description-list[data-columns='2'] .tl-description-list__item {
    grid-template-columns: 9em minmax(0, 1fr);
  }
}
`;
// #endregion

export interface DescriptionItem {
  term: Content;
  description: Content;
  /** `columns` が 2 のとき、横幅いっぱいに広げる。 */
  wide?: boolean;
}

/**
 * ```html
 * <tl-description-list columns="2" items='[{"term":"所属","description":"営業第一部"}]'></tl-description-list>
 * ```
 */
export class TlDescriptionList extends TlElement {
  static override props = { variant: 'table', columns: 1, size: 'md' };
  static override data = { items: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare variant: 'table' | 'ruled' | 'plain';
  declare columns: 1 | 2;
  declare size: 'sm' | 'md' | 'lg';
  declare items: DescriptionItem[];

  protected template() {
    return '<dl class="tl-description-list" part="base"></dl>';
  }

  protected update() {
    const base = this.$('.tl-description-list');
    base.dataset.variant = this.variant;
    base.dataset.columns = String(this.columns);
    base.dataset.size = this.size;
    patch(base, this.items.map((item) =>
      h('div', { class: 'tl-description-list__item', 'data-wide': item.wide },
        h('dt', { class: 'tl-description-list__term' }, item.term),
        h('dd', { class: 'tl-description-list__description' }, item.description))));
  }
}

TlDescriptionList.define('tl-description-list');

declare global {
  interface HTMLElementTagNameMap {
    'tl-description-list': TlDescriptionList;
  }
}
