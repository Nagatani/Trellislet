import { field, fieldAria } from './lib/field';
import { h, icon, iconButton, patch } from './lib/render';
import { accepts, formatBytes } from './lib/values';
import { TlFormElement } from './tl-base';

// #region styles: Field, FileUpload, Button
// この区間は `npm run generate` が src/components/*.module.css から作る。直接編集しない。
const styles = /* css */ `
.tl-field {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  color: var(--tl-text);
  font-family: var(--tl-font);
  font-size: var(--tl-text-sm);
  line-height: var(--tl-leading-normal);
}

.tl-field__label {
  align-self: flex-start;
  font-weight: var(--tl-weight-medium);
}

.tl-field__required {
  margin-inline-start: 0.25em;
  color: var(--tl-danger-text);
}

.tl-field__notes {
  display: flex;
  justify-content: space-between;
  gap: var(--tl-space-3);
}

.tl-field__description,
.tl-field__error {
  margin: 0;
}

.tl-field__description,
.tl-field__aside {
  color: var(--tl-text-muted);
}

.tl-field__aside {
  margin-inline-start: auto;
  font-variant-numeric: tabular-nums;
}

.tl-field__error {
  color: var(--tl-danger-text);
  font-weight: var(--tl-weight-medium);
}

.tl-file-upload {
  display: grid;
  gap: var(--tl-space-2);
  font-size: var(--tl-text-md);
}

.tl-file-upload[data-size='sm'] {
  font-size: var(--tl-text-sm);
}

.tl-file-upload[data-size='lg'] {
  font-size: var(--tl-text-lg);
}

.tl-file-upload__zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--tl-space-2);
  box-sizing: border-box;
  padding: 1.5em;
  border: max(1.5px, var(--tl-border-width)) dashed var(--tl-border-strong);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  color: var(--tl-text);
  text-align: center;
  cursor: pointer;
}

.tl-file-upload__zone:hover,
.tl-file-upload__zone[data-dragging] {
  border-color: var(--tl-accent);
  background: var(--tl-accent-soft);
  color: var(--tl-accent-text);
}

.tl-file-upload__zone[data-invalid] {
  border-color: var(--tl-danger);
}

.tl-file-upload__zone[data-disabled] {
  opacity: var(--tl-disabled-opacity);
  cursor: not-allowed;
}

.tl-file-upload__zone:has(.tl-file-upload__input:focus-visible) {
  outline: var(--tl-focus-width) solid var(--tl-focus);
  outline-offset: 2px;
}

/* 見た目からは隠し、フォーカスと読み上げには残す */
.tl-file-upload__input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.tl-file-upload__mark {
  font-size: 1.75em;
}

.tl-file-upload__files {
  margin: 0;
  padding: 0;
  border: var(--tl-border-width) solid var(--tl-border);
  border-radius: var(--tl-radius-md);
  background: var(--tl-surface);
  list-style: none;
}

.tl-file-upload__file {
  display: flex;
  align-items: center;
  gap: var(--tl-space-2);
  padding: 0.25em 0.25em 0.25em 0.75em;
}

.tl-file-upload__file + .tl-file-upload__file {
  border-top: var(--tl-border-width) solid var(--tl-border);
}

.tl-file-upload__name {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.tl-file-upload__bytes {
  flex: none;
  color: var(--tl-text-muted);
  font-size: 0.875em;
  font-variant-numeric: tabular-nums;
}

/* 強制カラーでは背景の色が消えるので、状態を OS の色で示す */
@media (forced-colors: active) {
  .tl-file-upload__zone[data-dragging] {
    outline: 2px solid Highlight;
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
 * `<tl-file-upload label="添付書類" name="files" accept=".pdf,image/*" multiple max-size="5000000"></tl-file-upload>`
 *
 * - 選んだ `File` の配列は `files` で読み書きする。フォームの送信にもそのまま載る
 * - イベント：`tl-change`（`detail.files`）、`tl-remove`（`detail.file`）、
 *   `tl-reject`（`detail.rejected` は `{ file, reason: 'type' | 'size' }` の配列）
 */
export class TlFileUpload extends TlFormElement {
  static override props = {
    label: '', description: '', error: '', prompt: 'ファイルを選ぶか、ここへ置く', accept: '', multiple: false, maxSize: 0,
    name: '', size: 'md', disabled: false, required: false,
  };
  static override data = { files: [] };
  static override styles = `${styles}
