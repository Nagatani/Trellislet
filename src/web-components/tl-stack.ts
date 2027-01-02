import { TlElement } from './tl-base';

// #region styles: Stack
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-stack {
  display: grid;
  /* 中の長い表や文字で、幅が広がらないようにする */
  grid-template-columns: minmax(0, 1fr);
  box-sizing: border-box;
  min-width: 0;
}

.tl-stack:is(ul, ol) {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-stack[data-gap='1'] {
  gap: var(--tl-space-1);
}

.tl-stack[data-gap='2'] {
  gap: var(--tl-space-2);
}

.tl-stack[data-gap='3'] {
  gap: var(--tl-space-3);
}

.tl-stack[data-gap='4'] {
  gap: var(--tl-space-4);
}

.tl-stack[data-gap='5'] {
  gap: var(--tl-space-5);
}

.tl-stack[data-gap='6'] {
  gap: var(--tl-space-6);
}

.tl-stack[data-align='start'] {
  justify-items: start;
}

.tl-stack[data-align='center'] {
  justify-items: center;
}

.tl-stack[data-align='end'] {
  justify-items: end;
}
`;
// #endregion

/**
 * `<tl-stack gap="4">…</tl-stack>`。縦に並べて、間隔をそろえる。
 *
 * - 項目の並びとして読ませるときは、`role="list"` を付け、中の要素に `role="listitem"` を付ける
 */
export class TlStack extends TlElement {
  static override props = { gap: 4, align: 'stretch' };
  static override styles = `${styles}
:host { display: block; min-width: 0; }
/* align 属性は、古い HTML の文字揃えとしても解釈される。中の文字に及ばないようにする */
:host([align]) { text-align: inherit; }`;

  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  declare gap: 1 | 2 | 3 | 4 | 5 | 6;
  /** 横の位置。既定は、幅いっぱいに広げる。 */
  declare align: 'stretch' | 'start' | 'center' | 'end';

  protected template() {
    return '<div class="tl-stack" part="base"><slot></slot></div>';
  }

  protected update() {
    const { dataset } = this.$('.tl-stack');
    dataset.gap = String(this.gap);
    dataset.align = this.align;
  }
}

TlStack.define('tl-stack');

declare global {
  interface HTMLElementTagNameMap {
    'tl-stack': TlStack;
  }
}
