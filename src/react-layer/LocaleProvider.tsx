// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { ja, type Locale } from './lib/locale';
import { LocaleContext } from './lib/useLocale';

export type { Locale } from './lib/locale';
export { en } from './lib/en';

export interface LocaleProviderProps {
  /** `en` か、自分で用意した言葉。`undefined` なら日本語に戻す。 */
  locale?: Locale | undefined;
  children: ReactNode;
}

/** 内側にあるすべての部品の、既定の言葉と、日付・数の書式をまとめて切り替える。 */
export function LocaleProvider({ locale = ja, children }: LocaleProviderProps) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}
