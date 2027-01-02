import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  CommandPalette,
  Drawer,
  IconButton,
  Select,
  Tabs,
  ToastProvider,
  Tooltip,
  type CommandItem,
} from '../components';
import { FileIcon, GridIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from '../components/lib/icons';
import { ApplicationPage } from './pages/ApplicationPage';
import { ComponentPage } from './pages/ComponentPage';
import { GuidePage } from './pages/GuidePage';
import { HomePage } from './pages/HomePage';
import { TemplatePage, TemplatePreview } from './pages/TemplatePage';
import { TypographyPage } from './pages/TypographyPage';
import { TEMPLATES } from '../templates/catalog';
import { CATEGORIES, ENTRIES } from './registry';
import { FORMATS, ICON_SETS, navigate, TEXT_SIZES, THEMES, useRoute, useSettings, type IconSetName, type TextSize, type Theme } from './state';
import type { Format } from './lib/files';

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

function Logo() {
  return (
    <a className="dx-logo" href="#/">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M3 9 9 3M3 21 21 3M15 21l6-6M3 15l6 6M3 3l18 18M15 3l6 6" />
      </svg>
      Trellislet
    </a>
  );
}

function Nav({ route, onNavigate }: { route: string; onNavigate?: () => void }) {
  const link = (to: string, label: string, sub?: string) => (
    <li key={to}>
      <a className="dx-nav-link" href={`#/${to}`} aria-current={route === to ? 'page' : undefined} onClick={onNavigate}>
        {label}
        {sub && <small>{sub}</small>}
      </a>
    </li>
  );
  return (
    <nav aria-label="ドキュメント">
      <ul className="dx-nav">
        {link('', 'はじめに')}
        {link('typography', 'タイポグラフィ')}
        {link('guide', '使い分けガイド')}
      </ul>
      <section>
        <h2 className="dx-nav-title">画面のひな形</h2>
        <ul className="dx-nav">
          {TEMPLATES.filter(({ kind }) => kind === 'screen').map(({ name, label }) => link(`templates/${name}`, label))}
          {link('templates/application', '稟議書の例')}
        </ul>
      </section>
      <section>
        <h2 className="dx-nav-title">入力欄の型</h2>
        <ul className="dx-nav">{TEMPLATES.filter(({ kind }) => kind === 'fields').map(({ name, label }) => link(`templates/${name}`, label))}</ul>
      </section>
      {CATEGORIES.map((category) => (
        <section key={category}>
          <h2 className="dx-nav-title">{category}</h2>
          <ul className="dx-nav">
            {ENTRIES.filter((entry) => entry.category === category).map((entry) =>
              link(`components/${entry.id}`, entry.name, entry.jp),
            )}
          </ul>
        </section>
      ))}
    </nav>
  );
}

export function App() {
  const route = useRoute();
  const { theme, mode, format, iconSet, textSize, density, contrast, locale, set } = useSettings();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  const entry = ENTRIES.find(({ id }) => route === `components/${id}`);
  const template = TEMPLATES.find(({ name }) => route === `templates/${name}` || route === `screens/${name}`);
  const title = entry?.name ?? { typography: 'タイポグラフィ', guide: '使い分けガイド', 'templates/application': '稟議書の例' }[route] ?? template?.label;

  useEffect(() => {
    document.title = title ? `${title} — Trellislet` : 'Trellislet';
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // ページを移ったら、読み上げとキーボード操作の起点も本文の先頭へ移す
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [route, title]);

  const commands = useMemo<CommandItem[]>(
    () => [
      ...ENTRIES.map((item) => ({
        id: item.id,
        label: item.name,
        hint: item.jp,
        group: item.category,
        keywords: `${item.jp} ${item.id}`,
        onSelect: () => navigate(`components/${item.id}`),
      })),
      { id: 'typography', label: 'タイポグラフィ', group: '表示', keywords: 'typography font 文字', onSelect: () => navigate('typography') },
      ...TEXT_SIZES.map((item) => ({
        id: `text-${item.value}`,
        label: `${item.label}にする`,
        group: '表示',
        keywords: 'text size 文字の大きさ',
        onSelect: () => set({ textSize: item.value }),
      })),
      {
        id: 'density',
        label: density === 'touch' ? '押せる範囲を通常に戻す' : '押せる範囲をタッチ向けに広げる',
        group: '表示',
        keywords: 'density touch タッチ 48px',
        onSelect: () => set({ density: density === 'touch' ? 'normal' : 'touch' }),
      },
      {
        id: 'contrast',
        label: contrast === 'more' ? 'コントラストを通常に戻す' : 'コントラストを高くする',
        group: '表示',
        keywords: 'contrast high コントラスト 見やすく',
        onSelect: () => set({ contrast: contrast === 'more' ? 'auto' : 'more' }),
      },
      {
        id: 'locale',
        label: locale === 'en' ? '部品の言葉を日本語に戻す' : '部品の言葉を英語にする',
        group: '表示',
        keywords: 'locale language english 英語 言語',
        onSelect: () => set({ locale: locale === 'en' ? 'ja' : 'en' }),
      },
      {
        id: 'inspector',
        label: 'この画面を校正する',
        group: '表示',
        keywords: 'inspector guideline ガイドライン 検査',
        onSelect: () => void import('../guidelines/inspector').then(({ startInspector }) => startInspector()),
      },
      { id: 'guide', label: '使い分けガイド', group: '表示', keywords: 'guideline 部品 選び方 規則 迷う', onSelect: () => navigate('guide') },
      ...TEMPLATES.map(({ name, kind, label }) => ({
        id: `template-${name}`,
        label: kind === 'screen' ? `${label}のひな形` : `${label}の入力欄`,
        group: 'テンプレート',
        icon: <GridIcon />,
        keywords: `template ${name}`,
        onSelect: () => navigate(`templates/${name}`),
      })),
      { id: 'application', label: '稟議書の例', group: 'テンプレート', icon: <FileIcon />, keywords: 'application', onSelect: () => navigate('templates/application') },
      ...ICON_SETS.map((item) => ({
        id: `icons-${item.value}`,
        label: `アイコンを ${item.label} にする`,
        group: '表示',
        keywords: 'icon',
        onSelect: () => set({ iconSet: item.value }),
      })),
      ...THEMES.map((item) => ({
        id: `theme-${item.value}`,
        label: `テーマを ${item.label} にする`,
        group: '表示',
        keywords: 'theme',
        onSelect: () => set({ theme: item.value }),
      })),
      {
        id: 'mode',
        label: mode === 'dark' ? 'ライトモードにする' : 'ダークモードにする',
        group: '表示',
        icon: mode === 'dark' ? <SunIcon /> : <MoonIcon />,
        keywords: 'dark light mode',
        onSelect: () => set({ mode: mode === 'dark' ? 'light' : 'dark' }),
      },
    ],
    [mode, set, density, contrast, locale],
  );

  // 飾りのない画面だけの表示。狭い画面での見え方を確かめるときに使う
  if (template && route.startsWith('screens/')) return <TemplatePreview key={template.name} template={template} />;

  const modeLabel = mode === 'dark' ? 'ライトモードにする' : 'ダークモードにする';
  return (
    <ToastProvider>
      {/* letforge-ignore native-control: フォーカスしたときだけ現れる、画面の先頭への近道 */}
      <button type="button" className="dx-skip" onClick={() => mainRef.current?.focus()}>
        本文へ移動
      </button>
      <div className="dx-shell">
        <aside className="dx-sidebar">
          <Logo />
          <Nav route={route} />
        </aside>
        <div className="dx-page">
          <header className="dx-topbar">
            <span className="dx-menu-button">
              <IconButton label="メニューを開く" icon={<MenuIcon />} onClick={() => setMenuOpen(true)} />
            </span>
            <div className="dx-format">
              <Tabs
                label="表示する形式"
                variant="pill"
                size="sm"
                items={FORMATS}
                value={format}
                onValueChange={(value) => set({ format: value as Format })}
                showPanel={false}
              />
            </div>
            <div className="dx-topbar-end">
              <Button size="sm" variant="outline" leadingIcon={<SearchIcon />} onClick={() => setPaletteOpen(true)}>
                <span className="dx-search-label">検索</span>
                <kbd className="dx-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
              </Button>
              <div className="dx-theme">
                <Select
                  aria-label="テーマ"
                  size="sm"
                  options={THEMES}
                  value={theme}
                  onValueChange={(value) => set({ theme: value as Theme })}
                />
              </div>
              <div className="dx-theme">
                <Select
                  aria-label="アイコンセット"
                  size="sm"
                  options={ICON_SETS.map(({ value, label }) => ({ value, label }))}
                  value={iconSet}
                  onValueChange={(value) => set({ iconSet: value as IconSetName })}
                />
              </div>
              <div className="dx-theme dx-text-size">
                <Select
                  aria-label="文字の大きさ"
                  size="sm"
                  options={TEXT_SIZES}
                  value={textSize}
                  onValueChange={(value) => set({ textSize: value as TextSize })}
                />
              </div>
              <Tooltip content={modeLabel} placement="bottom">
                <IconButton
                  size="sm"
                  label={modeLabel}
                  icon={mode === 'dark' ? <SunIcon /> : <MoonIcon />}
                  onClick={() => set({ mode: mode === 'dark' ? 'light' : 'dark' })}
                />
              </Tooltip>
            </div>
          </header>
          <main ref={mainRef} className="dx-main" tabIndex={-1}>
            {entry ? (
              <ComponentPage key={entry.id} entry={entry} />
            ) : route === 'typography' ? (
              <TypographyPage />
            ) : route === 'guide' ? (
              <GuidePage />
            ) : template ? (
              <TemplatePage key={template.name} template={template} />
            ) : route === 'templates/application' ? (
              <ApplicationPage />
            ) : (
              <HomePage />
            )}
          </main>
        </div>
      </div>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" size="sm" title="Trellislet">
        <Nav route={route} onNavigate={() => setMenuOpen(false)} />
      </Drawer>
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        commands={commands}
        label="ドキュメントを検索"
        placeholder="部品名や操作で検索"
      />
    </ToastProvider>
  );
}
