// src/components から `npm run generate` で生成。直接編集しない。
/** `YYYY-MM-DD` 形式の日付を、時差の影響を受けずに扱う。 */

const DAY = 86_400_000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export const toIso = (date: Date): string => date.toISOString().slice(0, 10);

/** 正しい日付なら Date（UTC の 0 時）、そうでなければ `undefined`。 */
export function parseIso(value: string | undefined): Date | undefined {
  if (!value || !ISO.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && toIso(date) === value ? date : undefined;
}

export const addDays = (value: string, days: number): string => toIso(new Date(parseIso(value)!.getTime() + days * DAY));

/** 月を進める。31 日などがない月では末日にする。 */
export function addMonths(value: string, months: number): string {
  const date = parseIso(value)!;
  const [year, month] = [date.getUTCFullYear(), date.getUTCMonth() + months];
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return toIso(new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), last))));
}

export const weekday = (value: string): number => parseIso(value)!.getUTCDay();

/** 利用者のいる場所での今日。 */
export function today(): string {
  const now = new Date();
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

/** その月を含む 6 週間分の日付。 */
export function monthGrid(value: string, weekStart: 0 | 1): string[][] {
  const first = `${value.slice(0, 7)}-01`;
  const start = addDays(first, -((weekday(first) - weekStart + 7) % 7));
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)));
}

/** 日付を日本語で表す。`era` を付けると和暦になる。 */
export function formatDate(value: string, options: Intl.DateTimeFormatOptions, era = false): string {
  const date = parseIso(value);
  if (!date) return value;
  return new Intl.DateTimeFormat(era ? 'ja-JP-u-ca-japanese' : 'ja-JP', { ...options, timeZone: 'UTC' }).format(date);
}
