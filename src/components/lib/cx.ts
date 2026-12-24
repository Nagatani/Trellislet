/** 空の値を除いてクラス名を空白でつなぐ。 */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
