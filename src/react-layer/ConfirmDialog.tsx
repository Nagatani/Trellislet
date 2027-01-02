// src/components から `npm run generate` で生成。直接編集しない。
import { useId, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';
import { TextInput } from './TextInput';
import './ConfirmDialog.css';
import { useLocale } from './lib/useLocale';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** Promise を返すと、終わるまでボタンを待機表示にする。失敗したときは閉じない。 */
  onConfirm: () => void | Promise<unknown>;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger` は取り消せない操作。最初のフォーカスが「キャンセル」に向く。 */
  variant?: 'default' | 'danger';
  /** この言葉を打つまで実行できないようにする。 */
  confirmText?: string;
  /** `onConfirm` が失敗したときの文。 */
  errorLabel?: ReactNode;
}

/** 実行してよいかを尋ねる。 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { t } = useLocale();
  const {
    open,
    onClose,
    onConfirm,
    title,
    description,
    children,
    confirmLabel = t('実行する'),
    cancelLabel = t('キャンセル'),
    variant = 'default',
    confirmText,
    errorLabel = t('処理できませんでした。もう一度お試しください。'),
  } = props;
  const id = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState('');
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const ready = !confirmText || typed.trim() === confirmText;

  const close = () => {
    if (pending) return;
    setTyped('');
    setFailed(false);
    onClose();
  };
  const confirm = async () => {
    if (!ready || pending) return;
    setFailed(false);
    setPending(true);
    try {
      await onConfirm();
      setTyped('');
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      description={description}
      variant="alert"
      size="sm"
      closeOnEscape={!pending}
      initialFocusRef={confirmText ? undefined : variant === 'danger' ? cancelRef : confirmRef}
      footer={
        <>
          <Button ref={cancelRef} variant="outline" disabled={pending} onClick={close}>
            {cancelLabel}
          </Button>
          <Button
            ref={confirmRef}
            variant={variant === 'danger' ? 'danger' : 'primary'}
            loading={pending}
            disabled={!ready}
            onClick={confirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {(children || confirmText || failed) && (
        <div className="tl-confirm-dialog">
          {children}
          {confirmText && (
            <TextInput
              id={`${id}-confirm`}
              data-autofocus
              autoComplete="off"
              label={t('続けるには「{text}」と入力してください', { text: confirmText })}
              value={typed}
              disabled={pending}
              onChange={(event) => setTyped(event.target.value)}
            />
          )}
          {failed && (
            <p role="alert" className="tl-confirm-dialog__error">
              {errorLabel}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
