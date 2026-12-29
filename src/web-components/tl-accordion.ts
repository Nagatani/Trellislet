import { icons, setAttribute, TlElement } from './tl-base';

// #region styles: Accordion
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-accordion {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-accordion[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-accordion[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-accordion[data-variant='card'] {
  gap: var(--tl-space-2);
}

.tl-accordion__item {
  border-bottom: var(--tl-border-width) solid var(--tl-border);
}

.tl-accordion[data-variant='card'] .tl-accordion__item {
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
}

.tl-accordion__heading {
  margin: 0;
  font: inherit;
}

.tl-accordion__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  width: 100%;
  min-height: var(--tl-target);
  margin: 0;
  padding: 0.75em 0.25em;
  border: 0;
  border-radius: var(--tl-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: var(--tl-weight-medium);
  text-align: start;
  cursor: pointer;
}

.tl-accordion[data-variant='card'] .tl-accordion__trigger {
  padding-inline: 1em;
  border-radius: var(--tl-radius-md);
}

.tl-accordion__trigger:hover:not(:disabled) .tl-accordion__chevron {
  color: var(--tl-text);
}

.tl-accordion__trigger:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-accordion__trigger:disabled {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-accordion__chevron {
  flex: none;
  color: var(--tl-text-muted);
  font-size: 1.2em;
  transition: transform var(--tl-duration) var(--tl-ease);
}

.tl-accordion__trigger[aria-expanded='true'] .tl-accordion__chevron {
  transform: rotate(180deg);
}

/* 高さを測らずに開閉を動かす */
.tl-accordion__panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows var(--tl-duration) var(--tl-ease),
    visibility var(--tl-duration);
}

.tl-accordion__panel[data-open] {
  grid-template-rows: 1fr;
  visibility: visible;
}

.tl-accordion__clip {
  min-height: 0;
  overflow: hidden;
}

.tl-accordion__content {
  padding: 0 0.25em 1em;
  color: var(--tl-text-muted);
}

.tl-accordion[data-variant='card'] .tl-accordion__content {
  padding-inline: 1em;
}
`;
// #endregion

/** `<tl-accordion>` の直下に置く項目。`tl-toggle`（`detail.open`）を発火する。 */
export class TlAccordionItem extends TlElement {
  static override props = { heading: '', value: '', open: false, disabled: false, headingLevel: 3 };
  static override delegatesFocus = true;
  static override styles = `${styles}
:host { display: block; }`;

  declare heading: string;
  declare value: string;
  declare open: boolean;
  declare disabled: boolean;
  declare headingLevel: number;

  protected template() {
    return `
      <div class="tl-accordion">
        <div class="tl-accordion__item" part="item">
          <div class="tl-accordion__heading" role="heading">
            <button class="tl-accordion__trigger" id="trigger" part="trigger" type="button" aria-controls="panel">
              <span class="text"></span>${icons.chevron('class="tl-accordion__chevron"')}
            </button>
          </div>
          <div class="tl-accordion__panel" id="panel" role="region" aria-labelledby="trigger">
            <div class="tl-accordion__clip"><div class="tl-accordion__content"><slot></slot></div></div>
          </div>
        </div>
      </div>`;
  }

  protected override setup() {
    this.$('button').addEventListener('click', () => {
      this.open = !this.open;
      this.emit('tl-toggle', { open: this.open, value: this.value });
    });
  }

  /** 見た目の設定は親から受け取る。親の属性が変わったときにも呼ばれる。 */
  update() {
    const parent = this.parentElement;
    const base = this.$('.tl-accordion');
    base.dataset.variant = parent?.getAttribute('variant') ?? 'line';
    base.dataset.size = parent?.getAttribute('size') ?? 'md';
    this.$('.text').textContent = this.heading;
    this.$('[role="heading"]').setAttribute('aria-level', String(this.headingLevel));
    const button = this.$<HTMLButtonElement>('button');
    button.disabled = this.disabled;
    button.setAttribute('aria-expanded', String(this.open));
    const panel = this.$('#panel');
    setAttribute(panel, 'data-open', this.open);
    setAttribute(panel, 'inert', !this.open);
  }
}

/**
 * ```html
 * <tl-accordion multiple>
 *   <tl-accordion-item value="a" heading="送料は？" open>全国一律です。</tl-accordion-item>
 * </tl-accordion>
 * ```
 *
 * イベント：`tl-change`（`detail.value` は開いている項目の value の配列）
 */
export class TlAccordion extends TlElement {
  static override props = { multiple: false, variant: 'line', size: 'md' };
  static override styles = `
:host { display: flex; flex-direction: column; }
:host([variant='card']) { gap: var(--tl-space-2); }`;

  declare multiple: boolean;
  declare variant: 'line' | 'card';
  declare size: 'sm' | 'md' | 'lg';

  private get items(): TlAccordionItem[] {
    return [...this.children].filter((child): child is TlAccordionItem => child instanceof TlAccordionItem);
  }

  protected template() {
    return '<slot></slot>';
  }

  protected override setup() {
    this.addEventListener('tl-toggle', (event) => {
      const { items } = this;
      const source = items.find((item) => item === event.target);
      if (!source) return; // 入れ子の Accordion からのイベント
      if (source.open && !this.multiple) {
        for (const item of items) if (item !== source) item.open = false;
      }
      this.emit('tl-change', { value: items.filter((item) => item.open).map((item) => item.value) });
    });
  }

  protected update() {
    for (const item of this.items) item.update();
  }
}

TlAccordionItem.define('tl-accordion-item');
TlAccordion.define('tl-accordion');

declare global {
  interface HTMLElementTagNameMap {
    'tl-accordion': TlAccordion;
    'tl-accordion-item': TlAccordionItem;
  }
}
