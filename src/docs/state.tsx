import { createContext, use, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import * as modulesLib from '../components';
import * as layerLib from '../react-layer';
import type { IconSet } from '../components';
import { cyberpunkIcons } from '../components/icon-sets/cyberpunk';
import { modernIcons } from '../components/icon-sets/modern';
import { organicIcons } from '../components/icon-sets/organic';
import { retroIcons } from '../components/icon-sets/retro';
import { showaIcons } from '../components/icon-sets/showa';
import { waIcons } from '../components/icon-sets/wa';
import { setIcons, setLocale } from '../web-components';
import { en } from '../components/lib/en';
import { ja } from '../components/lib/locale';
import * as elementSets from './element-icon-sets';
import type { Format } from './lib/files';

export type Lib = typeof modulesLib;
export type Theme = 'minimal' | 'soft' | 'brutal' | 'formal' | 'classic' | 'cyber' | 'wa' | 'showa';
export type IconSetName = 'standard' | 'modern' | 'organic' | 'retro' | 'cyberpunk' | 'wa' | 'showa';
export type TextSize = 'sm' | 'md' | 'lg' | 'xl';
export type Density = 'normal' | 'touch';
export type Mode = 'light' | 'dark';

export const THEMES: Array<{ value: Theme; label: string }> = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'soft', label: 'Soft' },
  { value: 'brutal', label: 'Brutal' },
  { value: 'formal', label: 'Formal' },
  { value: 'classic', label: 'Classic' },
  { value: 'cyber', label: 'Cyber' },
  { value: 'wa', label: 'Wa' },
  { value: 'showa', label: 'Showa' },
];

export const TEXT_SIZES: Array<{ value: TextSize; label: string }> = [
  { value: 'sm', label: '文字 小' },
  { value: 'md', label: '文字 標準' },
  { value: 'lg', label: '文字 大' },
  { value: 'xl', label: '文字 特大' },
];

export const ICON_SETS: Array<{ value: IconSetName; label: string; icons: IconSet }> = [
  { value: 'standard', label: '標準', icons: {} },
  { value: 'modern', label: 'Modern', icons: modernIcons },
  { value: 'organic', label: 'Organic', icons: organicIcons },
  { value: 'retro', label: 'Retro 8-bit', icons: retroIcons },
  { value: 'cyberpunk', label: 'Cyberpunk', icons: cyberpunkIcons },
  { value: 'wa', label: 'Wa', icons: waIcons },
  { value: 'showa', label: 'Showa', icons: showaIcons },
];

export const FORMATS: Array<{ value: Format; label: string }> = [
  { value: 'modules', label: 'React (CSS Modules)' },
  { value: 'layer', label: 'React (CSS + @layer)' },
  { value: 'elements', label: 'Web Components' },
];

interface Settings {
  theme: Theme;
  mode: Mode;
  format: Format;
  iconSet: IconSetName;
  textSize: TextSize;
  density: Density;
  /** 何も選ばなければ、OS の設定に合わせる。 */
  contrast: 'auto' | 'more';
  /** 部品の既定の言葉と書式。 */
  locale: 'ja' | 'en';
}

interface SettingsApi extends Settings {
  set: (patch: Partial<Settings>) => void;
  /** 選択中の形式の React コンポーネント。Web Components のときは CSS Modules 版。 */
  lib: Lib;
  /** 選択中のアイコンセット。 */
  icons: IconSet;
}

const SettingsContext = createContext<SettingsApi | null>(null);
const STORAGE_KEY = 'trellislet';

function load(): Settings {
  const { theme, mode, textSize } = document.documentElement.dataset;
  let format: Format = 'modules';
  let iconSet: IconSetName = 'standard';
  let density: Density = 'normal';
  let contrast: Settings['contrast'] = 'auto';
  let locale: Settings['locale'] = 'ja';
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Settings>;
    format = FORMATS.find(({ value }) => value === saved.format)?.value ?? format;
    iconSet = ICON_SETS.find(({ value }) => value === saved.iconSet)?.value ?? iconSet;
    if (saved.density === 'touch') density = 'touch';
    if (saved.contrast === 'more') contrast = 'more';
    if (saved.locale === 'en') locale = 'en';
  } catch {
    // 保存内容が壊れていれば既定値を使う
  }
  return {
    theme: THEMES.find(({ value }) => value === theme)?.value ?? 'minimal',
    mode: mode === 'dark' ? 'dark' : 'light',
    format,
    iconSet,
    textSize: TEXT_SIZES.find(({ value }) => value === textSize)?.value ?? 'md',
    density,
    contrast,
    locale,
  };
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(load);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.mode = settings.mode;
    document.documentElement.dataset.textSize = settings.textSize;
    document.documentElement.dataset.density = settings.density;
    document.documentElement.dataset.contrast = settings.contrast;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // 保存できない環境でも表示は続ける
    }
  }, [settings]);

  useEffect(() => {
    setIcons(settings.iconSet === 'standard' ? {} : elementSets[settings.iconSet]);
  }, [settings.iconSet]);

  const locale = settings.locale === 'en' ? en : ja;
  useEffect(() => setLocale(locale), [locale]);

  const api = useMemo<SettingsApi>(
    () => ({
      ...settings,
      set: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
      lib: settings.format === 'layer' ? layerLib : modulesLib,
      icons: ICON_SETS.find(({ value }) => value === settings.iconSet)!.icons,
    }),
    [settings],
  );
  // 2 つの形式は別々の Context を持つので、両方に渡す
  return (
    <SettingsContext value={api}>
      <modulesLib.LocaleProvider locale={locale}>
        <layerLib.LocaleProvider locale={locale}>
          <modulesLib.IconSetProvider icons={api.icons}>
            <layerLib.IconSetProvider icons={api.icons}>{children}</layerLib.IconSetProvider>
          </modulesLib.IconSetProvider>
        </layerLib.LocaleProvider>
      </modulesLib.LocaleProvider>
    </SettingsContext>
  );
}

export function useSettings(): SettingsApi {
  const api = use(SettingsContext);
  if (!api) throw new Error('SettingsProvider がありません');
  return api;
}

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

/** `#/components/button` → `components/button` */
export const useRoute = () => useSyncExternalStore(subscribe, () => location.hash.replace(/^#\/?/, ''));

export const navigate = (route: string) => {
  location.hash = `/${route}`;
};
