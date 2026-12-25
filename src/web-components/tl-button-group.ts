import { setAttribute, TlElement } from './tl-base';

// #region styles: ButtonGroup
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-button-group {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--tl-space-2);
}

.tl-button-group[data-attached] {
  flex-wrap: nowrap;
  gap: 0;
}

.tl-button-group[data-orientation='vertical'] {
  flex-direction: column;
  align-items: stretch;
}

.tl-button-group[data-attached] > * {
  position: relative;
}

/* 重ねた枠線の上に、操作中のものを出す */
.tl-button-group[data-attached] > *:hover {
  z-index: 1;
}

.tl-button-group[data-attached] > *:focus-visible {
  z-index: 2;
}

.tl-button-group[data-attached][data-orientation='horizontal'] > *:not(:first-child) {
  margin-inline-start: calc(var(--tl-border-width) * -1);
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}

.tl-button-group[data-attached][data-orientation='horizontal'] > *:not(:last-child) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}

.tl-button-group[data-attached][data-orientation='vertical'] > *:not(:first-child) {
  margin-block-start: calc(var(--tl-border-width) * -1);
  border-start-start-radius: 0;
  border-start-end-radius: 0;
}

.tl-button-group[data-attached][data-orientation='vertical'] > *:not(:last-child) {
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}
`;
// #endregion

/**
 * ```html
 * <tl-button-group label="表示の切り替え">
 *   <tl-button variant="outline">一覧</tl-button>
 *   <tl-button variant="outline">カード</tl-button>
 * </tl-button-group>
 * ```
 *
 * `spaced` を付けると、つなげずに間を空けて並べる。
 */
export class TlButtonGroup extends TlElement {
  static override props = { label: '', orientation: 'horizontal', spaced: false };
  // 子は Shadow DOM の外にあるので、原本の「> *」の代わりに ::slotted で角と重なりを整える。
  // tl-button の内側の角には、角丸のトークンを子だけ上書きして伝える
  static override styles = `${styles}
:host { display: inline-flex; --_r: var(--tl-radius-md); }
:host(:not([spaced])) ::slotted(*) { position: relative; }
:host(:not([spaced])) ::slotted(:hover) { z-index: 1; }
:host(:not([spaced])) ::slotted(:focus-within) { z-index: 2; }
:host(:not([spaced], [orientation='vertical'])) ::slotted(:not(:first-child)) { margin-inline-start: calc(var(--tl-border-width) * -1); border-start-start-radius: 0; border-end-start-radius: 0; }
:host(:not([spaced], [orientation='vertical'])) ::slotted(:not(:last-child)) { border-start-end-radius: 0; border-end-end-radius: 0; }
:host(:not([spaced], [orientation='vertical'])) ::slotted(:first-child:not(:last-child)) { --tl-radius-md: var(--_r) 0 0 var(--_r); }
:host(:not([spaced], [orientation='vertical'])) ::slotted(:last-child:not(:first-child)) { --tl-radius-md: 0 var(--_r) var(--_r) 0; }
:host([orientation='vertical']:not([spaced])) ::slotted(:not(:first-child)) { margin-block-start: calc(var(--tl-border-width) * -1); border-start-start-radius: 0; border-start-end-radius: 0; }
:host([orientation='vertical']:not([spaced])) ::slotted(:not(:last-child)) { border-end-start-radius: 0; border-end-end-radius: 0; }
:host([orientation='vertical']:not([spaced])) ::slotted(:first-child:not(:last-child)) { --tl-radius-md: var(--_r) var(--_r) 0 0; }
:host([orientation='vertical']:not([spaced])) ::slotted(:last-child:not(:first-child)) { --tl-radius-md: 0 0 var(--_r) var(--_r); }
:host(:not([spaced])) ::slotted(:not(:first-child, :last-child)) { --tl-radius-md: 0; }`;

  declare label: string;
  declare orientation: 'horizontal' | 'vertical';
  declare spaced: boolean;

  protected template() {
    return '<div class="tl-button-group" part="base" role="group"><slot></slot></div>';
  }

  protected update() {
    const base = this.$('.tl-button-group');
    base.dataset.orientation = this.orientation;
    setAttribute(base, 'data-attached', !this.spaced);
    setAttribute(base, 'aria-label', this.label);
  }
}

TlButtonGroup.define('tl-button-group');

declare global {
  interface HTMLElementTagNameMap {
    'tl-button-group': TlButtonGroup;
  }
}
