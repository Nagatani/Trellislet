import { TlElement } from './tl-base';

// #region styles: Prose
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
/* 中身は要素名の強さだけで指定する。リセット CSS には勝ち、部品や利用側のクラスには負ける */
.tl-prose {
  display: block;
  max-width: 42em;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-body);
  line-height: var(--tl-leading-loose);
  overflow-wrap: anywhere;
  text-autospace: var(--tl-autospace);
}

.tl-prose[data-size='sm'] {
  font-size: var(--tl-text-md);
}

.tl-prose[data-size='lg'] {
  font-size: calc(1.125rem * var(--tl-text-scale));
}

.tl-prose[data-wide] {
  max-width: none;
}

:where(.tl-prose) :is(h1, h2, h3, h4, h5, h6, p, ul, ol, dl, dd, blockquote, figure, pre, table, hr) {
  margin: 0;
}

:where(.tl-prose > * + *),
:where(.tl-prose > *) + :is(h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, figure, pre, table, hr) {
  margin-block-start: 1.25em;
}

:where(.tl-prose) :is(h1, h2, h3, h4, h5, h6) {
  font-family: var(--tl-font-heading);
  font-weight: var(--tl-weight-bold);
  letter-spacing: var(--tl-heading-tracking);
  line-height: var(--tl-leading-snug);
  text-wrap: balance;
  word-break: var(--tl-phrase-break);
}

/* 桁や記号をそろえて読むところは、空きを入れない */
:where(.tl-prose) :is(code, kbd, samp, pre, table, input, textarea, select) {
  text-autospace: no-autospace;
}

:where(.tl-prose) :is(h1) {
  font-size: 2em;
}

:where(.tl-prose) :is(h2) {
  font-size: 1.5em;
}

:where(.tl-prose) :is(h3) {
  font-size: 1.25em;
}

:where(.tl-prose) :is(h4, h5, h6) {
  font-size: 1em;
}

:where(.tl-prose > *) + h2 {
  margin-block-start: 2em;
}

:where(.tl-prose > *) + :is(h3, h4, h5, h6) {
  margin-block-start: 1.75em;
}

:where(.tl-prose > :is(h1, h2, h3, h4, h5, h6)) + :is(h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, figure, pre, table, hr) {
  margin-block-start: 0.75em;
}

:where(.tl-prose:not([data-headings='plain'])) :is(h2) {
  padding-block-end: var(--tl-heading-pad-end);
  padding-inline-start: var(--tl-heading-pad-start);
  border-block-end: var(--tl-heading-line);
  border-inline-start: var(--tl-heading-bar);
}

:where(.tl-prose:not([data-headings='plain'])) :is(h3) {
  padding-inline-start: 0.6em;
  border-inline-start: 0.2em solid var(--tl-accent);
}

:where(.tl-prose) a:where(:any-link) {
  color: var(--tl-accent-text);
  text-decoration-thickness: max(1px, 0.06em);
  text-underline-offset: 0.2em;
}

:where(.tl-prose) :is(strong, b, dt, th) {
  font-weight: var(--tl-weight-bold);
}

/* 和文の斜体は読みにくいので、圏点で強調する */
:where(.tl-prose) em:where(:lang(ja)) {
  font-style: normal;
  -webkit-text-emphasis: filled dot;
  text-emphasis: filled dot;
}

:where(.tl-prose) :is(mark) {
  background: linear-gradient(transparent 60%, var(--tl-marker) 60%);
  color: inherit;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

:where(.tl-prose) :is(small, figcaption) {
  color: var(--tl-text-muted);
  font-size: 0.875em;
}

:where(.tl-prose) :is(rt) {
  font-size: 0.5em;
}

:where(.tl-prose) :is(ul, ol) {
  padding-inline-start: 1.6em;
}

:where(.tl-prose) :is(li + li, li > :is(ul, ol)) {
  margin-block-start: 0.35em;
}

:where(.tl-prose) :is(li)::marker {
  color: var(--tl-accent-text);
}

:where(.tl-prose) :is(dd) {
  padding-inline-start: 1.6em;
}

:where(.tl-prose) :is(blockquote) {
  padding: 0.25em 0 0.25em 1.1em;
  border-inline-start: 0.25em solid var(--tl-border-strong);
  color: var(--tl-text-muted);
}

:where(.tl-prose) :is(blockquote > * + :is(p, ul, ol, footer)) {
  margin-block-start: 0.75em;
}

:where(.tl-prose) :is(cite) {
  font-size: 0.875em;
  font-style: normal;
}

:where(.tl-prose) :is(code, kbd, samp, pre) {
  font-family: var(--tl-font-mono);
  font-size: 0.875em;
}

:where(.tl-prose) :is(:where(:not(pre)) > code, kbd) {
  padding: 0.15em 0.4em;
  border-radius: var(--tl-radius-sm);
  background: var(--tl-surface-sunken);
}

:where(.tl-prose) :is(pre) {
  padding: 1em 1.25em;
  overflow-x: auto;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-sunken);
  line-height: var(--tl-leading-relaxed);
  overflow-wrap: normal;
}

