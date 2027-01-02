import { TlElement } from './tl-base';

// #region styles: Grid
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-grid {
  --_min: calc(16rem * var(--tl-text-scale));

  display: grid;
  /* 1 列の幅が画面より広いときは、画面に合わせる */
  grid-template-columns: repeat(auto-fit, minmax(min(var(--_min), 100%), 1fr));
  box-sizing: border-box;
  min-width: 0;
}

.tl-grid > * {
  min-width: 0;
}

.tl-grid[data-column='sm'] {
  --_min: calc(12rem * var(--tl-text-scale));
}

.tl-grid[data-column='lg'] {
  --_min: calc(22rem * var(--tl-text-scale));
}

/* 主な内容と、横に添える内容 */
.tl-grid[data-column='aside'] {
  grid-template-columns: minmax(0, 1fr);
}

@media (min-width: 64rem) {
  .tl-grid[data-column='aside'] {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  }
}

.tl-grid:is(ul, ol) {
  margin: 0;
  padding: 0;
  list-style: none;
}

.tl-grid[data-gap='1'] {
  gap: var(--tl-space-1);
}

.tl-grid[data-gap='2'] {
  gap: var(--tl-space-2);
}

.tl-grid[data-gap='3'] {
  gap: var(--tl-space-3);
}

.tl-grid[data-gap='4'] {
  gap: var(--tl-space-4);
}

.tl-grid[data-gap='5'] {
  gap: var(--tl-space-5);
}

.tl-grid[data-gap='6'] {
  gap: var(--tl-space-6);
}

.tl-grid[data-align='start'] {
  align-items: start;
}

.tl-grid[data-align='center'] {
  align-items: center;
}

.tl-grid[data-align='end'] {
  align-items: end;
}
`;
// #endregion

/**
 * `<tl-grid column="sm">…</tl-grid>`。同じ幅の列に並べる。列の数は、置いた場所の幅に合わせて変わる。
 *
 * - 項目の並びとして読ませるときは、`role="list"` を付け、中の要素に `role="listitem"` を付ける
 */
export class TlGrid extends TlElement {
  static override props = { gap: 4, column: 'md', align: 'stretch' };
  static override styles = `${styles}
:host { display: block; min-width: 0; }
/* align 属性は、古い HTML の文字揃えとしても解釈される。中の文字に及ばないようにする */
:host([align]) { text-align: inherit; }`;

  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  declare gap: 1 | 2 | 3 | 4 | 5 | 6;
  /** 1 列の最小の幅（sm 12rem、md 16rem、lg 22rem）。`aside` は、主な内容と添える内容の 2 列。 */
  declare column: 'sm' | 'md' | 'lg' | 'aside';
  /** 縦の位置。既定は、高さをそろえる。 */
  declare align: 'stretch' | 'start' | 'center' | 'end';

  protected template() {
    return '<div class="tl-grid" part="base"><slot></slot></div>';
  }

  protected update() {
    const { dataset } = this.$('.tl-grid');
    dataset.gap = String(this.gap);
    dataset.column = this.column;
    dataset.align = this.align;
  }
}

TlGrid.define('tl-grid');

declare global {
  interface HTMLElementTagNameMap {
    'tl-grid': TlGrid;
  }
}
