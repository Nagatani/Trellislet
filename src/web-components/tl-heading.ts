import { TlElement } from './tl-base';

// #region styles: Heading
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-heading {
  box-sizing: border-box;
  margin: 0;
  color: var(--tl-text);
  font-family: var(--tl-font-heading);
  font-size: var(--tl-text-2xl);
  font-weight: var(--tl-weight-bold);
  letter-spacing: var(--tl-heading-tracking);
  line-height: var(--tl-leading-snug);
  overflow-wrap: anywhere;
  text-align: start;
  text-autospace: var(--tl-autospace);
  text-wrap: balance;
  word-break: var(--tl-phrase-break);
}

.tl-heading[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-heading[data-size='md'] {
  font-size: var(--tl-text-md);
}

.tl-heading[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-heading[data-size='xl'] {
  font-size: var(--tl-text-xl);
}

/* 大きな見出しは、狭い画面で 1 行の文字数が減りすぎないように縮める */
.tl-heading[data-size='3xl'] {
  font-size: clamp(var(--tl-text-2xl), 6vw, var(--tl-text-3xl));
  line-height: var(--tl-leading-tight);
}

.tl-heading[data-size='4xl'] {
  font-size: clamp(var(--tl-text-2xl), 8vw, var(--tl-text-4xl));
  line-height: var(--tl-leading-tight);
}

.tl-heading[data-align='center'] {
  text-align: center;
}

.tl-heading[data-align='end'] {
  text-align: end;
}

.tl-heading__eyebrow {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--tl-accent-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-medium);
  letter-spacing: 0.08em;
  line-height: var(--tl-leading-normal);
}

.tl-heading[data-decoration='theme'] {
  padding-block-end: var(--tl-heading-pad-end);
  padding-inline-start: var(--tl-heading-pad-start);
  border-block-end: var(--tl-heading-line);
  border-inline-start: var(--tl-heading-bar);
}

.tl-heading[data-decoration='underline'] {
  padding-block-end: 0.35em;
  border-block-end: max(1px, var(--tl-border-width)) solid var(--tl-border-strong);
}

.tl-heading[data-decoration='bar'] {
  padding-inline-start: 0.6em;
  border-inline-start: 0.25em solid var(--tl-accent);
}

.tl-heading[data-decoration='double'] {
  padding-block: 0.35em;
  border-block: 3px double var(--tl-border-strong);
}

.tl-heading[data-decoration='marker'] .tl-heading__text {
  background: linear-gradient(transparent 60%, var(--tl-marker) 60%);
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

/* 文字の左右に線を引く */
.tl-heading[data-decoration='lines'] {
  display: grid;
  grid-template-columns: minmax(1em, 1fr) auto minmax(1em, 1fr);
  align-items: center;
  column-gap: 0.75em;
  text-align: center;
}

.tl-heading[data-decoration='lines'][data-align='start'] {
  grid-template-columns: 0 auto minmax(1em, 1fr);
  column-gap: 0;
}

.tl-heading[data-decoration='lines'][data-align='end'] {
  grid-template-columns: minmax(1em, 1fr) auto 0;
  column-gap: 0;
}

.tl-heading[data-decoration='lines']::before,
.tl-heading[data-decoration='lines']::after {
  grid-row: 2;
  border-block-start: max(1px, var(--tl-border-width)) solid var(--tl-border-strong);
  content: '';
}

.tl-heading[data-decoration='lines']::before {
  grid-column: 1;
}

.tl-heading[data-decoration='lines']::after {
  grid-column: 3;
}

.tl-heading[data-decoration='lines'] .tl-heading__eyebrow {
  grid-row: 1;
  grid-column: 1 / -1;
}

.tl-heading[data-decoration='lines'] .tl-heading__text {
  grid-row: 2;
  grid-column: 2;
}

.tl-heading[data-decoration='lines'][data-align='start'] .tl-heading__text {
  padding-inline-end: 0.75em;
}

.tl-heading[data-decoration='lines'][data-align='end'] .tl-heading__text {
  padding-inline-start: 0.75em;
}
`;
// #endregion

const SIZES = ['3xl', '2xl', 'xl', 'lg', 'md', 'md'];

/**
 * `<tl-heading level="2" decoration="theme" eyebrow="お知らせ">夏季休業について</tl-heading>`
 *
 * - `level` は 1〜6。読み上げでは h1〜h6 と同じ見出しになる
 * - `size`（sm〜4xl）を省くと、階層で決まる
 * - `decoration`：none / theme（テーマごとに変わる） / underline / bar / double / marker / lines
 */
export class TlHeading extends TlElement {
  static override props = { level: 2, size: '', decoration: 'none', align: 'start', eyebrow: '' };
  static override styles = `${styles}
:host { display: block; }`;

  declare level: number;
  declare size: '' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  declare decoration: 'none' | 'theme' | 'underline' | 'bar' | 'double' | 'marker' | 'lines';
  declare align: 'start' | 'center' | 'end';
  declare eyebrow: string;

  protected template() {
    return '<div class="tl-heading" part="base" role="heading"><span class="tl-heading__eyebrow" part="eyebrow"></span><span class="tl-heading__text"><slot></slot></span></div>';
  }

  protected update() {
    const base = this.$('.tl-heading');
    const level = Math.min(6, Math.max(1, Math.round(this.level) || 2));
    base.setAttribute('aria-level', String(level));
    base.dataset.size = this.size || SIZES[level - 1]!;
    base.dataset.decoration = this.decoration;
    base.dataset.align = this.align;
    this.forwardAria(base);
    const eyebrow = this.$('.tl-heading__eyebrow');
    eyebrow.textContent = this.eyebrow;
    eyebrow.hidden = !this.eyebrow;
  }
}

TlHeading.define('tl-heading');

declare global {
  interface HTMLElementTagNameMap {
    'tl-heading': TlHeading;
  }
}
