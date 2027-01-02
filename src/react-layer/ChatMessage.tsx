// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { DangerIcon, InfoIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './ChatMessage.css';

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
      className={cx('tl-chat-message', className)}
      data-from={from}
      data-status={status}
      data-size={size}
    >
      {avatar && <div className="tl-chat-message__avatar">{avatar}</div>}
      <div className="tl-chat-message__main">
        <header className="tl-chat-message__head">
          <span className="tl-chat-message__name" data-hidden={hideName || undefined}>{name}</span>
          {label}
          {time && <span className="tl-chat-message__time">{time}</span>}
        </header>
        <div className="tl-chat-message__body">
          {children}
          {status === 'streaming' && <span className="tl-chat-message__dots" aria-hidden="true"><i /><i /><i /></span>}
        </div>
        {note && (
          <p className="tl-chat-message__status">
            <StatusIcon />
            {note}
          </p>
        )}
        {actions && status !== 'streaming' && <div className="tl-chat-message__actions">{actions}</div>}
      </div>
    </article>
  );
}
