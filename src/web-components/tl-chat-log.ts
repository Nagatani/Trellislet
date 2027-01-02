import { followBottom, type Follow } from './lib/chat';
import { button, h, icon, patch } from './lib/render';
import { TlElement } from './tl-base';

// #region styles: ChatLog, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-chat-log {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
}

.tl-chat-log__scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.tl-chat-log__scroll:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: calc(-1 * var(--tl-focus-width));
}

.tl-chat-log__list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--tl-space-5);
  padding: var(--tl-space-4);
}

.tl-chat-log__jump {
  position: absolute;
  inset-inline: 0;
  bottom: var(--tl-space-3);
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.tl-chat-log__jump > * {
  box-shadow: var(--tl-shadow-md);
  pointer-events: auto;
}

/* 見た目からは隠し、読み上げには残す */
.tl-chat-log__announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.tl-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: var(--tl-target);
  min-height: var(--tl-control-md);
  margin: 0;
  padding: 0 0.875rem;
  border: var(--tl-border-width) solid transparent;
  border-radius: var(--tl-radius-md);
  background: transparent;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-md);
  font-weight: var(--tl-weight-medium);
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--tl-duration-fast),
    border-color var(--tl-duration-fast),
    box-shadow var(--tl-duration-fast),
    transform var(--tl-duration-fast);
}

.tl-button:focus-visible {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

.tl-button[data-size='sm'] {
  min-height: var(--tl-control-sm);
  padding: 0 0.625rem;
  font-size: var(--tl-text-sm);
}

.tl-button[data-size='lg'] {
  min-height: var(--tl-control-lg);
  padding: 0 1.25rem;
  font-size: var(--tl-text-lg);
}

.tl-button[data-full-width] {
  width: 100%;
}

.tl-button[data-icon-only] {
  flex: none;
  width: var(--tl-control-md);
  padding: 0;
  font-size: calc(1.125rem * var(--tl-text-scale));
}

.tl-button[data-icon-only][data-size='sm'] {
  width: var(--tl-control-sm);
  font-size: var(--tl-text-lg);
}

.tl-button[data-icon-only][data-size='lg'] {
  width: var(--tl-control-lg);
  font-size: calc(1.375rem * var(--tl-text-scale));
}

.tl-button[data-variant='primary'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-accent);
  color: var(--tl-on-accent);
  box-shadow: var(--tl-shadow-control);
}

.tl-button[data-variant='secondary'] {
  background: var(--tl-surface-sunken);
}

.tl-button[data-variant='outline'] {
  border-color: var(--tl-border-strong);
  background: var(--tl-surface);
  box-shadow: var(--tl-shadow-control);
}

.tl-button[data-variant='danger'] {
  border-color: var(--tl-border-filled);
  background: var(--tl-danger);
  color: var(--tl-on-danger);
  box-shadow: var(--tl-shadow-control);
}

@media (hover: hover) {
  .tl-button[data-variant='primary']:hover {
    background: var(--tl-accent-hover);
  }

  .tl-button[data-variant='danger']:hover {
    background: var(--tl-danger-hover);
  }

  .tl-button[data-variant='secondary']:hover,
  .tl-button[data-variant='outline']:hover,
  .tl-button[data-variant='ghost']:hover {
    background: var(--tl-accent-soft);
  }
}

.tl-button:active:not(:disabled):not([data-loading]) {
  transform: translate(var(--tl-press), var(--tl-press));
}

.tl-button[data-variant='primary']:active,
.tl-button[data-variant='outline']:active,
.tl-button[data-variant='danger']:active {
  box-shadow: var(--tl-shadow-control-active);
}

/* 切り替えボタンのオン。色だけに頼らないよう、枠も太くする */
.tl-button[data-variant='secondary'][aria-pressed='true'],
.tl-button[data-variant='outline'][aria-pressed='true'],
.tl-button[data-variant='ghost'][aria-pressed='true'] {
  border-color: var(--tl-accent);
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
  box-shadow: inset 0 0 0 1px var(--tl-accent);
}

/* 背景色と影が消える表示でも、オンだと分かるようにする */
@media (forced-colors: active) {
  .tl-button[aria-pressed='true'] {
    outline: 2px solid Highlight;
    outline-offset: -1px;
  }
}

.tl-button:disabled {
  opacity: var(--tl-disabled-opacity);
  box-shadow: none;
  cursor: not-allowed;
}

.tl-button[data-loading] {
  cursor: progress;
}

.tl-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--tl-space-2);
}

.tl-button[data-loading] .tl-button__content {
  opacity: 0;
}

.tl-button__icon {
  display: inline-flex;
  flex: none;
  font-size: 1.15em;
}

.tl-button__spinner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25em;
}
`;
// #endregion

/**
 * ```html
 * <tl-chat-log label="問い合わせ" announcement="回答が届きました">
 *   <tl-chat-message from="user" name="あなた">送料はいくらですか？</tl-chat-message>
 *   <tl-chat-message from="assistant" name="案内">500 円です。</tl-chat-message>
 * </tl-chat-log>
 * ```
 *
 * - 下端を見ている間だけ新しい内容に付いていき、上を読んでいるときは動かさない
 * - `announcement`：読み上げだけで伝える今の状況。届いている途中の文字は読み上げないので、始まりと終わりをここで伝える
 * - `scrollToLatest()`：いちばん新しい所へ動かす。自分が送ったときに呼ぶ
 */
export class TlChatLog extends TlElement {
  static override props = { label: '会話', announcement: '', maxHeight: '', latestLabel: '最新の位置へ', unreadLabel: '新しい内容があります' };
  static override styles = `${styles}
:host { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; min-height: 0; }`;

  /** 会話の名前。読み上げに使う。 */
  declare label: string;
  /** 読み上げだけで伝える、今の状況。 */
  declare announcement: string;
  /** 高さの上限。例：`30rem` */
  declare maxHeight: string;
  declare latestLabel: string;
  declare unreadLabel: string;
  private follow?: Follow | undefined;
  private state = { atBottom: true, unread: false };

  protected template() {
    return `
      <div class="tl-chat-log" part="base">
        <div class="tl-chat-log__scroll" part="scroll" role="region" tabindex="0"><div class="tl-chat-log__list" part="list"><slot></slot></div></div>
        <div id="jump"></div>
        <p class="tl-chat-log__announcement" role="status"></p>
      </div>`;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.follow ??= followBottom(this.$('.tl-chat-log__scroll'), this.$('.tl-chat-log__list'), (state) => {
      this.state = state;
      this.redraw();
    });
  }

  disconnectedCallback() {
    this.follow?.stop();
    this.follow = undefined;
  }

  scrollToLatest() {
    this.follow?.toLatest();
  }

  protected update() {
    const { atBottom, unread } = this.state;
    this.$('.tl-chat-log').style.maxHeight = this.maxHeight;
    this.$('.tl-chat-log__scroll').setAttribute('aria-label', this.label);
    this.$('.tl-chat-log__announcement').textContent = this.announcement;
    patch(this.$('#jump'), [
      !atBottom && h('div', { class: 'tl-chat-log__jump' }, button({
        'data-size': 'sm',
        onclick: () => {
          // 押したボタンは消えるので、フォーカスを会話に移す
          this.$('.tl-chat-log__scroll').focus({ preventScroll: true });
          this.scrollToLatest();
        },
      }, icon('arrow-down'), unread ? this.unreadLabel : this.latestLabel)),
    ]);
  }
}

TlChatLog.define('tl-chat-log');

declare global {
  interface HTMLElementTagNameMap {
    'tl-chat-log': TlChatLog;
  }
}
