import { icons, TlElement } from './tl-base';

// #region styles: EmptyState
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--tl-space-1);
  box-sizing: border-box;
  padding: var(--tl-space-6) var(--tl-space-5);
  border: var(--tl-border-width) solid transparent;
  border-radius: var(--tl-radius-lg);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
  text-align: center;
}

.tl-empty-state[data-size='sm'] {
  padding-block: var(--tl-space-5);
  font-size: var(--tl-text-sm);
}

.tl-empty-state[data-size='lg'] {
  padding-block: calc(var(--tl-space-6) * 1.5);
  font-size: var(--tl-text-lg);
}

.tl-empty-state[data-variant='outline'] {
  border-color: var(--tl-border-strong);
  border-style: dashed;
}

.tl-empty-state[data-variant='filled'] {
  background: var(--tl-surface-sunken);
}

.tl-empty-state__icon {
  display: inline-flex;
  color: var(--tl-text-muted);
  font-size: 2.5em;
}

.tl-empty-state__title,
.tl-empty-state__description {
  margin: 0;
  overflow-wrap: anywhere;
  text-autospace: var(--tl-autospace);
  word-break: var(--tl-phrase-break);
}

.tl-empty-state__title {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: 1.125em;
  font-weight: var(--tl-weight-bold);
}

.tl-empty-state__description {
  max-width: 32em;
  color: var(--tl-text-muted);
}

.tl-empty-state__action {
  margin-top: var(--tl-space-3);
}
`;
// #endregion

/**
 * `<tl-empty-state heading="書類がありません" description="…"><tl-button slot="action">作成</tl-button></tl-empty-state>`
 *
 * スロット：`icon`（省ける）、`action`
 */
export class TlEmptyState extends TlElement {
  static override props = {
    heading: '',
    description: '',
    variant: 'plain',
    size: 'md',
  };
  static override styles = `${styles}
:host { display: block; }`;

  declare heading: string;
  declare description: string;
  declare variant: 'plain' | 'outline' | 'filled';
  declare size: 'sm' | 'md' | 'lg';

  protected template() {
    return `
      <div class="tl-empty-state" part="base">
        <span class="tl-empty-state__icon"><slot name="icon">${icons.inbox}</slot></span>
        <p class="tl-empty-state__title"></p>
        <p class="tl-empty-state__description"></p>
        <div class="tl-empty-state__action"><slot name="action"></slot></div>
      </div>`;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('.tl-empty-state__action'));
  }

  protected update() {
    const base = this.$('.tl-empty-state');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    this.$('.tl-empty-state__title').textContent = this.heading;
    this.$('.tl-empty-state__description').textContent = this.description;
    this.$('.tl-empty-state__description').hidden = !this.description;
  }
}

TlEmptyState.define('tl-empty-state');

declare global {
  interface HTMLElementTagNameMap {
    'tl-empty-state': TlEmptyState;
  }
}
