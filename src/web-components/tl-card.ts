import { setAttribute, TlElement } from './tl-base';

// #region styles: Card, Skeleton
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-card {
  display: flex;
  flex-direction: column;
  gap: var(--tl-space-4);
  box-sizing: border-box;
  min-width: 0;
  padding: var(--tl-space-5);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-lg);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-card[data-size='sm'] {
  gap: var(--tl-space-3);
  padding: var(--tl-space-4);
}

.tl-card[data-size='lg'] {
  gap: var(--tl-space-5);
  padding: var(--tl-space-6);
}

.tl-card[data-variant='elevated'] {
  background: var(--tl-surface-raised);
  box-shadow: var(--tl-shadow-md);
}

.tl-card[data-variant='filled'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-surface-sunken);
}

.tl-card__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--tl-space-3);
}

/* 見出しに 8rem を残せないほど狭いときは、操作を次の行へ送る */
.tl-card__titles {
  flex: 1 1 8rem;
  min-width: 0;
  overflow-wrap: anywhere;
}

.tl-card__title,
.tl-card__description {
  margin: 0;
}

.tl-card__title {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  color: inherit;
  font-size: var(--tl-text-lg);
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-normal);
}

.tl-card__description {
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
}

.tl-card__body {
  flex: 1;
  min-width: 0;
}

.tl-card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tl-space-2);
}

.tl-skeleton {
  display: flex;
  flex-direction: column;
  gap: 0.625em;
  box-sizing: border-box;
  width: 100%;
  font-size: var(--tl-text-md);
}

.tl-skeleton[data-size='sm'] {
  font-size: var(--tl-text-xs);
}

.tl-skeleton[data-size='lg'] {
  font-size: var(--tl-text-xl);
}

.tl-skeleton[data-variant='circle'] {
  width: auto;
}

.tl-skeleton__bone {
  box-sizing: border-box;
  width: 100%;
  height: 0.875em;
  border-radius: var(--tl-radius-sm);
  background: color-mix(in srgb, var(--tl-text-muted) 22%, transparent);
  animation: tl-skeleton-pulse 1.6s ease-in-out infinite;
}

.tl-skeleton[data-variant='text'] .tl-skeleton__bone:last-child:not(:first-child) {
  width: 62%;
}

.tl-skeleton[data-variant='rect'] .tl-skeleton__bone {
  height: 7em;
  border-radius: var(--tl-radius-md);
}

.tl-skeleton[data-variant='circle'] .tl-skeleton__bone {
  width: 2.75em;
  height: 2.75em;
  border-radius: var(--tl-radius-full);
}

@media (prefers-reduced-motion: reduce) {
  .tl-skeleton__bone {
    animation: none;
  }
}

@keyframes tl-skeleton-pulse {
  50% {
    opacity: 0.45;
  }
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-skeleton__bone {
    background: GrayText;
    forced-color-adjust: none;
  }
}
`;
// #endregion

/**
 * `<tl-card heading="売上" description="今月">…</tl-card>`
 *
 * スロット：既定（本文）、`action`、`footer`
 */
export class TlCard extends TlElement {
  static override props = {
    heading: '',
    description: '',
    headingLevel: 3,
    variant: 'outline',
    size: 'md',
    loading: false,
  };
  static override styles = `${styles}
:host { display: block; }
.tl-card { height: 100%; }`;

  declare heading: string;
  declare description: string;
  declare headingLevel: number;
  declare variant: 'outline' | 'elevated' | 'filled';
  declare size: 'sm' | 'md' | 'lg';
  declare loading: boolean;

  protected template() {
    const bone = '<span class="tl-skeleton__bone"></span>';
    return `
      <section class="tl-card" part="base">
        <header class="tl-card__header">
          <div class="tl-card__titles">
            <div class="tl-card__title" role="heading"></div>
            <p class="tl-card__description"></p>
          </div>
          <slot name="action"></slot>
        </header>
        <span class="tl-skeleton" data-variant="text" data-size="md" aria-hidden="true">${bone.repeat(3)}</span>
        <div class="tl-card__body"><slot></slot></div>
        <footer class="tl-card__footer"><slot name="footer"></slot></footer>
      </section>`;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('footer'));
    this.$('header slot').addEventListener('slotchange', () => this.update());
  }

  protected update() {
    const base = this.$('.tl-card');
    base.dataset.variant = this.variant;
    base.dataset.size = this.size;
    setAttribute(base, 'aria-busy', this.loading && 'true');
    const title = this.$('.tl-card__title');
    title.textContent = this.heading;
    title.hidden = !this.heading;
    title.setAttribute('aria-level', String(this.headingLevel));
    this.$('.tl-card__description').textContent = this.description;
    this.$('.tl-card__description').hidden = !this.description;
    const actions = this.$<HTMLSlotElement>('header slot').assignedElements();
    this.$('header').hidden = !this.heading && !this.description && actions.length === 0;
    this.$('.tl-skeleton').hidden = !this.loading;
    this.$('.tl-card__body').hidden = this.loading;
  }
}

TlCard.define('tl-card');

declare global {
  interface HTMLElementTagNameMap {
    'tl-card': TlCard;
  }
}
