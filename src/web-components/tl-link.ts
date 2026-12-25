import { icons, setAttribute, TlElement } from './tl-base';

// #region styles: Link
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-link {
  border-radius: var(--tl-radius-sm);
  color: var(--tl-accent-text);
  text-decoration: underline;
  text-decoration-thickness: max(1px, 0.06em);
  text-underline-offset: 0.2em;
}

.tl-link:hover {
  text-decoration-thickness: max(2px, 0.12em);
}

.tl-link:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-link[data-variant='quiet'] {
  color: var(--tl-text-muted);
  text-decoration-color: transparent;
}

.tl-link[data-variant='quiet']:hover {
  color: var(--tl-text);
  text-decoration-color: currentcolor;
}

.tl-link[data-variant='strong'] {
  font-weight: var(--tl-weight-bold);
}

.tl-link__icon {
  margin-inline-start: 0.2em;
  vertical-align: -0.1em;
}

/* 見た目からは隠し、読み上げには残す */
.tl-link__note {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;
// #endregion

/**
 * `<tl-link href="/terms">利用規約</tl-link>`
 *
 * `external` を付けると新しいタブで開き、印と読み上げの補足が付く。
 */
export class TlLink extends TlElement {
  static override props = {
    href: '', target: '', rel: '', download: '', variant: 'underline', external: false, externalLabel: '（新しいタブで開きます）',
  };
  static override delegatesFocus = true;
  static override styles = `${styles}
:host { display: inline; }`;

  declare href: string;
  declare target: string;
  declare rel: string;
  declare download: string;
  declare variant: 'underline' | 'quiet' | 'strong';
  declare external: boolean;
  declare externalLabel: string;

  protected template() {
    return `<a class="tl-link" part="base"><slot></slot><span id="mark">${icons.externalLink.replace('<svg ', '<svg class="tl-link__icon" ')}</span><span class="tl-link__note"></span></a>`;
  }

  protected update() {
    const link = this.$('a');
    link.dataset.variant = this.variant;
    setAttribute(link, 'href', this.getAttribute('href'));
    setAttribute(link, 'target', this.target || (this.external && '_blank'));
    setAttribute(link, 'rel', this.rel || (this.external && 'noopener noreferrer'));
    if (this.hasAttribute('download')) link.setAttribute('download', this.download);
    else link.removeAttribute('download');
    this.forwardAria(link);
    this.$('#mark').hidden = !this.external;
    this.$('.tl-link__note').hidden = !this.external;
    this.$('.tl-link__note').textContent = this.externalLabel;
  }

  override click() {
    this.$('a').click();
  }
}

TlLink.define('tl-link');

declare global {
  interface HTMLElementTagNameMap {
    'tl-link': TlLink;
  }
}
