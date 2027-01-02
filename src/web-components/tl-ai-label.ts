import { h, icon, patch } from './lib/render';
import { TlElement } from './tl-base';
import './tl-button';
import './tl-popover';

// #region styles: AiLabel
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-ai-label {
  display: inline-flex;
}
`;
// #endregion

/**
 * `<tl-ai-label>先月の議事録をもとに作りました。数値は原本で確かめてください。</tl-ai-label>`
 *
 * AI が作った内容に付ける印。押すと、根拠と注意を読める。
 *
 * - `edited`：人が書き直したとき。印が「AI の案に戻す」に変わる
 * - イベント：`tl-revert`（戻すとき。`edited` を外すのは、受け取った側で行う）
 */
export class TlAiLabel extends TlElement {
  static override props = { label: 'AI が作成', heading: 'AI が作った内容です', edited: false, revertLabel: 'AI の案に戻す', size: 'sm' };
  static override styles = `${styles}
:host { display: inline-flex; }`;

  /** 印の文字。 */
  declare label: string;
  /** 説明の見出し。 */
  declare heading: string;
  /** 人が書き直したとき。 */
  declare edited: boolean;
  declare revertLabel: string;
  declare size: 'sm' | 'md' | 'lg';
  private reverted = false;

  protected template() {
    return '<span class="tl-ai-label" part="base"></span>';
  }

  protected update() {
    const { edited, size } = this;
    patch(this.$('.tl-ai-label'), [
      edited
        ? h('tl-button', {
            key: 'revert', size, variant: 'ghost',
            onclick: () => {
              this.reverted = true;
              this.emit('tl-revert');
            },
          }, icon('reset', { slot: 'leading' }), this.revertLabel)
        : h('tl-popover', { key: 'popover', size, label: this.label, heading: this.heading }, h('slot')),
    ]);
    // 「戻す」ボタンは消えるので、代わりに出る印へフォーカスを移す
    if (!edited && this.reverted) this.$('tl-popover').focus();
    this.reverted = false;
  }
}

TlAiLabel.define('tl-ai-label');

declare global {
  interface HTMLElementTagNameMap {
    'tl-ai-label': TlAiLabel;
  }
}
