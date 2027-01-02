import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: Timeline
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-timeline {
  --_marker: 1.5em;

  margin: 0;
  padding: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
  list-style: none;
}

.tl-timeline[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-timeline[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-timeline__item {
  --_color: var(--tl-border-strong);
  --_on: var(--tl-surface);

  position: relative;
  display: grid;
  grid-template-columns: var(--_marker) minmax(0, 1fr);
  column-gap: 0.75em;
  padding-bottom: 1.25em;
}

.tl-timeline__item:last-child {
  padding-bottom: 0;
}

.tl-timeline__item[data-tone='accent'] {
  --_color: var(--tl-accent);
  --_on: var(--tl-on-accent);
}

.tl-timeline__item[data-tone='success'] {
  --_color: var(--tl-success);
  --_on: var(--tl-on-success);
}

.tl-timeline__item[data-tone='warning'] {
  --_color: var(--tl-warning);
  --_on: var(--tl-on-warning);
}

.tl-timeline__item[data-tone='danger'] {
  --_color: var(--tl-danger);
  --_on: var(--tl-on-danger);
}

.tl-timeline__marker {
  position: relative;
  grid-row: 1;
  grid-column: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: start;
  justify-self: center;
  box-sizing: border-box;
  width: 0.75em;
  height: 0.75em;
  margin-top: 0.42em;
  border-radius: var(--tl-radius-full);
  background: var(--_color);
  color: var(--_on);
}

.tl-timeline__marker[data-icon] {
  width: 1.6em;
  height: 1.6em;
  margin-top: 0;
}

/* 次の項目までつなぐ線 */
.tl-timeline__item:not(:last-child)::before {
  position: absolute;
  top: 1.7em;
  bottom: 0;
  inset-inline-start: calc(var(--_marker) / 2 - 1px);
  width: 2px;
  background: var(--tl-border);
  content: '';
}

.tl-timeline__content {
  grid-row: 1 / span 2;
  grid-column: 2;
  min-width: 0;
}

.tl-timeline__time {
  grid-row: 3;
  grid-column: 2;
  color: var(--tl-text-muted);
  font-size: 0.875em;
  font-variant-numeric: tabular-nums;
}

.tl-timeline__title {
  margin: 0;
  font-weight: var(--tl-weight-medium);
}

.tl-timeline__description {
  color: var(--tl-text-muted);
}

.tl-timeline[data-variant='ledger'] .tl-timeline__item {
  grid-template-columns: 8em var(--_marker) minmax(0, 1fr);
}

.tl-timeline[data-variant='ledger'] .tl-timeline__item::before {
  inset-inline-start: calc(8em + 0.75em + var(--_marker) / 2 - 1px);
}

.tl-timeline[data-variant='ledger'] .tl-timeline__time {
  grid-row: 1;
  grid-column: 1;
  padding-top: 0.1em;
  text-align: end;
}

.tl-timeline[data-variant='ledger'] .tl-timeline__marker {
  grid-column: 2;
  border-radius: var(--tl-radius-sm);
}

.tl-timeline[data-variant='ledger'] .tl-timeline__content {
  grid-column: 3;
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-timeline__marker {
    background: CanvasText;
    color: Canvas;
    forced-color-adjust: none;
  }

  .tl-timeline__item:not(:last-child)::before {
    background: CanvasText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

export interface TimelineItem {
  /** `slot="icon-<id>"` で印を差し替えるときに要る。 */
  id?: string;
  title: Content;
  time?: Content;
  /** 機械が読む日時。 */
  dateTime?: string;
  description?: Content;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
}

/**
 * ```html
 * <tl-timeline items='[{"time":"4 月 2 日","title":"営業部長が承認","tone":"success"}]'></tl-timeline>
 * ```
 *
 * 印をアイコンにするには、項目に `id` を付け、`<svg slot="icon-（id）">` を子に置く。
 */
export class TlTimeline extends TlElement {
  static override props = { variant: 'line', size: 'md', label: '履歴' };
  static override data = { items: [] };
  static override styles = `${styles}
:host { display: block; }
::slotted(svg) { width: 1em; height: 1em; }`;

  declare variant: 'line' | 'ledger';
  declare size: 'sm' | 'md' | 'lg';
  declare label: string;
  declare items: TimelineItem[];

  protected template() {
    return '<ol class="tl-timeline" part="base"></ol>';
  }

  protected override setup() {
    this.watchChildren();
  }

  protected update() {
    const base = this.$('.tl-timeline');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    base.setAttribute('aria-label', this.label);
    patch(base, this.items.map((item) => {
      const slot = `icon-${item.id}`;
      const marked = item.id !== undefined && this.has(slot);
      return h('li', { class: 'tl-timeline__item', 'data-tone': item.tone ?? 'neutral' },
        item.time !== undefined && h('time', { class: 'tl-timeline__time', datetime: item.dateTime }, item.time),
        h('span', { class: 'tl-timeline__marker', 'data-icon': marked, 'aria-hidden': 'true' }, marked && h('slot', { name: slot })),
        h('div', { class: 'tl-timeline__content' },
          h('p', { class: 'tl-timeline__title' }, item.title),
          item.description !== undefined && h('div', { class: 'tl-timeline__description' }, item.description)));
    }));
  }
}

TlTimeline.define('tl-timeline');

declare global {
  interface HTMLElementTagNameMap {
    'tl-timeline': TlTimeline;
  }
}
