// src/components から `npm run generate` で生成。直接編集しない。
/** 部品が使う、値の読み取りと計算。画面には触れない。 */

/** 並べ替えに使える値。 */
export type Comparable = string | number | boolean | Date | null | undefined;

/** 全角と半角、ひらがなとカタカナ、大文字と小文字の違いを無視する。 */
export const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));

/** 小数点以下の桁数。 */
export const decimals = (value: number) => (String(value).split('.')[1] ?? '').length;

/** 全角の数字や桁区切りを受け付けて数にする。空欄は `null`、数でなければ `undefined`。 */
export function parseNumber(text: string): number | null | undefined {
  const plain = text.normalize('NFKC').replace(/[,\s]/g, '').replace(/^[−ー]/, '-');
  if (plain === '') return null;
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : undefined;
}

const collators = new Map<string, Intl.Collator>();
/** 作るのに時間がかかるので、言語ごとに使い回す。 */
const collatorOf = (lang: string) => {
  if (!collators.has(lang)) collators.set(lang, new Intl.Collator(lang, { numeric: true, sensitivity: 'base' }));
  return collators.get(lang)!;
};

/** 昇順の比較。数値と日付は大小で、文字列は自然順で比べる。 */
export function compareValues(a: Comparable, b: Comparable, lang = 'ja-JP'): number {
  if (typeof a === 'string' || typeof b === 'string') return collatorOf(lang).compare(String(a), String(b));
  return Number(a) - Number(b);
}

export const isBlank = (value: Comparable) => value === null || value === undefined || value === '';

/** 表示するページ番号を求める。`null` は省略記号。表示数を一定に保ち、押す位置が動かないようにする。 */
export function getPageRange(page: number, pageCount: number, siblings = 1): Array<number | null> {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const slots = siblings * 2 + 5;
  if (pageCount <= slots) return range(1, pageCount);
  const edge = slots - 2;
  if (page <= edge - siblings) return [...range(1, edge), null, pageCount];
  if (page > pageCount - edge + siblings) return [1, null, ...range(pageCount - edge + 1, pageCount)];
  return [1, null, ...range(page - siblings, page + siblings), null, pageCount];
}

const UNITS = ['B', 'KB', 'MB', 'GB'];

export function formatBytes(bytes: number): string {
  const unit = Math.min(UNITS.length - 1, bytes > 0 ? Math.floor(Math.log2(bytes) / 10) : 0);
  const value = bytes / 1024 ** unit;
  return `${unit === 0 || value >= 100 ? Math.round(value) : value.toFixed(1)} ${UNITS[unit]}`;
}

/** `accept` 属性の書き方に合うファイルか。 */
export function accepts(file: File, accept: string): boolean {
  const rules = accept.split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  const [name, type] = [file.name.toLowerCase(), file.type.toLowerCase()];
  return rules.length === 0 || rules.some((rule) =>
    rule.startsWith('.') ? name.endsWith(rule) : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule,
  );
}
