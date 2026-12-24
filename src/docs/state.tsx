import { createContext, use, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import * as modulesLib from '../components';
import * as layerLib from '../react-layer';
import type { Format } from './lib/files';

export type Lib = typeof modulesLib;
export type Theme = 'minimal' | 'soft' | 'brutal';
export type Mode = 'light' | 'dark';

export const THEMES: Array<{ value: Theme; label: string }> = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'soft', label: 'Soft' },
  { value: 'brutal', label: 'Brutal' },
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
}

interface SettingsApi extends Settings {
  set: (patch: Partial<Settings>) => void;
  /** 選択中の形式の React コンポーネント。Web Components のときは CSS Modules 版。 */
  lib: Lib;
}

const SettingsContext = createContext<SettingsApi | null>(null);
const STORAGE_KEY = 'trellislet';

function load(): Settings {
  const { theme, mode } = document.documentElement.dataset;
  let format: Format = 'modules';
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Settings>;
    format = FORMATS.find(({ value }) => value === saved.format)?.value ?? format;
  } catch {
    // 保存内容が壊れていれば既定値を使う
  }
  return {
    theme: THEMES.find(({ value }) => value === theme)?.value ?? 'minimal',
    mode: mode === 'dark' ? 'dark' : 'light',
    format,
  };
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(load);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.mode = settings.mode;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // 保存できない環境でも表示は続ける
    }
  }, [settings]);

  const api = useMemo<SettingsApi>(
    () => ({
      ...settings,
      set: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
      lib: settings.format === 'layer' ? layerLib : modulesLib,
    }),
    [settings],
  );
  return <SettingsContext value={api}>{children}</SettingsContext>;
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
