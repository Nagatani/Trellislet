import type { ReactNode } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import styles from './ApprovalStamps.module.css';

export interface ApprovalSlot {
  id: string;
  /** 「部長」「担当」などの役職。 */
  role: ReactNode;
  /** 印に入れる姓。4 文字以内が収まりやすい。 */
  name?: string;
  /** 印の日付。 */
  date?: string;
  status?: 'approved' | 'rejected' | 'pending' | 'skipped';
}

export interface ApprovalStampsProps {
  slots: ApprovalSlot[];
  /** `date` は日付の入る丸印、`seal` は姓だけの認印、`text` は印を使わず文字で示す。 */
  variant?: 'date' | 'seal' | 'text';
  size?: 'sm' | 'md' | 'lg';
  /** 左端の縦書きの見出し。 */
  heading?: ReactNode;
  label?: string;
  className?: string;
}

const STATUS = { approved: '承認', rejected: '差戻し', pending: '未承認', skipped: '省略' };

/** 稟議書などの押印欄。実際の印影ではなく、承認の状態を示す飾り。 */
export function ApprovalStamps({ slots, variant = 'date', size = 'md', heading, label = '承認欄', className }: ApprovalStampsProps) {
  const { t } = useLocale();
  label = t(label);
  return (
    <div className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      {heading && <span className={styles.heading}>{heading}</span>}
      <ul className={styles.list} aria-label={label}>
        {slots.map((slot) => {
          const status = slot.status ?? (slot.name ? 'approved' : 'pending');
          const stamped = variant !== 'text' && status === 'approved' && slot.name;
          return (
            <li key={slot.id} className={styles.slot} data-status={status}>
              <span className={styles.role}>{slot.role}</span>
              <span className={styles.space}>
                {stamped ? (
                  <>
                    <span className={styles.stamp} aria-hidden="true">
                      {variant === 'date' && (
                        <>
                          <span>{t(STATUS[status])}</span>
                          <span className={styles.date}>{slot.date}</span>
                        </>
                      )}
                      <span>{slot.name}</span>
                    </span>
                    <span className={styles.reading}>
                      {t(STATUS[status])} {slot.name} {slot.date}
                    </span>
                  </>
                ) : (
                  <span className={styles.status}>
                    {t(STATUS[status])}
                    {status !== 'pending' && slot.name && <span className={styles.by}>{slot.name}</span>}
                    {status !== 'pending' && slot.date && <span className={styles.by}>{slot.date}</span>}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