:host { display: block; }`;

  declare files: File[];
  declare label: string;
  declare description: string;
  declare error: string;
  declare prompt: string;
  declare accept: string;
  declare multiple: boolean;
  /** 1 つあたりの上限（バイト）。0 なら制限しない。 */
  declare maxSize: number;
  declare name: string;
  declare size: 'sm' | 'md' | 'lg';
  declare required: boolean;
  private dragging = false;

  protected template() {
    return '<div class="tl-field" part="base"></div>';
  }

  protected override reset() {
    this.files = [];
  }

  private add(incoming: File[]) {
    const reasonFor = (file: File) =>
      !accepts(file, this.accept) ? 'type' : this.maxSize > 0 && file.size > this.maxSize ? 'size' : undefined;
    const rejected = incoming.flatMap((file) => {
      const reason = reasonFor(file);
      return reason ? [{ file, reason }] : [];
    });
    const ok = incoming.filter((file) => !reasonFor(file));
    if (ok.length > 0) {
      this.files = this.multiple ? [...this.files, ...ok] : ok.slice(0, 1);
      this.emit('tl-change', { files: this.files });
    }
    if (rejected.length > 0) this.emit('tl-reject', { rejected });
  }

  private drag(dragging: boolean) {
    if (dragging === this.dragging) return;
    this.dragging = dragging;
    this.redraw();
  }

  protected update() {
    const { files, error, required, name } = this;
    const disabled = this.isDisabled;
    patch(this.$('.tl-field'), field(this,
      h('div', { class: 'tl-file-upload', 'data-size': this.size },
        h('label', {
          class: 'tl-file-upload__zone', part: 'control',
          'data-dragging': this.dragging, 'data-disabled': disabled, 'data-invalid': error !== '',
          ondragover: (event: Event) => {
            event.preventDefault();
            this.drag(!disabled);
          },
          ondragleave: () => this.drag(false),
          ondrop: (event: DragEvent) => {
            event.preventDefault();
            this.drag(false);
            if (!disabled) this.add([...(event.dataTransfer?.files ?? [])]);
          },
        },
        h('input', {
          ...fieldAria(this, this),
          id: 'input', type: 'file', class: 'tl-file-upload__input', accept: this.accept || undefined,
          multiple: this.multiple, disabled, 'aria-required': required || undefined,
          onchange: (event: Event) => {
            const input = event.target as HTMLInputElement;
            this.add([...(input.files ?? [])]);
            input.value = ''; // 同じファイルをもう一度選べるようにする
          },
        }),
        icon('upload', { class: 'tl-file-upload__mark' }),
        h('span', null, this.prompt)),
        files.length > 0 && h('ul', { class: 'tl-file-upload__files', 'aria-label': this.t('選んだファイル') }, files.map((file, index) =>
          h('li', { key: `${file.name}-${index}`, class: 'tl-file-upload__file' },
            icon('file'),
            h('span', { class: 'tl-file-upload__name' }, file.name),
            h('span', { class: 'tl-file-upload__bytes' }, formatBytes(file.size)),
            iconButton(this.t('{name} を取り消す', { name: file.name }), 'close', {
              disabled,
              onclick: () => {
                this.files = this.files.filter((other) => other !== file);
                this.emit('tl-remove', { file });
                this.emit('tl-change', { files: this.files });
                this.$('#input').focus();
              },
            }))))),
    ));
    const data = new FormData();
    if (name) for (const file of files) data.append(name, file);
    this.syncValue(data, required && files.length === 0, this.$('#input'));
  }
}

TlFileUpload.define('tl-file-upload');

declare global {
  interface HTMLElementTagNameMap {
    'tl-file-upload': TlFileUpload;
  }
}
