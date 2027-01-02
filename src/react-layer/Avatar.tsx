// src/components から `npm run generate` で生成。直接編集しない。
import { useState, type ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './Avatar.css';

const TONES = ['accent', 'success', 'warning', 'danger', 'info'] as const;

/** 「Ada Lovelace」→「AL」、「佐藤 花子」→「佐」。漢字やかなは 1 文字で十分読める。 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = [...(words[0] ?? '')][0] ?? '?';
  if (!/^[\p{Script=Latin}\d]/u.test(first)) return first;
  const last = words.length > 1 ? ([...(words.at(-1) ?? '')][0] ?? '') : '';
  return (first + last).toUpperCase();
}

export interface AvatarProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** 読み上げ名とイニシャルの元になる名前。 */
  name: string;
  /** 画像の URL。読み込めなければイニシャルを表示する。 */
  src?: string;
  variant?: 'circle' | 'square';
  size?: 'sm' | 'md' | 'lg';
  status?: 'online' | 'busy' | 'offline';
}

const STATUS_LABEL = { online: 'オンライン', busy: '取り込み中', offline: 'オフライン' };

export function Avatar({ name, src, variant = 'circle', size = 'md', status, className, ...rest }: AvatarProps) {
  const { t } = useLocale();
  const [failedSrc, setFailedSrc] = useState<string>();
  const seed = [...name].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0);
  return (
    <span
      {...rest}
      role="img"
      aria-label={status ? t('{name}（{status}）', { name, status: t(STATUS_LABEL[status]) }) : name}
      className={cx('tl-avatar', className)}
      data-variant={variant}
      data-size={size}
      data-tone={TONES[seed % TONES.length]}
    >
      {src && src !== failedSrc ? (
        <img className="tl-avatar__image" src={src} alt="" onError={() => setFailedSrc(src)} />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
      {status && <span className="tl-avatar__status" data-status={status} />}
    </span>
  );
}