:where(.tl-prose) :is(pre code) {
  font-size: inherit;
}

:where(.tl-prose) :is(table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9375em;
  line-height: var(--tl-leading-relaxed);
}

:where(.tl-prose) :is(th, td) {
  padding: 0.5em 0.75em;
  border-block-end: var(--tl-border-width) solid var(--tl-border);
  text-align: start;
  vertical-align: top;
}

:where(.tl-prose) :is(thead th) {
  border-block-end-color: var(--tl-border-strong);
  background: var(--tl-surface-sunken);
}

:where(.tl-prose) :is(hr) {
  border: 0;
  border-block-start: var(--tl-border-width) solid var(--tl-border-strong);
}

:where(.tl-prose > *) + hr,
:where(.tl-prose > hr) + :is(h1, h2, h3, h4, h5, h6, p, ul, ol, dl, blockquote, figure, pre, table, hr) {
  margin-block-start: 2em;
}

:where(.tl-prose) :is(img, video) {
  max-width: 100%;
  height: auto;
}

:where(.tl-prose[data-indent]) > p {
  text-indent: 1em;
}

:where(.tl-prose[data-indent] > p) + p {
  margin-block-start: 0;
}

:where(.tl-prose[data-drop-cap]) > p:where(:first-of-type) {
  text-indent: 0;
}

:where(.tl-prose[data-drop-cap]) > p:where(:first-of-type)::first-letter {
  float: inline-start;
  margin-inline-end: 0.12em;
  color: var(--tl-accent-text);
  font-family: var(--tl-font-heading);
  font-size: 3.4em;
  font-weight: var(--tl-weight-bold);
  line-height: var(--tl-leading-none);
}
`;
// #endregion

/** 中身は利用者の HTML なので、クラスではなく要素名と属性に当てる。 */
const css = styles.replaceAll('.tl-prose', 'tl-prose').replaceAll('[data-', '[');
const applied = new WeakSet<Node>();
let sheet: CSSStyleSheet | undefined;

/** 要素が置かれた文書（または Shadow DOM）に、スタイルを一度だけ加える。 */
function applyTo(root: Node): void {
  if (applied.has(root) || !(root instanceof Document || root instanceof ShadowRoot)) return;
  applied.add(root);
  if ('adoptedStyleSheets' in root && typeof CSSStyleSheet !== 'undefined' && 'replaceSync' in CSSStyleSheet.prototype) {
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
    }
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } else {
    const style = document.createElement('style');
    style.textContent = css;
    (root instanceof Document ? root.head : root).append(style);
  }
}

/**
 * `<tl-prose><h2>見出し</h2><p>本文</p></tl-prose>`
 *
 * 記事や規約など、素の HTML をまとめて整える。中身は普通の HTML のままなので、自分の CSS でも変えられる。
 *
 * - `size`：sm / md / lg
 * - `headings="plain"`：h2 と h3 の、テーマごとの飾りを外す
 * - `indent`：段落の頭を 1 字下げる　`drop-cap`：最初の 1 文字を大きくする　`wide`：幅いっぱいに広げる
 */
export class TlProse extends TlElement {
  static override props = { size: 'md', headings: 'theme', indent: false, dropCap: false, wide: false };
  static override styles = ':host { display: block; }';

  declare size: 'sm' | 'md' | 'lg';
  declare headings: 'theme' | 'plain';
  declare indent: boolean;
  declare dropCap: boolean;
  declare wide: boolean;

  override connectedCallback() {
    super.connectedCallback();
    applyTo(this.getRootNode());
  }

  protected template() {
    return '<slot></slot>';
  }

  /** 属性がそのまま CSS に効くので、反映することはない。 */
  protected update() {}
}

TlProse.define('tl-prose');

declare global {
  interface HTMLElementTagNameMap {
    'tl-prose': TlProse;
  }
}
