import { h, patch, type Content } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: ClauseList
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-clause-list {
  display: grid;
  gap: var(--tl-space-5);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-loose);
}

.tl-clause-list[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-clause-list[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-clause-list__clause {
  scroll-margin-top: var(--tl-space-6);
}

.tl-clause-list__title {
  margin: 0 0 var(--tl-space-1);
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: 1.0625em;
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-snug);
}

.tl-clause-list__number {
  margin-inline-end: 0.3em;
}

.tl-clause-list__body > * {
  margin-block: 0;
}

.tl-clause-list__paragraphs,
.tl-clause-list__items {
  display: grid;
  gap: 0.35em;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-clause-list__items {
  margin-top: 0.35em;
}

.tl-clause-list__paragraph {
  display: grid;
  grid-template-columns: 2em minmax(0, 1fr);
}

.tl-clause-list__mark {
  font-variant-numeric: tabular-nums;
}

.tl-clause-list__text {
  min-width: 0;
}
`;
// #endregion

export interface Clause {
  title: Content;
  body?: Content;
  /** 項。2 つ目からの番号は自動で付く。 */
  paragraphs?: Array<{ text: Content; items?: Content[] }>;
}

/**
 * ```html
 * <tl-clause-list clauses='[{"title":"利用登録","paragraphs":[{"text":"登録を申請します。"}]}]'></tl-clause-list>
 * ```
 *
 * 規約や契約書の条文。条・項・号の番号を自動で付ける。
 */
export class TlClauseList extends TlElement {
  static override props = { start: 1, numbering: 'article', size: 'md', headingLevel: 3 };
  static override data = { clauses: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare start: number;
  declare numbering: 'article' | 'decimal';
  declare size: 'sm' | 'md' | 'lg';
  declare headingLevel: number;
  declare clauses: Clause[];

  protected template() {
    return '<div class="tl-clause-list" part="base"></div>';
  }

  protected update() {
    const base = this.$('.tl-clause-list');
    base.dataset.size = this.size;
    const article = this.numbering === 'article';
    patch(base, this.clauses.map((clause, index) => {
      const no = this.start + index;
      return h('section', { class: 'tl-clause-list__clause', 'aria-labelledby': `title-${index}` },
        h('div', { class: 'tl-clause-list__title', id: `title-${index}`, role: 'heading', 'aria-level': this.headingLevel },
          h('span', { class: 'tl-clause-list__number' }, article ? this.t('第{number}条', { number: no }) : `${no}.`),
          article ? [this.t('（'), clause.title, this.t('）')] : clause.title),
        clause.body !== undefined && h('div', { class: 'tl-clause-list__body' }, clause.body),
        clause.paragraphs && h('ol', { class: 'tl-clause-list__paragraphs' }, clause.paragraphs.map(({ text, items }, at) =>
          h('li', { class: 'tl-clause-list__paragraph' },
            h('span', { class: 'tl-clause-list__mark' }, at + 1),
            h('div', { class: 'tl-clause-list__text' }, text,
              items && h('ol', { class: 'tl-clause-list__items' }, items.map((item, count) =>
                h('li', { class: 'tl-clause-list__paragraph' },
                  h('span', { class: 'tl-clause-list__mark' }, ['(', count + 1, ')']),
                  h('div', { class: 'tl-clause-list__text' }, item)))))))));
    }));
  }
}

TlClauseList.define('tl-clause-list');

declare global {
  interface HTMLElementTagNameMap {
    'tl-clause-list': TlClauseList;
  }
}
