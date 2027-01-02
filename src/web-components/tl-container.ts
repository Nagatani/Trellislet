import { TlElement } from './tl-base';

// #region styles: Container
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-container {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  box-sizing: border-box;
  width: 100%;
  max-width: 72rem;
  margin-inline: auto;
  padding: var(--tl-space-6) var(--tl-space-4);
}

.tl-container[data-size='sm'] {
  max-width: 26rem;
}

.tl-container[data-size='md'] {
  max-width: 48rem;
}

.tl-container[data-flush] {
  padding-block: 0;
}

.tl-container[data-gap='1'] {
  gap: var(--tl-space-1);
}

.tl-container[data-gap='2'] {
  gap: var(--tl-space-2);
}

.tl-container[data-gap='3'] {
  gap: var(--tl-space-3);
}

.tl-container[data-gap='4'] {
  gap: var(--tl-space-4);
}

.tl-container[data-gap='5'] {
  gap: var(--tl-space-5);
}

.tl-container[data-gap='6'] {
  gap: var(--tl-space-6);
}
`;
// #endregion

/**
 * `<tl-container size="md">…</tl-container>`。画面の外枠。読みやすい最大幅と余白を決め、中のまとまりを縦に並べる。
 */
export class TlContainer extends TlElement {
  static override props = { size: 'lg', gap: 6, flush: false };
  static override styles = `${styles}
:host { display: block; min-width: 0; }`;

  /** 最大の幅（sm 26rem、md 48rem、lg 72rem）。 */
  declare size: 'sm' | 'md' | 'lg';
  /** 間隔。`--tl-space-1`〜`6` の番号。 */
  declare gap: 1 | 2 | 3 | 4 | 5 | 6;
  /** 上下の余白をなくす。 */
  declare flush: boolean;

  protected template() {
    return '<div class="tl-container" part="base"><slot></slot></div>';
  }

  protected update() {
    const { dataset } = this.$('.tl-container');
    dataset.size = this.size;
    dataset.gap = String(this.gap);
    this.$('.tl-container').toggleAttribute('data-flush', this.flush);
  }
}

TlContainer.define('tl-container');

declare global {
  interface HTMLElementTagNameMap {
    'tl-container': TlContainer;
  }
}
