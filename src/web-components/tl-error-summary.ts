import { focusField } from './lib/focusField';
import { h, icon, patch } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: ErrorSummary
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-error-summary {
  display: flex;
  align-items: flex-start;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  width: 100%;
  padding: var(--tl-space-4);
  border: max(2px, var(--tl-border-width)) solid var(--tl-danger-text);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  line-height: var(--tl-leading-relaxed);
}

.tl-error-summary[data-size='sm'] {
  gap: var(--tl-space-2);
  padding: var(--tl-space-3);
  font-size: var(--tl-text-sm);
}

.tl-error-summary[data-size='lg'] {
  padding: var(--tl-space-5);
  font-size: var(--tl-text-lg);
}

/* 送信したときに移ってくるので、マウスで押した場合も今の場所を示す */
.tl-error-summary:focus {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-error-summary__icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  height: 1.6em;
  color: var(--tl-danger-text);
}

.tl-error-summary__icon > svg {
  width: 1.3em;
  height: 1.3em;
}

.tl-error-summary__content {
  flex: 1;
  min-width: 0;
}

.tl-error-summary__heading {
  margin: 0;
  color: var(--tl-danger-text);
  font-family: var(--tl-font-heading);
  letter-spacing: var(--tl-heading-tracking);
  font-size: 1em;
  font-weight: var(--tl-weight-bold);
  line-height: inherit;
}

.tl-error-summary__list {
  display: flex;
  flex-direction: column;
  gap: var(--tl-space-1);
  margin: var(--tl-space-2) 0 0;
  padding: 0;
  list-style: none;
}

.tl-error-summary__link {
  display: inline-block;
  box-sizing: border-box;
  min-height: var(--tl-target);
  border-radius: var(--tl-radius-sm);
  color: var(--tl-danger-text);
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.tl-error-summary__link:hover {
  text-decoration-thickness: max(2px, 0.12em);
}

.tl-error-summary__link:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}
`;
// #endregion

/**
 * フォームの誤りを上部にまとめ、各欄へのリンクを並べる。誤りがなければ何も表示しない。
 *
 * ```html
 * <tl-error-summary errors='{"title":"件名を入力してください","amount":"金額を 1 円以上で入力してください"}'></tl-error-summary>
 * <tl-input id="title" label="件名" error="件名を入力してください"></tl-input>
 * ```
 *
 * - `errors`：欄の id → エラーの文。欄の `error` と同じものを渡す。並び順は、画面の欄の順にする
 * - 誤りがない状態から現れたとき、まとめへフォーカスが移る。続けて送信したときは `focus()` を呼ぶ
 */
export class TlErrorSummary extends TlElement {
  static override props = { heading: '', headingLevel: 2, size: 'md' };
  static override data = { errors: {} };
  static override styles = `${styles}
:host { display: block; }`;

  declare heading: string;
  declare headingLevel: number;
  declare size: 'sm' | 'md' | 'lg';
  declare errors: Record<string, string>;

  private drawn = false;

  protected template() {
    return '<div class="tl-error-summary" part="base" role="group" aria-labelledby="heading" tabindex="-1"></div>';
  }

  override focus(options?: FocusOptions): void {
    const base = this.$('.tl-error-summary');
    if (!base.hidden) base.focus(options);
  }

  protected update() {
    const base = this.$('.tl-error-summary');
    const items = Object.entries(this.errors).filter(([, message]) => message);
    const appeared = this.drawn && base.hidden && items.length > 0;
    this.drawn = true;
    base.hidden = items.length === 0;
    base.dataset.size = this.size;
    patch(base, [
      h('span', { class: 'tl-error-summary__icon' }, icon('danger')),
      h('div', { class: 'tl-error-summary__content' },
        h('div', { class: 'tl-error-summary__heading', id: 'heading', role: 'heading', 'aria-level': this.headingLevel }, this.heading || this.t('入力内容に {count} か所の誤りがあります', { count: items.length })),
        h('ul', { class: 'tl-error-summary__list', role: 'list' }, items.map(([id, message]) =>
          h('li', { key: id },
            h('a', {
              class: 'tl-error-summary__link', href: `#${id}`,
              onclick: (event: Event) => {
                if (focusField(this.getRootNode() as Document, id)) event.preventDefault();
              },
            }, message))))),
    ]);
    if (appeared) base.focus();
  }
}

TlErrorSummary.define('tl-error-summary');

declare global {
  interface HTMLElementTagNameMap {
    'tl-error-summary': TlErrorSummary;
  }
}
