// src/components から `npm run generate` で生成。直接編集しない。
import { createContext, useContext, useMemo } from 'react';
import { ja, translator, type Locale, type Translate } from './locale';

/** 値を入れるのは LocaleProvider。 */
export const LocaleContext = createContext<Locale>(ja);

export function useLocale(): { lang: string; t: Translate } {
  const locale = useContext(LocaleContext);
  return useMemo(() => ({ lang: locale.lang, t: translator(locale) }), [locale]);
}
