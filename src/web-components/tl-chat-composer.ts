import { isTouch, submitsOn, type SubmitKey } from './lib/chat';
import { button, h, icon, iconButton, patch } from './lib/render';
import { accepts, formatBytes } from './lib/values';
import { TlElement } from './tl-base';

// #region styles: ChatComposer, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-chat-composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--tl-space-2);
  box-sizing: border-box;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-lg);
}

.tl-chat-composer[data-size='sm'] {
  font-size: var(--tl-text-md);
}

.tl-chat-composer[data-size='lg'] {
  font-size: var(--tl-text-xl);
}

.tl-chat-composer__box {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  border: var(--tl-border-width) solid var(--tl-border-strong);
  border-radius: var(--tl-radius-lg);
  background: var(--tl-surface);
}

/* 文字の欄にフォーカスがあるときは、囲み全体で示す */
.tl-chat-composer__box:has(> .tl-chat-composer__input:focus) {
  border-color: var(--tl-focus);
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: -1px;
}

.tl-chat-composer__box[data-disabled] {
  opacity: var(--tl-disabled-opacity);
}

.tl-chat-composer__input {
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: var(--tl-space-3) var(--tl-space-4) var(--tl-space-1);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: var(--tl-leading-relaxed);
  outline: none;
  resize: none;
}

.tl-chat-composer__input::placeholder {
  color: var(--tl-text-muted);
  opacity: 1;
}

.tl-chat-composer__bar {
  display: flex;
  align-items: center;
  gap: var(--tl-space-1);
  padding: 0 var(--tl-space-2) var(--tl-space-2);
}

.tl-chat-composer__send {
  display: inline-flex;
  margin-inline-start: auto;
}

.tl-chat-composer__stop {
  display: block;
  width: 0.625em;
  height: 0.625em;
  border-radius: 1px;
  background: currentcolor;
}

.tl-chat-composer__files {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tl-space-2);
  margin: 0;
  padding: var(--tl-space-3) var(--tl-space-3) 0;
  list-style: none;
}

.tl-chat-composer__file {
  display: inline-flex;
  align-items: center;
  gap: var(--tl-space-2);
  box-sizing: border-box;
  max-width: 100%;
  padding-inline-start: var(--tl-space-3);
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface-sunken);
  font-size: var(--tl-text-sm);
}

.tl-chat-composer__file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tl-chat-composer__bytes {
  color: var(--tl-text-muted);
  white-space: nowrap;
}

.tl-chat-composer__note {
  margin: 0;
  color: var(--tl-text-muted);
  font-size: var(--tl-text-xs);
  line-height: var(--tl-leading-snug);
  text-align: center;
}

