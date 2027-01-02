import { readdirSync, readFileSync } from 'node:fs';
import { createElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { Calendar, ConfirmDialog, DataTable, LineChart, LocaleProvider, Modal, NumberInput, Pagination, Select, TimeInput, type Locale } from '../src/components';
import { en } from '../src/components/lib/en';
import { ja, translator } from '../src/components/lib/locale';
import { ENTRIES } from '../src/docs/registry';
import * as lib from '../src/components';
import { setLocale } from '../src/web-components';
import { $, $$, mount, render } from './helpers';

afterEach(() => setLocale(ja));

const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff、（）〜]/;
const phrases = Object.keys(en.phrases);
/** 部品のコードにある、画面に出る日本語。 */
const written = [
  ...readdirSync('src/components').filter((name) => name.endsWith('.tsx')).map((name) => `src/components/${name}`),
  ...['chart', 'date'].map((name) => `src/components/lib/${name}.ts`),
  ...readdirSync('src/web-components').filter((name) => name.endsWith('.ts')).map((name) => `src/web-components/${name}`),
  'src/web-components/lib/chart-frame.ts',
].flatMap((path) => {
  const source = readFileSync(path, 'utf8');
  return source.slice(Math.max(0, source.indexOf('// #endregion'))).split('\n').flatMap((line, index) => {
    if (/^\s*(\*|\/\*|\/\/|\{\/\*)/.test(line) || /new Error\(|console\.error\(/.test(line)) return [];
    const code = line.split(' // ')[0]!;
    // 日付の読み取りに使う元号と、時刻の読み取りに使う言葉は、画面に出ない
    if (/元年|平成: 1988/.test(code)) return [];
    const wrapped = [...code.matchAll(/\bt\('([^']+)'/g)].map(([, text]) => ({ at: `${path}:${index + 1}`, text: text!, literal: true })).filter(({ text }) => JAPANESE.test(text));
    if (wrapped.length > 0 && !JAPANESE.test(code.replace(/\bt\('[^']+'/g, ''))) return wrapped;
    return [...code.matchAll(/'([^'\\]*)'|`([^`]*)`|>([^<>{}'"`]+)</g)].map(([, single, template, text]) => ({ at: `${path}:${index + 1}`, text: single ?? template ?? text!, literal: single !== undefined })).filter(({ text }) => JAPANESE.test(text));
  });
});

describe('言葉の一覧', () => {
  it('部品に書いた日本語には、すべて英語がある', () => {
    expect(written.length).toBeGreaterThan(150);
    expect(written.filter(({ text, literal }) => !literal || !Object.hasOwn(en.phrases, text)).map(({ at, text }) => `${at} ${text}`)).toEqual([]);
  });

  it('使っていない言葉がなく、印がそろい、英語に日本語が残っていない', () => {
    const used = new Set(written.map(({ text }) => text));
    // tl-base.ts の検証の文は、ブラウザの言葉がないときだけ使う
    expect(phrases.filter((phrase) => !used.has(phrase))).toEqual([]);
    const marks = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([mark]) => mark).sort();
    for (const [from, to] of Object.entries(en.phrases)) {
      expect(marks(to), from).toEqual(marks(from));
      expect(to).not.toMatch(JAPANESE);
    }
  });

  it('利用者の文字の中の印は、置き換えない', () => {
    const t = translator(en);
    expect([t('{name}を削除', { name: '{name}' }), t('独自の {name}'), t(null), t('toString')]).toEqual(['Remove {name}', '独自の {name}', null, 'toString']);
  });
});

/** 画面と読み上げに出る文字。 */
const wordsIn = (root: ParentNode): string[] =>
  [...root.querySelectorAll('*')].flatMap((el) => [
    ...['aria-label', 'placeholder', 'title', 'abbr', 'aria-valuetext', 'label', 'remove-label'].map((name) => el.getAttribute(name) ?? ''),
    ...[...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent!.trim()),
    ...(el.shadowRoot ? wordsIn(el.shadowRoot) : []),
  ]).filter(Boolean);
/** 一覧の言葉に当たるもの。`{name}` の所は何でもよい。 */
const leftovers = (words: string[]) => {
  const patterns = phrases.filter((phrase) => phrase.length > 1 && !phrase.startsWith('{name}（')).map((phrase) => new RegExp(`^${phrase.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.*')}$`));
  return words.filter((word) => patterns.some((pattern) => pattern.test(word)));
};
const values = (entry: (typeof ENTRIES)[number]) => Object.fromEntries(entry.controls.map(({ prop, value }) => [prop, value]));
/** 見本が自分で書いている日本語。 */
const OWN = new Set(['承認', '検索', '項目', '完了', '今月', '今日', '削除', 'メッセージ', '送信する', 'キャンセル', '差戻し']);

describe('英語にした画面', () => {
  it.each(ENTRIES.filter(({ id }) => id !== 'locale-provider').map((entry) => [entry.name, entry] as const))('React の %s に、既定の日本語が残らない', (_, entry) => {
    const { container } = render(<LocaleProvider locale={en}>{entry.render(values(entry), lib) as ReactNode}</LocaleProvider>);
    const own = new Set([...JSON.stringify(values(entry)).matchAll(/"([^"]+)"/g)].map(([, word]) => word));
    expect(leftovers(wordsIn(container)).filter((word) => !own.has(word) && !OWN.has(word))).toEqual([]);
  });

  it.each(ENTRIES.filter(({ element }) => element).map((entry) => [entry.name, entry] as const))('Web Components の %s に、既定の日本語が残らない', (_, entry) => {
    setLocale(en);
    const all = values(entry);
    const host = mount<HTMLElement>(`<div>${entry.element!.html({}, all)}</div>`);
    const own = new Set([...JSON.stringify(all).matchAll(/"([^"]+)"/g)].map(([, word]) => word));
    expect(leftovers(wordsIn(host)).filter((word) => !own.has(word) && !OWN.has(word))).toEqual([]);
  });
});

describe('書式', () => {
  const inEnglish = (node: ReactNode, locale: Locale = en) => render(<LocaleProvider locale={locale}>{node}</LocaleProvider>).container;

  it('日付・曜日・数・目盛りが、選んだ言語の書き方になる', () => {
    const calendar = inEnglish(<Calendar defaultValue="2026-04-01" />);
    expect($$('th', calendar).map((th) => [th.textContent, th.getAttribute('abbr')])[1]).toEqual(['Mon', 'Monday']);
    expect(calendar.textContent).toContain('April 2026');
    expect($('[aria-label="Wednesday, April 1, 2026"]', calendar)).toBeTruthy();
    const german = { lang: 'de-DE', phrases: {} };
    expect($<HTMLInputElement>('input', inEnglish(<NumberInput label="Betrag" defaultValue={1234.5} step={0.1} />, german)).value).toBe('1.234,5');
    expect($('input', inEnglish(<TimeInput label="Start" defaultValue="09:05" />)).getAttribute('aria-valuetext')).toBe('9:05');
    expect(inEnglish(<LineChart caption="Sales" categories={['A', 'B']} series={[{ name: 'Web', values: [1_200_000, 2_000_000] }]} />).textContent).toMatch(/\dM/);
  });

  it('並べ替えは、選んだ言語の順になる', () => {
    const rows = ['Öl', 'Zebra', 'Apfel'].map((name) => ({ name }));
    const order = (lang: string) => {
      const container = inEnglish(<DataTable caption="x" rows={rows} rowKey={({ name }) => name} columns={[{ key: 'name', header: 'Name', sortable: true }]} defaultSort={{ key: 'name', direction: 'asc' }} />, { lang, phrases: {} });
      return $$('tbody tr', container).map((row) => row.textContent);
    };
    expect(order('de')).toEqual(['Apfel', 'Öl', 'Zebra']);
    expect(order('sv')).toEqual(['Apfel', 'Zebra', 'Öl']);
  });

  it('渡した言葉は、そのまま使う', () => {
    const container = inEnglish(<><Select label="L" options={[]} placeholder="Pick one" /><Pagination pageCount={3} label="Seiten" /></>);
    expect(container.textContent).toContain('Pick one');
    expect($('nav', container).getAttribute('aria-label')).toBe('Seiten');
  });

  it('開いた窓にも届く', () => {
    render(<LocaleProvider locale={en}><Modal open onClose={() => {}} title="T">x</Modal><ConfirmDialog open onClose={() => {}} title="Delete" confirmText="abc" onConfirm={() => {}} /></LocaleProvider>);
    expect($$('button').map((button) => button.getAttribute('aria-label') ?? button.textContent)).toEqual(expect.arrayContaining(['Close', 'Cancel', 'Continue']));
    expect(document.body.textContent).toContain('Type “abc” to continue');
  });
});

it('Web Components は、表示中の要素も切り替わり、日本語に戻せる', () => {
  const host = mount<HTMLElementTagNameMap['tl-select']>('<tl-select label="x"></tl-select>');
  const shown = () => host.shadowRoot!.textContent;
  expect(shown()).toContain('選択してください');
  setLocale(en);
  expect([shown()?.includes('Select an option'), host.placeholder]).toEqual([true, 'Select an option']);
  setLocale(ja);
  expect(shown()).toContain('選択してください');
});

it('Provider がなければ、日本語のまま', () => {
  expect(render(createElement(Pagination, { pageCount: 2 })).container.innerHTML).toContain('次のページ');
});
