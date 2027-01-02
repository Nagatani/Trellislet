// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useLayoutEffect, useRef, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { IconButton } from './IconButton';
import { isTouch, submitsOn, type SubmitKey } from './lib/chat';
import { cx } from './lib/cx';
import { ArrowUpIcon, CloseIcon, FileIcon, PlusIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import { accepts, formatBytes } from './lib/values';
import { useLocale } from './lib/useLocale';
import './ChatComposer.css';

export interface ChatComposerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 送信したとき。空白だけのときは呼ばれない。呼んだあと、欄は空になる。 */
  onSend: (message: { text: string; files: File[] }) => void;
  /** 回答を作っている間。送信の代わりに「止める」ボタンが出る。文字は続けて打てる。 */
  busy?: boolean;
  onStop?: () => void;
  /** 受け付けるファイル。`input` の `accept` と同じ書き方で、渡すと添付のボタンが付く。何でも受け付けるなら `*`。 */
  accept?: string;
  files?: File[];
  onFilesChange?: (files: File[]) => void;
  /** 受け付けなかったファイル。 */
  onReject?: (files: File[]) => void;
  /** `enter` は Enter で送信、Shift + Enter で改行。`mod-enter` は Ctrl（⌘）+ Enter で送信。 */
  submitKey?: SubmitKey;
  /** 欄の名前。読み上げに使う。 */
  label?: string;
  placeholder?: string;
  /** 欄の下の注意書き。「AI の回答は誤ることがあります」など。 */
  note?: ReactNode;
  /** 添付ボタンの横に置く操作。 */
  tools?: ReactNode;
  maxRows?: number;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  sendLabel?: string;
  stopLabel?: string;
  attachLabel?: string;
  className?: string;
}

/** 対話の送信欄。日本語の変換を確定する Enter では送信しない。 */
export function ChatComposer({
  value: valueProp, defaultValue = '', onValueChange, onSend, busy = false, onStop, accept = '', files: filesProp, onFilesChange, onReject,
  submitKey = 'enter', label = 'メッセージ', placeholder, note, tools, maxRows = 8, size = 'md', disabled = false,
  sendLabel = '送信する', stopLabel = '止める', attachLabel = 'ファイルを添付する', className,
}: ChatComposerProps) {
  const { t } = useLocale();
  label = t(label);
  sendLabel = t(sendLabel);
  stopLabel = t(stopLabel);
  attachLabel = t(attachLabel);
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [files, setFiles] = useControllable<File[]>(filesProp, [], onFilesChange);
  const ready = !disabled && !busy && (value.trim() !== '' || files.length > 0);

  useLayoutEffect(() => {
    const el = input.current!;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, size]);

  const send = () => {
    if (!ready) return;
    onSend({ text: value.trim(), files });
    setValue('');
    setFiles([]);
    input.current?.focus();
  };
  const add = (incoming: File[]) => {
    const fits = (file: File) => accept === '*' || accepts(file, accept);
    const ok = incoming.filter(fits);
    if (ok.length > 0) setFiles([...files, ...ok]);
    if (ok.length < incoming.length) onReject?.(incoming.filter((file) => !fits(file)));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const { key, keyCode, shiftKey, altKey, metaKey, ctrlKey } = event;
    if (!submitsOn({ key, keyCode, shiftKey, altKey, metaKey, ctrlKey, isComposing: event.nativeEvent.isComposing }, submitKey, isTouch())) return;
    event.preventDefault();
    send();
  };
  const receive = (event: ClipboardEvent | DragEvent, data: DataTransfer) => {
    if (!accept || disabled || data.files.length === 0) return;
    event.preventDefault();
    add([...data.files]);
  };

  return (
    <div className={cx('tl-chat-composer', className)} data-size={size}>
      <div
        className="tl-chat-composer__box"
        data-disabled={disabled || undefined}
        onDragOver={(event) => accept && event.preventDefault()}
        onDrop={(event) => receive(event, event.dataTransfer)}
      >
        {files.length > 0 && (
          <ul className="tl-chat-composer__files" role="list" aria-label={t('添付するファイル')}>
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="tl-chat-composer__file">
                <FileIcon />
                <span className="tl-chat-composer__file-name">{file.name}</span>
                <span className="tl-chat-composer__bytes">{formatBytes(file.size)}</span>
                <IconButton
                  size="sm"
                  label={t('{name} を取り消す', { name: file.name })}
                  icon={<CloseIcon />}
                  onClick={() => {
                    setFiles(files.filter((other) => other !== file));
                    input.current?.focus();
                  }}
                />
              </li>
            ))}
          </ul>
        )}
        <textarea
          ref={input}
          className="tl-chat-composer__input"
          rows={1}
          aria-label={label}
          aria-describedby={note ? `${id}-note` : undefined}
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          enterKeyHint={submitKey === 'enter' ? 'send' : 'enter'}
          style={{ maxHeight: `${maxRows * 1.6 + 1}em` }}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          onPaste={(event) => receive(event, event.clipboardData)}
        />
        <div className="tl-chat-composer__bar">
          {accept && (
            <>
              <input
                ref={picker}
                type="file"
                hidden
                multiple
                accept={accept === '*' ? undefined : accept}
                onChange={(event) => {
                  add([...(event.target.files ?? [])]);
                  event.target.value = ''; // 同じファイルをもう一度選べるようにする
                  input.current?.focus();
                }}
              />
              <IconButton size="sm" label={attachLabel} icon={<PlusIcon />} disabled={disabled} onClick={() => picker.current?.click()} />
            </>
          )}
          {tools}
          <span className="tl-chat-composer__send">
            {busy && onStop ? (
              // 送信の二度押しで、始まったばかりの回答を止めないようにする
              <IconButton key="stop" size="sm" variant="secondary" label={stopLabel} icon={<span className="tl-chat-composer__stop" />} onClick={(event) => event.detail < 2 && onStop()} />
            ) : (
              <IconButton key="send" size="sm" variant="primary" label={sendLabel} icon={<ArrowUpIcon />} disabled={!ready} onClick={send} />
            )}
          </span>
        </div>
      </div>
      {note && <p id={`${id}-note`} className="tl-chat-composer__note">{note}</p>}
    </div>
  );
}
