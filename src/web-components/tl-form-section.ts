import { TlElement } from './tl-base';

// #region styles: FormSection
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-form-section {
  display: grid;
  gap: var(--tl-space-4) var(--tl-space-6);
  box-sizing: border-box;
  padding: var(--tl-space-5) 0;
  border-top: var(--tl-border-width) solid var(--tl-border);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

@media (min-width: 45rem) {
  .tl-form-section[data-layout='split'] {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  }
}

.tl-form-section__intro {
  min-width: 0;
}

.tl-form-section__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25em 0.6em;
  margin: 0;
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: var(--tl-text-lg);
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-normal);
}

.tl-form-section__number {
  color: var(--tl-accent-text);
  font-variant-numeric: tabular-nums;
}

.tl-form-section__requirement {
  padding: 0.1em 0.6em;
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-sm);
  color: var(--tl-text-muted);
  font-family: var(--tl-font);
  font-size: var(--tl-text-xs);
  font-weight: var(--tl-weight-medium);
}

.tl-form-section__requirement[data-requirement='required'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-danger);
  color: var(--tl-on-danger);
}

.tl-form-section__description {
  margin: var(--tl-space-1) 0 0;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
}

.tl-form-section__fields {
  display: grid;
  gap: var(--tl-space-4);
  align-content: start;
  min-width: 0;
}
`;
// #endregion

/**
 * ```html
 * <tl-form-section heading="申請者" number="1" requirement="required">
 *   <tl-input label="氏名" name="name"></tl-input>
 * </tl-form-section>
 * ```
 *
 * 続けて並べると罫線で区切られる。中の入力欄は、外側の `<form>` にそのまま載る。
 */
export class TlFormSection extends TlElement {
  static override props = { heading: '', description: '', number: '', requirement: '', layout: 'split', headingLevel: 3 };
  static override styles = `${styles}
:host { display: block; }`;

  declare heading: string;
  declare description: string;
  declare number: string;
  declare requirement: '' | 'required' | 'optional';
  declare layout: 'split' | 'stacked';
  declare headingLevel: number;

  protected template() {
    return `
      <section class="tl-form-section" part="base" aria-labelledby="title">
        <div class="tl-form-section__intro">
          <div class="tl-form-section__title" id="title" role="heading">
            <span class="tl-form-section__number"></span><span id="heading"></span><span class="tl-form-section__requirement"></span>
          </div>
          <p class="tl-form-section__description"></p>
        </div>
        <div class="tl-form-section__fields"><slot></slot></div>
      </section>`;
  }

  protected update() {
    this.$('.tl-form-section').dataset.layout = this.layout;
    this.$('#title').setAttribute('aria-level', String(this.headingLevel));
    this.$('#heading').textContent = this.heading;
    for (const name of ['number', 'description'] as const) {
      const el = this.$(`.tl-form-section__${name}`);
      el.textContent = this[name];
      el.hidden = !this[name];
    }
    const mark = this.$('.tl-form-section__requirement');
    mark.dataset.requirement = this.requirement;
    mark.textContent = this.requirement === 'required' ? this.t('必須') : this.t('任意');
    mark.hidden = !this.requirement;
  }
}

TlFormSection.define('tl-form-section');

declare global {
  interface HTMLElementTagNameMap {
    'tl-form-section': TlFormSection;
  }
}
