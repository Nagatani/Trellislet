import { TlElement } from './tl-base';

// #region styles: Divider
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-divider {
  --_line: var(--tl-border-width) solid var(--tl-border);

  display: flex;
  align-items: center;
  align-self: stretch;
  color: var(--tl-text-muted);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-divider[data-variant='dashed'] {
  --_line: max(1px, var(--tl-border-width)) dashed var(--tl-border-strong);
}

.tl-divider[data-variant='double'] {
  --_line: 3px double var(--tl-border-strong);
}

.tl-divider[data-variant='thick'] {
  --_line: 3px solid var(--tl-text);
}

.tl-divider::before,
.tl-divider::after {
  flex: 1;
  border-top: var(--_line);
  content: '';
}

.tl-divider[data-orientation='vertical'] {
  flex-direction: column;
  min-height: 1em;
}

.tl-divider[data-orientation='vertical']::before,
.tl-divider[data-orientation='vertical']::after {
  border-top: 0;
  border-inline-start: var(--_line);
}

.tl-divider[data-align='start']::before,
.tl-divider[data-align='end']::after {
  flex: 0 0 1.5em;
}

.tl-divider__label {
  padding: 0 0.75em;
}

.tl-divider[data-orientation='vertical'] .tl-divider__label {
  padding: 0.5em 0;
}
`;
// #endregion

/**
 * `<tl-divider variant="double">または</tl-divider>`。文字は省ける。
 */
export class TlDivider extends TlElement {
  static override props = {
    variant: 'solid',
    orientation: 'horizontal',
    align: 'center',
  };
  static override styles = `${styles}
:host { display: block; }
:host([orientation='vertical']) { display: inline-flex; align-self: stretch; }`;

  declare variant: 'solid' | 'dashed' | 'double' | 'thick';
  declare orientation: 'horizontal' | 'vertical';
  declare align: 'start' | 'center' | 'end';

  protected template() {
    return `
      <div class="tl-divider" part="base" role="separator"><span class="tl-divider__label"><slot></slot></span></div>`;
  }

  protected override setup() {
    this.hideWhenEmpty(this.$('.tl-divider__label'));
  }

  protected update() {
    const base = this.$('.tl-divider');
    base.dataset.variant = this.variant;
    base.dataset.orientation = this.orientation;
    base.dataset.align = this.align;
    base.setAttribute('aria-orientation', this.orientation);
    this.forwardAria(base);
  }
}

TlDivider.define('tl-divider');

declare global {
  interface HTMLElementTagNameMap {
    'tl-divider': TlDivider;
  }
}
