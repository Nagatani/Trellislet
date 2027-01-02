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

/** 曜日の名前。0 が日曜日。2023 年 1 月 1 日は日曜日。 */
export const weekdayName = (day: number, style: 'short' | 'long', lang = 'ja-JP') => formatDate(`2023-01-0${day + 1}`, { weekday: style }, false, lang);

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
export function formatDate(value: string, options: Intl.DateTimeFormatOptions, era = false, lang = 'ja-JP'): string {
  const date = parseIso(value);
  if (!date) return value;
  return new Intl.DateTimeFormat(era ? `${lang}-u-ca-japanese` : lang, { ...options, timeZone: 'UTC' }).format(date);
}

/** `2026/4/1`、`20260401`、`2026年4月1日`、`令和8年4月1日`、`R8.4.1` を `2026-04-01` にする。 */
export function parseDate(text: string): string | undefined {
  const plain = text.normalize('NFKC').trim().replace('元年', '1年');
  const eras: Record<string, number> = { 令和: 2018, r: 2018, 平成: 1988, h: 1988, 昭和: 1925, s: 1925, 大正: 1911, t: 1911, 明治: 1867, m: 1867 };
  const [, era = '', year, month, day] =
    plain.match(/^(令和|平成|昭和|大正|明治|[rhstm])?\s*(\d{1,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/i) ??
    plain.match(/^()(\d{4})(\d{2})(\d{2})$/) ??
    [];
  if (!year || (!era && year.length < 4)) return undefined;
  const date = new Date(Date.UTC(Number(year) + (eras[era.toLowerCase()] ?? 0), Number(month) - 1, Number(day)));
  return date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day) ? toIso(date) : undefined;
}

/** 期間。どちらも `YYYY-MM-DD` で、両端の日を含む。未入力は空文字。 */
export interface DateRange {
  start: string;
  end: string;
}

const PRESETS = {
  today: '今日',
  'last-7-days': '直近 7 日',
  'this-month': '今月',
  'last-month': '先月',
  'this-fiscal-year': '今年度',
  'last-fiscal-year': '前年度',
} as const;
/** よく使う期間の名前。 */
export type RangePresetName = keyof typeof PRESETS;
export interface RangePreset extends DateRange {
  label: string;
}

/** 名前で選んだ期間を、日付にする。`fiscalStart` は年度が始まる月。 */
export function rangePreset(preset: RangePresetName | RangePreset, fiscalStart = 4, now = today()): RangePreset {
  if (typeof preset !== 'string') return preset;
  const month = `${now.slice(0, 7)}-01`;
  const last = (first: string, months: number) => addDays(addMonths(first, months), -1);
  const passed = (Number(now.slice(5, 7)) - fiscalStart + 12) % 12;
  const fiscal = addMonths(month, -passed - (preset === 'last-fiscal-year' ? 12 : 0));
  const ranges: Record<RangePresetName, () => [string, string]> = {
    today: () => [now, now],
    'last-7-days': () => [addDays(now, -6), now],
    'this-month': () => [month, last(month, 1)],
    'last-month': () => [addMonths(month, -1), addDays(month, -1)],
    'this-fiscal-year': () => [fiscal, last(fiscal, 12)],
    'last-fiscal-year': () => [fiscal, last(fiscal, 12)],
  };
  const [start, end] = ranges[preset]();
  return { label: PRESETS[preset], start, end };
}

/** 早い順に並べた期間。 */
export const orderRange = (a: string, b: string): DateRange => (a <= b ? { start: a, end: b } : { start: b, end: a });