@media (forced-colors: active) {
  .tl-chat-composer__stop {
    background: ButtonText;
    forced-color-adjust: none;
  }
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
 * <tl-chat-composer placeholder="質問を入力" note="AI の回答は誤ることがあります"></tl-chat-composer>
 * <script>
 *   document.querySelector('tl-chat-composer').addEventListener('tl-send', (event) => ask(event.detail.text));
 * </script>
 * ```
 *
 * - 日本語の変換を確定する Enter では送信しない
 * - `busy`：回答を作っている間。送信の代わりに「止める」ボタンが出る
 * - `accept`：受け付けるファイル。付けると、添付のボタンが出る。何でも受け付けるなら `*`
 * - スロット：`tools`（添付ボタンの横に置く操作）
 * - イベント：`tl-send`（`detail.text`、`detail.files`。`preventDefault()` すると、欄を空にしない）、`tl-stop`、`tl-input`（`detail.value`）、`tl-reject`（`detail.files`）
 */
export class TlChatComposer extends TlElement {
  static override props = {
    busy: false, accept: '', submitKey: 'enter', label: 'メッセージ', placeholder: '', note: '', maxRows: 8, size: 'md', disabled: false,
    sendLabel: '送信する', stopLabel: '止める', attachLabel: 'ファイルを添付する',
  };
  static override data = { files: [] };
  static override delegatesFocus = true;
  static override styles = `${styles}
:host { display: block; min-width: 0; }`;

  declare busy: boolean;
  declare accept: string;
  declare files: File[];
  /** `enter` は Enter で送信、Shift + Enter で改行。`mod-enter` は Ctrl（⌘）+ Enter で送信。 */
  declare submitKey: SubmitKey;
  /** 欄の名前。読み上げに使う。 */
  declare label: string;
  declare placeholder: string;
  /** 欄の下の注意書き。 */
  declare note: string;
  declare maxRows: number;
  declare size: 'sm' | 'md' | 'lg';
  declare disabled: boolean;
  declare sendLabel: string;
  declare stopLabel: string;
  declare attachLabel: string;
  private text = '';

  get value(): string {
    return this.text;
  }

  set value(next: string | null | undefined) {
    this.text = next ?? '';
    this.redraw();
  }

  protected template() {
    return '<div class="tl-chat-composer" part="base"></div>';
  }

  private get sendable(): boolean {
    return !this.disabled && !this.busy && (this.text.trim() !== '' || this.files.length > 0);
  }

  private send() {
    if (!this.sendable) return;
    const proceed = this.emit('tl-send', { text: this.text.trim(), files: this.files });
    if (proceed) {
      this.text = '';
      this.files = [];
      this.redraw();
    }
    this.$('textarea').focus();
  }

  private add(incoming: File[]) {
    const fits = (file: File) => this.accept === '*' || accepts(file, this.accept);
    const ok = incoming.filter(fits);
    if (ok.length > 0) this.files = [...this.files, ...ok];
    if (ok.length < incoming.length) this.emit('tl-reject', { files: incoming.filter((file) => !fits(file)) });
  }

  private receive(event: Event, data: DataTransfer | null) {
    if (!this.accept || this.disabled || !data || data.files.length === 0) return;
    event.preventDefault();
    this.add([...data.files]);
  }

  protected update() {
    const { files, accept, busy, disabled, note } = this;
    const base = this.$('.tl-chat-composer');
    base.dataset.size = this.size;
    patch(base, [
      h('div', {
        class: 'tl-chat-composer__box', part: 'control', 'data-disabled': disabled,
        ondragover: (event: Event) => accept && event.preventDefault(),
        ondrop: (event: DragEvent) => this.receive(event, event.dataTransfer),
      },
        files.length > 0 && h('ul', { class: 'tl-chat-composer__files', role: 'list', 'aria-label': this.t('添付するファイル') }, files.map((file, index) =>
          h('li', { key: `${file.name}-${index}`, class: 'tl-chat-composer__file' },
            icon('file'),
            h('span', { class: 'tl-chat-composer__file-name' }, file.name),
            h('span', { class: 'tl-chat-composer__bytes' }, formatBytes(file.size)),
            iconButton(this.t('{name} を取り消す', { name: file.name }), 'close', {
              onclick: () => {
                this.files = this.files.filter((other) => other !== file);
                this.$('textarea').focus();
              },
            })))),
        h('textarea', {
          class: 'tl-chat-composer__input', part: 'input', rows: 1, 'aria-label': this.label, 'aria-describedby': note ? 'note' : undefined,
          placeholder: this.placeholder || undefined, disabled, enterkeyhint: this.submitKey === 'enter' ? 'send' : 'enter',
          style: `max-height: ${this.maxRows * 1.6 + 1}em`,
          oninput: (event: Event) => {
            event.stopPropagation();
            this.text = (event.target as HTMLTextAreaElement).value;
            this.redraw();
            this.emit('tl-input', { value: this.text });
          },
          onkeydown: (event: KeyboardEvent) => {
            if (!submitsOn(event, this.submitKey, isTouch())) return;
            event.preventDefault();
            this.send();
          },
          onpaste: (event: ClipboardEvent) => this.receive(event, event.clipboardData),
        }),
        h('div', { class: 'tl-chat-composer__bar' },
          accept && h('input', {
            id: 'picker', type: 'file', hidden: true, multiple: true, accept: accept === '*' ? undefined : accept,
            onchange: (event: Event) => {
              const picker = event.target as HTMLInputElement;
              this.add([...(picker.files ?? [])]);
              picker.value = ''; // 同じファイルをもう一度選べるようにする
              this.$('textarea').focus();
            },
          }),
          accept && iconButton(this.attachLabel, 'plus', { disabled, onclick: () => this.$('#picker').click() }),
          h('slot', { name: 'tools' }),
          h('span', { class: 'tl-chat-composer__send' },
            busy
              // 送信の二度押しで、始まったばかりの回答を止めないようにする
              ? button({ key: 'stop', 'data-variant': 'secondary', 'data-size': 'sm', 'data-icon-only': true, 'aria-label': this.stopLabel, onclick: (event: MouseEvent) => event.detail < 2 && this.emit('tl-stop') },
                  h('span', { class: 'tl-chat-composer__stop' }))
              : iconButton(this.sendLabel, 'arrow-up', { key: 'send', 'data-variant': 'primary', disabled: !this.sendable, onclick: () => this.send() })))),
      note && h('p', { id: 'note', class: 'tl-chat-composer__note', part: 'note' }, note),
    ]);
    const input = this.$<HTMLTextAreaElement>('textarea');
    if (input.value !== this.text) input.value = this.text;
    input.style.height = 'auto';
    if (input.scrollHeight > 0) input.style.height = `${input.scrollHeight}px`;
  }
}

TlChatComposer.define('tl-chat-composer');

declare global {
  interface HTMLElementTagNameMap {
    'tl-chat-composer': TlChatComposer;
  }
}
