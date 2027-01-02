import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: PageHeader
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-page-header {
  --_title: calc(1.5rem * var(--tl-text-scale));

  display: grid;
  gap: var(--tl-space-3);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-page-header[data-size='sm'] {
  --_title: calc(1.25rem * var(--tl-text-scale));
}

.tl-page-header[data-size='lg'] {
  --_title: calc(2rem * var(--tl-text-scale));
}

.tl-page-header[data-variant='rule'] {
  padding-bottom: var(--tl-space-4);
  border-bottom: 3px double var(--tl-border-strong);
}

.tl-page-header[data-variant='band'] .tl-page-header__main {
  padding-inline-start: var(--tl-space-4);
  border-inline-start: 6px solid var(--tl-accent);
}

.tl-page-header__main {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--tl-space-3) var(--tl-space-5);
}

.tl-page-header__text {
  flex: 1 1 18rem;
  min-width: 0;
}

.tl-page-header__eyebrow {
  margin: 0;
  color: var(--tl-accent-text);
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-medium);
}

.tl-page-header__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tl-space-2) var(--tl-space-3);
}

.tl-page-header__title {
  margin: 0;
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: var(--_title);
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-snug);
  overflow-wrap: anywhere;
  text-autospace: var(--tl-autospace);
  word-break: var(--tl-phrase-break);
}

.tl-page-header__description {
  max-width: 48em;
  margin: var(--tl-space-1) 0 0;
  color: var(--tl-text-muted);
}

.tl-page-header__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tl-space-2);
}

.tl-page-header__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tl-space-1) var(--tl-space-5);
  margin: 0;
  font-size: var(--tl-text-sm);
}

.tl-page-header__pair {
  display: flex;
  gap: 0.6em;
}

.tl-page-header__term {
  color: var(--tl-text-muted);
}

.tl-page-header__value {
  margin: 0;
  font-variant-numeric: tabular-nums;
  font-weight: var(--tl-weight-medium);
}
`;
// #endregion

/**
 * ```html
 * <tl-page-header variant="band" eyebrow="総務部" heading="備品購入の申請">
 *   <tl-badge slot="status" variant="warning">審査中</tl-badge>
 *   <tl-button slot="actions" size="sm">申請する</tl-button>
 * </tl-page-header>
 * ```
 *
 * - スロット：`navigation`（パンくずリストなど）、`status`、`actions`
 * - `meta`：番号や日付などの短い情報。`[{ label, value }]`
 */
export class TlPageHeader extends TlElement {
  static override props = { heading: '', eyebrow: '', description: '', variant: 'plain', size: 'md', headingLevel: 1 };
  static override data = { meta: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare heading: string;
  declare eyebrow: string;
  declare description: string;
  declare variant: 'plain' | 'rule' | 'band';
  declare size: 'sm' | 'md' | 'lg';
  declare headingLevel: number;
  declare meta: Array<{ label: Content; value: Content }>;

  protected template() {
    return '<header class="tl-page-header" part="base"></header>';
  }

  protected override setup() {
    this.root.addEventListener('slotchange', () => this.redraw());
  }

  protected update() {
    const base = this.$('.tl-page-header');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    patch(base, [
      h('slot', { name: 'navigation', hidden: !this.has('navigation') }),
      h('div', { class: 'tl-page-header__main' },
        h('div', { class: 'tl-page-header__text' },
          this.eyebrow && h('p', { class: 'tl-page-header__eyebrow' }, this.eyebrow),
          h('div', { class: 'tl-page-header__line' },
            h('div', { class: 'tl-page-header__title', role: 'heading', 'aria-level': this.headingLevel }, this.heading),
            h('slot', { name: 'status' })),
          this.description && h('p', { class: 'tl-page-header__description' }, this.description)),
        h('div', { class: 'tl-page-header__actions', hidden: !this.has('actions') }, h('slot', { name: 'actions' }))),
      this.meta.length > 0 && h('dl', { class: 'tl-page-header__meta' }, this.meta.map(({ label, value }) =>
        h('div', { class: 'tl-page-header__pair' },
          h('dt', { class: 'tl-page-header__term' }, label),
          h('dd', { class: 'tl-page-header__value' }, value)))),
    ]);
  }
}

TlPageHeader.define('tl-page-header');

declare global {
  interface HTMLElementTagNameMap {
    'tl-page-header': TlPageHeader;
  }
}
