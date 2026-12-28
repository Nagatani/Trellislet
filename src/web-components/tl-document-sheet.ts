import { TlElement } from './tl-base';

// #region styles: DocumentSheet
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-document-sheet {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  max-width: 50rem;
  margin-inline: auto;
  padding: clamp(1.25rem, 5vw, 3.5rem);
  overflow: hidden;
  border: var(--tl-border-width) solid var(--tl-border);
  background: var(--tl-surface);
  box-shadow: var(--tl-shadow-md);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-loose);
}

.tl-document-sheet[data-size='sm'] {
  max-width: 36rem;
  padding: clamp(1.5rem, 4vw, 2.25rem);
  font-size: var(--tl-text-sm);
}

.tl-document-sheet[data-size='lg'] {
  max-width: 62rem;
  font-size: var(--tl-text-lg);
}

.tl-document-sheet[data-variant='form'] {
  outline: var(--tl-border-width) solid var(--tl-border-strong);
  outline-offset: calc(var(--tl-space-3) * -1);
}

.tl-document-sheet[data-variant='plain'] {
  max-width: none;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}

.tl-document-sheet__header {
  position: relative;
  margin-bottom: var(--tl-space-5);
}

.tl-document-sheet__reference {
  font-variant-numeric: tabular-nums;
  text-align: end;
}

.tl-document-sheet__recipient {
  font-size: 1.125em;
}

.tl-document-sheet__sender {
  margin-top: var(--tl-space-2);
  text-align: end;
}

.tl-document-sheet__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--tl-space-3) var(--tl-space-5);
  margin-top: var(--tl-space-4);
}

.tl-document-sheet__title {
  flex: 1 1 auto;
  margin: 0;
  font-family: var(--tl-font-heading);
  font-size: 1.625em;
  font-weight: var(--tl-weight-bold);
  letter-spacing: 0.12em;
  line-height: var(--tl-leading-normal);
}

.tl-document-sheet[data-variant='letter'] .tl-document-sheet__title {
  padding-bottom: 0.2em;
  border-bottom: 3px double var(--tl-border-strong);
  text-align: center;
}

.tl-document-sheet__aside {
  flex: none;
  max-width: 100%;
}

.tl-document-sheet__body {
  position: relative;
}

.tl-document-sheet__footer {
  position: relative;
  margin-top: var(--tl-space-5);
  padding-top: var(--tl-space-3);
  border-top: var(--tl-border-width) solid var(--tl-border);
  color: var(--tl-text-muted);
  font-size: 0.875em;
}

.tl-document-sheet__watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  color: var(--tl-text);
  font-size: clamp(5rem, 22vw, 11rem);
  font-weight: var(--tl-weight-bold);
  letter-spacing: 0.2em;
  line-height: var(--tl-leading-none);
  opacity: 0.06;
  pointer-events: none;
  transform: translate(-50%, -50%) rotate(-24deg);
  white-space: nowrap;
}

@media print {
  .tl-document-sheet {
    max-width: none;
    padding: 0;
    border: 0;
    outline: 0;
    box-shadow: none;
  }
}
`;
// #endregion

/**
 * ```html
 * <tl-document-sheet heading="御見積書" reference="Q-2026-018" recipient="株式会社みどり商事 御中">
 *   <p>下記のとおり、お見積もり申し上げます。</p>
 *   <span slot="footer">有効期限：発行日から 30 日</span>
 * </tl-document-sheet>
 * ```
 *
 * - スロット：既定（本文）、`reference`、`recipient`、`sender`、`aside`（押印欄など）、`footer`
 * - 印刷すると枠と影が消え、用紙いっぱいになる
 */
export class TlDocumentSheet extends TlElement {
  static override props = {
    heading: '', reference: '', recipient: '', sender: '', watermark: '', variant: 'letter', size: 'md', headingLevel: 2,
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare heading: string;
  declare reference: string;
  declare recipient: string;
  declare sender: string;
  declare watermark: string;
  declare variant: 'letter' | 'form' | 'plain';
  declare size: 'sm' | 'md' | 'lg';
  declare headingLevel: number;

  protected template() {
    return `
      <article class="tl-document-sheet" part="base">
        <span class="tl-document-sheet__watermark" aria-hidden="true"></span>
        <header class="tl-document-sheet__header">
          <div class="tl-document-sheet__reference"><slot name="reference"></slot></div>
          <div class="tl-document-sheet__recipient"><slot name="recipient"></slot></div>
          <div class="tl-document-sheet__sender"><slot name="sender"></slot></div>
          <div class="tl-document-sheet__heading">
            <div class="tl-document-sheet__title" role="heading"></div>
            <div class="tl-document-sheet__aside"><slot name="aside"></slot></div>
          </div>
        </header>
        <div class="tl-document-sheet__body"><slot></slot></div>
        <footer class="tl-document-sheet__footer"><slot name="footer"></slot></footer>
      </article>`;
  }

  protected override setup() {
    this.root.addEventListener('slotchange', () => this.update());
  }

  protected update() {
    const base = this.$('.tl-document-sheet');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    const title = this.$('.tl-document-sheet__title');
    title.textContent = this.heading;
    title.setAttribute('aria-level', String(this.headingLevel));
    const watermark = this.$('.tl-document-sheet__watermark');
    watermark.textContent = this.watermark;
    watermark.hidden = !this.watermark;
    // 属性の文字は、スロットが空のときの代わりになる
    for (const name of ['reference', 'recipient', 'sender'] as const) {
      const slot = this.$(`slot[name="${name}"]`);
      // 代わりの文字を書き換えても slotchange が起きるので、変わったときだけ書く
      if (slot.textContent !== this[name]) slot.textContent = this[name];
      this.$(`.tl-document-sheet__${name}`).hidden = !this[name] && !this.has(name);
    }
    for (const name of ['aside', 'footer']) this.$(`.tl-document-sheet__${name}`).hidden = !this.has(name);
  }
}

TlDocumentSheet.define('tl-document-sheet');

declare global {
  interface HTMLElementTagNameMap {
    'tl-document-sheet': TlDocumentSheet;
  }
}
