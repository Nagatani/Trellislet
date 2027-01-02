import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { DangerIcon, InfoIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import styles from './ChatMessage.module.css';

export interface ChatMessageProps extends Omit<ComponentPropsWithRef<'article'>, 'role'> {
  /** だれの発言か。`user` は画面を使っている人で、右に寄せて囲む。 */
  from: 'user' | 'assistant';
  /** 発言した人や機能の名前。 */
  name: string;
  /** 名前を見た目から隠し、読み上げだけに残す。 */
  hideName?: boolean;
  avatar?: ReactNode;
  /** 時刻など。 */
  time?: ReactNode;
  /** AiLabel など、名前の横に添える印。 */
  label?: ReactNode;
  /** `streaming` は届いている途中、`stopped` は途中で止めた、`failed` は作れなかった。 */
  status?: 'done' | 'streaming' | 'stopped' | 'failed';
  /** 状態の文。省くと、止めた・作れなかったときだけ既定の文が出る。 */
  statusText?: ReactNode;
  /** 「コピー」「やり直す」などの操作。届いている途中は出ない。 */
  actions?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const STATUS = { done: undefined, streaming: undefined, stopped: '途中で止めました', failed: '回答を作れませんでした' };

/** 1 つの発言。整えた文章を見せるときは、中に Prose を置く。 */
export function ChatMessage({
  from, name, hideName = false, avatar, time, label, status = 'done', statusText, actions, size = 'md', className, children, ...rest
}: ChatMessageProps) {
  const { t } = useLocale();
  const note = statusText ?? t(STATUS[status]);
  const StatusIcon = status === 'failed' ? DangerIcon : InfoIcon;
  return (
    <article
      aria-label={t('{name}の発言', { name })}
      aria-busy={status === 'streaming' || undefined}
      {...rest}
      className={cx(styles.root, className)}
      data-from={from}
      data-status={status}
      data-size={size}
    >
      {avatar && <div className={styles.avatar}>{avatar}</div>}
      <div className={styles.main}>
        <header className={styles.head}>
          <span className={styles.name} data-hidden={hideName || undefined}>{name}</span>
          {label}
          {time && <span className={styles.time}>{time}</span>}
        </header>
        <div className={styles.body}>
          {children}
          {status === 'streaming' && <span className={styles.dots} aria-hidden="true"><i /><i /><i /></span>}
        </div>
        {note && (
          <p className={styles.status}>
            <StatusIcon />
            {note}
          </p>
        )}
        {actions && status !== 'streaming' && <div className={styles.actions}>{actions}</div>}
      </div>
    </article>
  );
}
