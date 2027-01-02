// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './ApprovalStamps.css';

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
    <div className={cx('tl-approval-stamps', className)} data-variant={variant} data-size={size}>
      {heading && <span className="tl-approval-stamps__heading">{heading}</span>}
      <ul className="tl-approval-stamps__list" aria-label={label}>
        {slots.map((slot) => {
          const status = slot.status ?? (slot.name ? 'approved' : 'pending');
          const stamped = variant !== 'text' && status === 'approved' && slot.name;
          return (
            <li key={slot.id} className="tl-approval-stamps__slot" data-status={status}>
              <span className="tl-approval-stamps__role">{slot.role}</span>
              <span className="tl-approval-stamps__space">
                {stamped ? (
                  <>
                    <span className="tl-approval-stamps__stamp" aria-hidden="true">
                      {variant === 'date' && (
                        <>
                          <span>{t(STATUS[status])}</span>
                          <span className="tl-approval-stamps__date">{slot.date}</span>
                        </>
                      )}
                      <span>{slot.name}</span>
                    </span>
                    <span className="tl-approval-stamps__reading">
                      {t(STATUS[status])} {slot.name} {slot.date}
                    </span>
                  </>
                ) : (
                  <span className="tl-approval-stamps__status">
                    {t(STATUS[status])}
                    {status !== 'pending' && slot.name && <span className="tl-approval-stamps__by">{slot.name}</span>}
                    {status !== 'pending' && slot.date && <span className="tl-approval-stamps__by">{slot.date}</span>}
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
