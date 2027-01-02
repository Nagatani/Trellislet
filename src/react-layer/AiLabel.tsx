// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { cx } from './lib/cx';
import { ResetIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import { Popover } from './Popover';
import './AiLabel.css';

export interface AiLabelProps {
  /** 押すと読める説明。何をもとに作ったか、何に注意するかを書く。 */
  children: ReactNode;
  /** 印の文字。 */
  label?: string;
  /** 説明の見出し。 */
  title?: ReactNode;
  /** 人が書き直したとき。`onRevert` も渡すと、印が「AI の案に戻す」に変わる。 */
  edited?: boolean;
  onRevert?: () => void;
  revertLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** AI が作った内容に付ける印。押すと、根拠と注意を読める。 */
export function AiLabel({
  children, label = 'AI が作成', title = 'AI が作った内容です', edited = false, onRevert, revertLabel = 'AI の案に戻す', size = 'sm', className,
}: AiLabelProps) {
  const { t } = useLocale();
  label = t(label);
  title = t(title);
  revertLabel = t(revertLabel);
  const root = useRef<HTMLSpanElement>(null);
  const reverted = useRef(false);
  const revertible = edited && onRevert !== undefined;
  useEffect(() => {
    // 「戻す」ボタンは消えるので、代わりに出る印へフォーカスを移す
    if (!revertible && reverted.current) root.current?.querySelector('button')?.focus();
    reverted.current = false;
  }, [revertible]);
  return (
    <span ref={root} className={cx('tl-ai-label', className)}>
      {revertible ? (
        <Button
          size={size}
          variant="ghost"
          leadingIcon={<ResetIcon />}
          onClick={() => {
            reverted.current = true;
            onRevert();
          }}
        >
          {revertLabel}
        </Button>
      ) : (
        <Popover size={size} variant="outline" label={label} title={title}>{children}</Popover>
      )}
    </span>
  );
}
