import { setAttribute, TlElement } from './tl-base';

// #region styles: Text
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-text {
  margin: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-body);
  font-weight: var(--tl-weight-regular);
  line-height: var(--tl-leading-loose);
  overflow-wrap: anywhere;
  text-autospace: var(--tl-autospace);
}

.tl-text:is(code, kbd, samp, pre) {
  text-autospace: no-autospace;
}

.tl-text[data-inline] {
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
}

.tl-text[data-size='2xs'] {
  font-size: var(--tl-text-2xs);
}

.tl-text[data-size='xs'] {
  font-size: var(--tl-text-xs);
}

.tl-text[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-text[data-size='md'] {
  font-size: var(--tl-text-md);
}

.tl-text[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-text[data-size='xl'] {
  font-size: var(--tl-text-xl);
}

.tl-text[data-size='2xl'] {
  font-size: var(--tl-text-2xl);
}

.tl-text:is([data-size='xl'], [data-size='2xl']):not([data-inline]) {
  line-height: var(--tl-leading-relaxed);
}

.tl-text[data-weight='regular'] {
  font-weight: var(--tl-weight-regular);
}

.tl-text[data-weight='medium'] {
  font-weight: var(--tl-weight-medium);
}

.tl-text[data-weight='bold'] {
  font-weight: var(--tl-weight-bold);
}

.tl-text[data-tone='default'] {
  color: var(--tl-text);
}

.tl-text[data-tone='muted'] {
  color: var(--tl-text-muted);
}

.tl-text[data-tone='accent'] {
  color: var(--tl-accent-text);
}

.tl-text[data-tone='success'] {
  color: var(--tl-success-text);
}

.tl-text[data-tone='warning'] {
  color: var(--tl-warning-text);
}

.tl-text[data-tone='danger'] {
  color: var(--tl-danger-text);
}

.tl-text[data-tone='info'] {
  color: var(--tl-info-text);
}

.tl-text[data-font='body'] {
  font-family: var(--tl-font);
}

.tl-text[data-font='heading'] {
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
}

.tl-text[data-font='mono'] {
  font-family: var(--tl-font-mono);
}

.tl-text[data-align='start'] {
  text-align: start;
}

.tl-text[data-align='center'] {
  text-align: center;
}

.tl-text[data-align='end'] {
  text-align: end;
}

.tl-text[data-align='justify'] {
  text-align: justify;
}

/* 塗りの上でも読めるよう、文字色は本文の色に固定する。行内で使うと、文字のある所だけが塗られる */
.tl-text[data-decoration='marker'] {
  background: linear-gradient(transparent 60%, var(--tl-marker) 60%);
  color: var(--tl-text);
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.tl-text[data-decoration='marker']:not([data-inline]) {
  width: fit-content;
  background: var(--tl-marker);
}

.tl-text[data-decoration='underline'] {
  text-decoration: underline max(1px, 0.08em);
  text-underline-offset: 0.25em;
}

.tl-text[data-decoration='wavy'] {
  text-decoration: underline wavy var(--tl-danger) max(1px, 0.08em);
  text-underline-offset: 0.25em;
}

/* 圏点 */
.tl-text[data-decoration='dots'] {
  -webkit-text-emphasis: filled dot;
  text-emphasis: filled dot;
}

.tl-text[data-decoration='strike'] {
  text-decoration: line-through;
}

.tl-text[data-tabular] {
  font-variant-numeric: tabular-nums;
  text-autospace: no-autospace;
}

.tl-text[data-clamp] {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--_lines);
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  /* 下地の色が消えるので、下線で示す */
  .tl-text[data-decoration='marker'] {
    text-decoration: underline;
  }
}
`;
// #endregion

/**
 * `<tl-text tone="muted" size="sm">補足の文</tl-text>`、文中では `<tl-text inline decoration="marker">強調</tl-text>`
 *
 * - 既定は段落。`inline` を付けると文中の一部になり、大きさと行間を周りの文から引き継ぐ
 * - `decoration`：none / marker / underline / wavy / dots（圏点） / strike
 * - `lines="2"` で、2 行を超えた分を「…」で省略する
 */
export class TlText extends TlElement {
  static override props = {
    inline: false, size: '', weight: '', tone: '', font: '', align: '', decoration: 'none', tabular: false, lines: 0,
  };
  static override styles = `${styles}
:host { display: block; }
:host([inline]) { display: inline; }`;

  declare inline: boolean;
  declare size: '' | '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  declare weight: '' | 'regular' | 'medium' | 'bold';
  declare tone: '' | 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  declare font: '' | 'body' | 'heading' | 'mono';
  declare align: '' | 'start' | 'center' | 'end' | 'justify';
  declare decoration: 'none' | 'marker' | 'underline' | 'wavy' | 'dots' | 'strike';
  declare tabular: boolean;
  declare lines: number;

  protected template() {
    return '<span class="tl-text" part="base"><slot></slot></span>';
  }

  protected update() {
    const base = this.$('.tl-text');
    // 段落の役割と箱は、行内のときだけ外す
    setAttribute(base, 'role', !this.inline && 'paragraph');
    base.style.display = this.inline || this.lines > 0 ? '' : 'block';
    for (const name of ['inline', 'size', 'weight', 'tone', 'font', 'align', 'decoration', 'tabular'] as const) {
      setAttribute(base, `data-${name}`, this[name]);
    }
    setAttribute(base, 'data-clamp', this.lines > 0);
    if (this.lines > 0) base.style.setProperty('--_lines', String(this.lines));
    else base.style.removeProperty('--_lines');
  }
}

TlText.define('tl-text');

declare global {
  interface HTMLElementTagNameMap {
    'tl-text': TlText;
  }
}
