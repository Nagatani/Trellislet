import { TlElement, icons, setAttribute } from './tl-base';

// #region styles: ChatMessage
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-chat-message {
  display: flex;
  gap: var(--tl-space-3);
  box-sizing: border-box;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-lg);
  line-height: var(--tl-leading-relaxed);
}

.tl-chat-message[data-size='sm'] {
  font-size: var(--tl-text-md);
}

.tl-chat-message[data-size='lg'] {
  font-size: var(--tl-text-xl);
}

.tl-chat-message[data-from='user'] {
  flex-direction: row-reverse;
}

.tl-chat-message__avatar {
  flex: none;
}

.tl-chat-message__main {
  display: grid;
  flex: 1 1 auto;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--tl-space-2);
  align-content: start;
  min-width: 0;
}

.tl-chat-message[data-from='user'] .tl-chat-message__main {
  flex: 0 1 auto;
  justify-items: end;
  max-width: min(85%, 36rem);
}

.tl-chat-message__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tl-space-2);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-snug);
}

/* 名前を隠し、ほかに何も添えないときは、行を作らない */
.tl-chat-message__head:not(:has(> :not([data-hidden]))) {
  display: contents;
}

.tl-chat-message__name {
  font-weight: var(--tl-weight-bold);
}

/* 見た目からは隠し、読み上げには残す */
.tl-chat-message__name[data-hidden] {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.tl-chat-message__time {
  color: var(--tl-text-muted);
  font-variant-numeric: tabular-nums;
}

.tl-chat-message__body {
  min-width: 0;
  overflow-wrap: anywhere;
}

.tl-chat-message[data-from='user'] .tl-chat-message__body {
  padding: var(--tl-space-2) var(--tl-space-4);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-lg);
  background: var(--tl-accent-soft);
  white-space: pre-wrap;
}

.tl-chat-message__dots {
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
  height: 1.5em;
  vertical-align: bottom;
}

.tl-chat-message__dots i {
  width: 0.375em;
  height: 0.375em;
  border-radius: var(--tl-radius-full);
  background: var(--tl-text-muted);
  animation: tl-chat-pulse 1.2s infinite ease-in-out;
}

.tl-chat-message__dots i:nth-child(2) {
  animation-delay: 0.16s;
}

.tl-chat-message__dots i:nth-child(3) {
  animation-delay: 0.32s;
}

.tl-chat-message__status {
  display: flex;
  align-items: center;
  gap: var(--tl-space-2);
  margin: 0;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-sm);
}

.tl-chat-message[data-status='failed'] .tl-chat-message__status {
  color: var(--tl-danger-text);
}

.tl-chat-message__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tl-space-1);
}

@keyframes tl-chat-pulse {
  0%,
  70%,
  100% {
    opacity: 0.25;
  }

  35% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tl-chat-message__dots i {
    animation: none;
  }
}

@media (forced-colors: active) {
  .tl-chat-message__dots i {
    background: CanvasText;
  }
}
`;
// #endregion

const STATUS: Record<string, string> = { stopped: '途中で止めました', failed: '回答を作れませんでした' };

/**
 * ```html
 * <tl-chat-message from="assistant" name="案内" time="10:24">
 *   <tl-ai-label slot="label">よくある質問をもとに作りました。</tl-ai-label>
 *   <tl-prose><p>送料は 500 円です。</p></tl-prose>
 *   <tl-button slot="actions" size="sm" variant="ghost">コピー</tl-button>
 * </tl-chat-message>
 * ```
 *
 * - スロット：既定（文章）、`avatar`、`label`（名前の横の印）、`actions`（操作。届いている途中は出ない）
 * - `from="user"` の文は、改行をそのまま表示する。ただし、開始タグの直後で改行したときは、ふつうの HTML と同じ扱いになる
 * - `status`：`done` / `streaming`（届いている途中）/ `stopped`（途中で止めた）/ `failed`（作れなかった）
 */
export class TlChatMessage extends TlElement {
  static override props = { from: 'assistant', name: '', hideName: false, time: '', status: 'done', statusText: '', size: 'md' };
  static override styles = `${styles}
:host { display: block; min-width: 0; }
.tl-chat-message__body[data-wrapped] { white-space: normal !important; }`;

  /** だれの発言か。`user` は画面を使っている人で、右に寄せて囲む。 */
  declare from: 'user' | 'assistant';
  /** 発言した人や機能の名前。 */
  declare name: string;
  /** 名前を見た目から隠し、読み上げだけに残す。 */
  declare hideName: boolean;
  declare time: string;
  declare status: 'done' | 'streaming' | 'stopped' | 'failed';
  /** 状態の文。省くと、止めた・作れなかったときだけ既定の文が出る。 */
  declare statusText: string;
  declare size: 'sm' | 'md' | 'lg';

  protected template() {
    return `
      <article class="tl-chat-message" part="base">
        <div class="tl-chat-message__avatar"><slot name="avatar"></slot></div>
        <div class="tl-chat-message__main">
          <header class="tl-chat-message__head" part="head">
            <span class="tl-chat-message__name"></span><slot name="label" data-hidden></slot><span class="tl-chat-message__time"></span>
          </header>
          <div class="tl-chat-message__body" part="body"><slot></slot><span class="tl-chat-message__dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
          <p class="tl-chat-message__status">${icons.info}${icons.danger}<span id="status"></span></p>
          <div class="tl-chat-message__actions" part="actions"><slot name="actions"></slot></div>
        </div>
      </article>`;
  }

  protected override setup() {
    new MutationObserver(() => this.redraw()).observe(this, { childList: true });
  }

  protected update() {
    const { status, name, time } = this;
    const text = this.statusText || this.t(STATUS[status] ?? '');
    const streaming = status === 'streaming';
    const base = this.$('article');
    Object.assign(base.dataset, { from: this.from, status, size: this.size });
    base.setAttribute('aria-label', this.t('{name}の発言', { name }));
    setAttribute(base, 'aria-busy', streaming && 'true');
    // 開始タグの後ろで改行した HTML は、字下げも入っている。見やすさのための改行なので、表示には出さない
    const first = [...this.childNodes].find((node) => node.nodeType === 3 || (node as Element).slot === '');
    this.$('.tl-chat-message__body').toggleAttribute('data-wrapped', first?.nodeType === 3 && /^[ \t]*\n/.test(first.textContent ?? ''));
    this.$('.tl-chat-message__avatar').hidden = !this.has('avatar');
    this.$('.tl-chat-message__name').textContent = name;
    this.$('.tl-chat-message__name').toggleAttribute('data-hidden', this.hideName);
    this.$('slot[name=label]').toggleAttribute('data-hidden', !this.has('label'));
    this.$('.tl-chat-message__time').textContent = time;
    this.$('.tl-chat-message__time').hidden = !time;
    // 空の見出しの行を作らないため、時刻がないことも CSS に伝える
    this.$('.tl-chat-message__time').toggleAttribute('data-hidden', !time);
    this.$('.tl-chat-message__dots').hidden = !streaming;
    this.$('.tl-chat-message__status').hidden = !text;
    this.$('#status').textContent = text;
    this.$('[data-icon=info]').toggleAttribute('hidden', status === 'failed');
    this.$('[data-icon=danger]').toggleAttribute('hidden', status !== 'failed');
    this.$('.tl-chat-message__actions').hidden = streaming || !this.has('actions');
  }
}

TlChatMessage.define('tl-chat-message');

declare global {
  interface HTMLElementTagNameMap {
    'tl-chat-message': TlChatMessage;
  }
}
