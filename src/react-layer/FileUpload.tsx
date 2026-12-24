// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Field, fieldAria } from './Field';
import { IconButton } from './IconButton';
import { cx } from './lib/cx';
import { CloseIcon, FileIcon, UploadIcon } from './lib/icons';
import { useControllable } from './lib/useControllable';
import './FileUpload.css';

export interface FileUploadProps {
  value?: File[];
  defaultValue?: File[];
  onValueChange?: (files: File[]) => void;
  /** 受け付けなかったファイルと理由。 */
  onReject?: (rejected: Array<{ file: File; reason: 'type' | 'size' }>) => void;
  /** `input` の `accept` と同じ書き方。例：`.pdf,image/*` */
  accept?: string;
  multiple?: boolean;
  /** 1 つあたりの上限（バイト）。 */
  maxSize?: number;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  prompt?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  required?: boolean;
  id?: string;
  className?: string;
}

const UNITS = ['B', 'KB', 'MB', 'GB'];

export function formatBytes(bytes: number): string {
  const unit = Math.min(UNITS.length - 1, bytes > 0 ? Math.floor(Math.log2(bytes) / 10) : 0);
  const value = bytes / 1024 ** unit;
  return `${unit === 0 || value >= 100 ? Math.round(value) : value.toFixed(1)} ${UNITS[unit]}`;
}

function accepts(file: File, accept: string): boolean {
  const rules = accept.split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()];
  return rules.length === 0 || rules.some((rule) =>
    rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule,
  );
}

/** ファイルを選ぶか、ドラッグして置く欄。送信は `onValueChange` で受け取った File で行う。 */
export function FileUpload({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  onReject,
  accept = '',
  multiple = false,
  maxSize = Infinity,
  label,
  description,
  error,
  prompt = 'ファイルを選ぶか、ここへ置く',
  size = 'md',
  disabled = false,
  required,
  id: idProp,
  className,
}: FileUploadProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useControllable(valueProp, defaultValue, onValueChange);
  const [dragging, setDragging] = useState(false);

  const add = (incoming: File[]) => {
    const reasonFor = (file: File) => (!accepts(file, accept) ? 'type' : file.size > maxSize ? 'size' : undefined);
    const rejected = incoming.flatMap((file) => {
      const reason = reasonFor(file);
      return reason ? [{ file, reason } as const] : [];
    });
    const ok = incoming.filter((file) => !reasonFor(file));
    if (rejected.length > 0) onReject?.(rejected);
    if (ok.length > 0) setFiles(multiple ? [...files, ...ok] : ok.slice(0, 1));
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) add([...event.dataTransfer.files]);
  };

  return (
    <Field id={id} label={label} description={description} error={error} required={required}>
      <div className={cx('tl-file-upload', className)} data-size={size}>
        <label
          className="tl-file-upload__zone"
          data-dragging={dragging || undefined}
          data-disabled={disabled || undefined}
          data-invalid={error ? true : undefined}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(!disabled);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <input
            {...fieldAria({ id, description, error })}
            ref={inputRef}
            id={id}
            type="file"
            className="tl-file-upload__input"
            accept={accept || undefined}
            multiple={multiple}
            disabled={disabled}
            aria-required={required || undefined}
            onChange={(event) => {
              add([...(event.target.files ?? [])]);
              event.target.value = ''; // 同じファイルをもう一度選べるようにする
            }}
          />
          <UploadIcon className="tl-file-upload__mark" />
          <span>{prompt}</span>
        </label>
        {files.length > 0 && (
          <ul className="tl-file-upload__files" aria-label="選んだファイル">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="tl-file-upload__file">
                <FileIcon />
                <span className="tl-file-upload__name">{file.name}</span>
                <span className="tl-file-upload__bytes">{formatBytes(file.size)}</span>
                <IconButton
                  size="sm"
                  label={`${file.name} を取り消す`}
                  icon={<CloseIcon />}
                  disabled={disabled}
                  onClick={() => {
                    setFiles(files.filter((other) => other !== file));
                    inputRef.current?.focus();
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  );
}
