import type { ReactNode } from 'react';
import styles from './Field.module.css';

export interface FieldProps {
  /** 対応する入力要素の id。説明は `${id}-description`、エラーは `${id}-error` になる。 */
  id: string;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean | undefined;
  /** 説明の右側に置く補足（文字数など）。 */
  aside?: ReactNode;
  children: ReactNode;
}

/** 入力要素に付ける aria 属性。Field と同じ値を渡す。 */
export function fieldAria({ id, description, error }: Pick<FieldProps, 'id' | 'description' | 'error'>) {
  const ids = [error ? `${id}-error` : '', description ? `${id}-description` : ''].filter(Boolean);
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': ids.join(' ') || undefined,
  };
}

/** ラベル・説明・エラーの枠。TextInput / Textarea / Select が共用する。 */
export function Field({ id, label, description, error, required, aside, children }: FieldProps) {
  return (
    <div className={styles.root}>
      {label && (
        <label className={styles.label} id={`${id}-label`} htmlFor={id}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error && (
        <p className={styles.error} id={`${id}-error`}>
          {error}
        </p>
      )}
      {(description || aside) && (
        <div className={styles.notes}>
          {description && (
            <p className={styles.description} id={`${id}-description`}>
              {description}
            </p>
          )}
          {aside && <span className={styles.aside}>{aside}</span>}
        </div>
      )}
    </div>
  );
}
