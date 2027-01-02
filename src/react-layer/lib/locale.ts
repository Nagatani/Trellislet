// src/components から `npm run generate` で生成。直接編集しない。
/** 部品が使う言葉と書式の切り替え。画面には触れない。 */
export interface Locale {
  /** 日付と数の書式に使う言語。例：`en-US` */
  lang: string;
  /** 部品の既定の言葉（日本語）→ その言語の言葉。`{count}` のような印は、そのまま残す。 */
  phrases: Readonly<Record<string, string>>;
}

/** 既定の言葉と書式。 */
export const ja: Locale = { lang: 'ja-JP', phrases: {} };

/** `t('{count} 件を選択中', { count: 3 })`。文字でないものと、訳のない言葉は、そのまま返す。 */
export type Translate = <T>(text: T, values?: Readonly<Record<string, string | number>>) => T;

export const translator = ({ phrases }: Locale): Translate => (text, values) => {
  if (typeof text !== 'string') return text;
  const phrase = Object.hasOwn(phrases, text) ? phrases[text]! : text;
  return (values ? phrase.replace(/\{(\w+)\}/g, (mark, key: string) => String(values[key] ?? mark)) : phrase) as typeof text;
};
