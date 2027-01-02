import type { Edit } from './check.ts';

/** 置き換えをまとめて行う。重なるものは、先に始まるほうだけを使う。 */
export function applyEdits(text: string, edits: readonly Edit[]): string {
  let result = '';
  let at = 0;
  for (const { start, end, text: next } of edits.toSorted((a, b) => a.start - b.start)) {
    if (start < at) continue;
    result += text.slice(at, start) + next;
    at = end;
  }
  return result + text.slice(at);
}
