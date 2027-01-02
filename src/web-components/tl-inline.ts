import { TlElement } from './tl-base';

// #region styles: Inline
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-inline {
  display: flex;
  flex-wrap: wrap;
  box-sizing: border-box;
  min-width: 0;
}

/* 中の要素を、並びの幅より広げない */
.tl-inline > * {
  max-width: 100%;
}

.tl-inline:is(ul, ol) {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-inline[data-gap='1'] {
  gap: var(--tl-space-1);
}

.tl-inline[data-gap='2'] {
  gap: var(--tl-space-2);
}

.tl-inline[data-gap='3'] {
  gap: var(--tl-space-3);
}

.tl-inline[data-gap='4'] {
  gap: var(--tl-space-4);
}

.tl-inline[data-gap='5'] {
  gap: var(--tl-space-5);
}

.tl-inline[data-gap='6'] {
  gap: var(--tl-space-6);
}

.tl-inline[data-align='start'] {
  align-items: start;
}

.tl-inline[data-align='center'] {
  align-items: center;
}

.tl-inline[data-align='end'] {
  align-items: end;
}

.tl-inline[data-align='baseline'] {
  align-items: baseline;
}

.tl-inline[data-justify='center'] {
  justify-content: center;
}

.tl-inline[data-justify='end'] {
  justify-content: flex-end;
}

.tl-inline[data-justify='between'] {
  justify-content: space-between;
}
`;
// #endregion

/**
 * `<tl-inline gap="3">…</tl-inline>`。横に並べる。入りきらない分は、次の行へ折り返す。
 *
 * - 項目の並びとして読ませるときは、`role="list"` を付け、中の要素に `role="listitem"` を付ける
 */
export class TlInline extends TlElement {
  static override props = { gap: 3, align: 'center', justify: 'start' };
  static override styles = `${styles}
:host { display: block; min-width: 0; }
/* align 属性は、古い HTML の文字揃えとしても解釈される。中の文字に及ばないようにする */
:host([align]) { text-align: inherit; }`;

  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  declare gap: 1 | 2 | 3 | 4 | 5 | 6;
  /** 縦の位置。 */
  declare align: 'start' | 'center' | 'end' | 'baseline';
  declare justify: 'start' | 'center' | 'end' | 'between';

  protected template() {
    return '<div class="tl-inline" part="base"><slot></slot></div>';
  }

  protected update() {
    const { dataset } = this.$('.tl-inline');
    dataset.gap = String(this.gap);
    dataset.align = this.align;
    dataset.justify = this.justify;
  }
}

TlInline.define('tl-inline');

declare global {
  interface HTMLElementTagNameMap {
    'tl-inline': TlInline;
  }
}
