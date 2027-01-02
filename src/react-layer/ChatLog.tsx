// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { followBottom, type Follow } from './lib/chat';
import { cx } from './lib/cx';
import { ArrowDownIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './ChatLog.css';

export interface ChatLogProps {
  /** ChatMessage を、古い順に置く。 */
  children: ReactNode;
  /** 会話の名前。読み上げに使う。 */
  label?: string;
  /**
   * 読み上げだけで伝える、今の状況。「回答を作成しています」「回答が届きました」など。
   * 届いている途中の文字は読み上げないので、始まりと終わりをここで伝える。
   */
  announcement?: string;
  /** 変わると、いちばん新しい所へ動く。自分が送った回数などを渡す。 */
  followKey?: string | number;
  /** 高さの上限。省くと、置いた場所の高さに合わせる。例：`30rem` */
  maxHeight?: string;
  /** 新しい所へ動くボタンの文字。 */
  latestLabel?: string;
  /** 上を読んでいる間に、中身が増えたときのボタンの文字。 */
  unreadLabel?: string;
  className?: string;
}

/** 会話を並べる枠。下端を見ている間だけ新しい内容に付いていき、読んでいる位置は動かさない。 */
export function ChatLog({
  children, label = '会話', announcement = '', followKey, maxHeight, latestLabel = '最新の位置へ', unreadLabel = '新しい内容があります', className,
}: ChatLogProps) {
  const { t } = useLocale();
  label = t(label);
  latestLabel = t(latestLabel);
  unreadLabel = t(unreadLabel);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const follow = useRef<Follow>(undefined);
  const [{ atBottom, unread }, setState] = useState({ atBottom: true, unread: false });

  useLayoutEffect(() => {
    const current = followBottom(scroller.current!, content.current!, setState);
    follow.current = current;
    return () => current.stop();
  }, []);
  useEffect(() => follow.current?.toLatest(), [followKey]);

  return (
    <div className={cx('tl-chat-log', className)} style={{ maxHeight }}>
      <div ref={scroller} className="tl-chat-log__scroll" role="region" aria-label={label} tabIndex={0}>
        <div ref={content} className="tl-chat-log__list">{children}</div>
      </div>
      {!atBottom && (
        <div className="tl-chat-log__jump">
          <Button
            size="sm"
            variant="outline"
            leadingIcon={<ArrowDownIcon />}
            onClick={() => {
              // 押したボタンは消えるので、フォーカスを会話に移す
              scroller.current?.focus({ preventScroll: true });
              follow.current?.toLatest();
            }}
          >
            {unread ? unreadLabel : latestLabel}
          </Button>
        </div>
      )}
      <p className="tl-chat-log__announcement" role="status">{announcement}</p>
    </div>
  );
}
