import { TlElement } from '../tl-base';

/** 画面を覆う要素が共用する、ネイティブの `<dialog>` の下地。 */
export const dialogStyles = `
dialog {
  width: 100vw;
  max-width: none;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
}
dialog::backdrop { background: transparent; }
dialog:not([open]) { position: fixed; inset: 0; pointer-events: none; }
/* 閉じた直後も、消える動きが終わるまで最前面に見せておく。フォーカスと背面の操作はすぐに戻る */
@supports (overlay: auto) {
  dialog { transition: display var(--tl-exit-duration) allow-discrete, overlay var(--tl-exit-duration) allow-discrete; }
}`;

let openCount = 0;
let restoreScroll = () => {};

/** 背面のスクロールを止める。重ねて開いても、最後のひとつが閉じるまで戻さない。 */
function lockScroll() {
  if (openCount++ > 0) return;
  const { body, documentElement } = document;
  const { overflow, paddingRight } = body.style;
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (scrollbar > 0) body.style.paddingRight = `calc(${getComputedStyle(body).paddingRight || '0px'} + ${scrollbar}px)`;
  restoreScroll = () => Object.assign(body.style, { overflow, paddingRight });
}

function unlockScroll() {
  if (--openCount === 0) restoreScroll();
}

/**
 * 画面を覆う要素の開閉。`template()` に `<dialog>` をひとつ含め、`update()` の最後に `syncDialog()` を呼ぶ。
 * 背面の無効化、Esc、フォーカス復帰はブラウザが受け持つ。
 */
export abstract class DialogElement extends TlElement {
  declare open: boolean;
  protected shown = false;

  show() {
    this.open = true;
  }

  close() {
    this.open = false;
  }

  /** 利用者の操作による終了。`tl-close` が取り消されたら開いたままにする。 */
  protected requestClose(reason: 'escape' | 'overlay' | 'button') {
    if (this.emit('tl-close', { reason })) this.open = false;
  }

  protected override setup() {
    const dialog = this.$<HTMLDialogElement>('dialog');
    dialog.addEventListener('cancel', (event) => {
      if (event.target !== dialog) return;
      event.preventDefault();
      this.requestClose('escape');
    });
    // ブラウザが強制的に閉じた場合にも、属性を実際の状態へ合わせる
    dialog.addEventListener('close', () => {
      if (this.shown) this.open = false;
    });
    this.addEventListener('click', (event) => {
      const closer = (event.target as Element).closest('[data-tl-close]');
      if (closer?.closest(this.localName) === this) this.requestClose('button');
    });
  }

  disconnectedCallback() {
    if (!this.shown) return;
    this.shown = false;
    unlockScroll();
  }

  protected syncDialog() {
    if (this.open === this.shown) return;
    this.shown = this.open;
    const dialog = this.$<HTMLDialogElement>('dialog');
    dialog.querySelector<HTMLElement>('[data-state]')!.dataset.state = this.open ? 'open' : 'closing';
    if (this.open) {
      dialog.showModal();
      lockScroll();
      this.emit('tl-open');
    } else {
      if (dialog.open) dialog.close();
      unlockScroll();
    }
  }
}
