// src/components から `npm run generate` で生成。直接編集しない。
/** `HH:MM` 形式の時刻。`over24` では、翌日の時刻を `25:00` のように 47:59 まで書ける。 */

export const toMinutes = (value: string): number => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));

export const fromMinutes = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** `9:30`、`930`、`9時半`、`午後3時`、`3:00 PM` を `HH:MM` にする。読めなければ `undefined`。 */
export function parseTime(text: string, over24 = false): string | undefined {
  const plain = text.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, '');
  const [, before = '', hour, colon, half, kanji, after = ''] =
    plain.match(/^(午前|午後|am|pm)?(\d{1,2})(?:[:.](\d{2})|時(?:(半)|(\d{1,2})分?)?)?(am|pm)?$/) ?? plain.match(/^()(\d{1,2})(\d{2})$/) ?? [];
  if (!hour || (before && after)) return undefined;
  const minute = Number(half ? 30 : (colon ?? kanji ?? 0));
  const meridiem = before || after;
  let hours = Number(hour);
  if (meridiem) {
    if (hours > 12) return undefined;
    hours = (hours % 12) + (meridiem === '午後' || meridiem === 'pm' ? 12 : 0);
  }
  return hours < (over24 ? 48 : 24) && minute < 60 ? fromMinutes(hours * 60 + minute) : undefined;
}

export interface TimeLimits {
  min?: string | undefined;
  max?: string | undefined;
  /** 刻み（分）。 */
  step: number;
  over24: boolean;
}

/** 近い刻みにそろえ、範囲に収める。刻みは `min`（なければ 0 時）から数える。 */
export function fitTime(minutes: number, { min, max, step, over24 }: TimeLimits): string {
  const low = min ? toMinutes(min) : 0;
  const high = max ? toMinutes(max) : (over24 ? 48 : 24) * 60 - 1;
  const last = low + Math.floor((high - low) / step) * step;
  return fromMinutes(Math.min(last, Math.max(low, low + Math.round((minutes - low) / step) * step)));
}
