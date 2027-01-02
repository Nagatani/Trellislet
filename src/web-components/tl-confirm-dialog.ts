import './tl-button';
import './tl-input';
import './tl-modal';
import { h, patch } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: ConfirmDialog
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-confirm-dialog {
  display: grid;
  gap: var(--tl-space-4);
}

.tl-confirm-dialog__error {
  margin: 0;
  color: var(--tl-danger-text);
  font-size: var(--tl-text-sm);
  font-weight: var(--tl-weight-medium);
}
`;
// #endregion

/**
 * ```html
 * <tl-confirm-dialog id="remove" heading="削除しますか？" variant="danger" confirm-label="削除する"></tl-confirm-dialog>
 * <script>
 *   const dialog = document.querySelector('#remove');
 *   dialog.addEventListener('tl-confirm', (event) => event.detail.waitUntil(removeFile()));
 *   dialog.show();
 * </script>
 * ```
 *
 * - `tl-confirm`：実行を選んだとき。`detail.waitUntil(promise)` に渡すと、終わるまで待機表示にする。
 *   失敗したときは閉じずに `error-label` を出す。`preventDefault()` すると、閉じるのを自分で決められる
 * - `tl-open`、`tl-close`（`detail.reason`。`preventDefault()` で取り消せる）
 * - `confirm-text` を付けると、その言葉を打つまで実行できない
 */
export class TlConfirmDialog extends TlElement {
  static override props = {
    open: false, heading: '', description: '', confirmLabel: '実行する', cancelLabel: 'キャンセル', variant: 'default',
    confirmText: '', errorLabel: '処理できませんでした。もう一度お試しください。',
  };
  static override styles = `${styles}
:host { display: contents; }`;

  declare open: boolean;
  declare heading: string;
  declare description: string;
  declare confirmLabel: string;
  declare cancelLabel: string;
  /** `danger` は取り消せない操作。最初のフォーカスが「キャンセル」に向く。 */
  declare variant: 'default' | 'danger';
  declare confirmText: string;
  declare errorLabel: string;
  private shown = false;
  private typed = '';
  private pending = false;
  private failed = false;

  protected template() {
    return '<div id="mount"></div>';
  }

  protected override setup() {
    this.watchChildren();
  }

  show() {
    this.open = true;
  }

  close() {
    this.open = false;
  }

  private requestClose(reason: string) {
    if (!this.pending && this.emit('tl-close', { reason })) this.open = false;
  }

  private async confirm() {
    if (this.pending || (this.confirmText && this.typed.trim() !== this.confirmText)) return;
    const waiting: Array<Promise<unknown>> = [];
    this.failed = false;
    const proceed = this.emit('tl-confirm', { waitUntil: (promise: Promise<unknown>) => waiting.push(promise) });
    if (waiting.length > 0) {
      this.pending = true;
      this.redraw();
      try {
        await Promise.all(waiting);
      } catch {
        this.failed = true;
      }
      this.pending = false;
    }
    if (proceed && !this.failed) this.open = false;
    this.redraw();
  }

  protected update() {
    const { open, pending, failed, confirmText } = this;
    const opening = open && !this.shown;
    this.shown = open;
    if (opening) {
      this.typed = '';
      this.failed = false;
    }
    const danger = this.variant === 'danger';
    const body = this.has() || confirmText !== '' || failed;
    patch(this.$('#mount'), [
      h('tl-modal', {
        open, heading: this.heading, description: this.description, variant: 'alert', size: 'sm',
        'ontl-close': (event: CustomEvent) => {
          // 閉じてよいかは、この要素の tl-close で決める
          event.stopPropagation();
          event.preventDefault();
          this.requestClose(event.detail.reason);
        },
      },
      body && h('div', { class: 'tl-confirm-dialog' },
        h('slot'),
        confirmText && h('tl-input', {
          id: 'typed', autocomplete: 'off', label: this.t('続けるには「{text}」と入力してください', { text: confirmText }),
          '.value': this.typed, disabled: pending,
          'ontl-input': (event: CustomEvent) => {
            event.stopPropagation();
            this.typed = event.detail.value;
            this.redraw();
          },
          'ontl-change': (event: Event) => event.stopPropagation(),
        }),
        failed && h('p', { role: 'alert', class: 'tl-confirm-dialog__error' }, this.errorLabel)),
      h('tl-button', { key: 'cancel', id: 'cancel', slot: 'footer', variant: 'outline', disabled: pending, onclick: () => this.requestClose('button') }, this.cancelLabel),
      h('tl-button', {
        key: 'confirm', id: 'confirm', slot: 'footer', variant: danger ? 'danger' : 'primary', loading: pending,
        disabled: confirmText !== '' && this.typed.trim() !== confirmText, onclick: () => void this.confirm(),
      }, this.confirmLabel)),
    ]);
    if (opening) this.$(confirmText ? '#typed' : danger ? '#cancel' : '#confirm').focus();
  }
}

TlConfirmDialog.define('tl-confirm-dialog');

declare global {
  interface HTMLElementTagNameMap {
    'tl-confirm-dialog': TlConfirmDialog;
  }
}
