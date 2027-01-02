import { readFileSync, readdirSync } from 'node:fs';
import { act, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../src/components';
import { ENTRIES } from '../src/docs/registry';
import { STATES } from '../src/docs/pages/TemplatePage';
import { check } from '../src/guidelines';
import { inspect } from '../src/guidelines/inspect';
import { CHOICES, USAGE } from '../src/guidelines/usage';
import { TEMPLATES } from '../src/templates/catalog';
import { DetailScreen } from '../src/templates/DetailScreen';
import { FormScreen } from '../src/templates/FormScreen';
import { ListScreen, type Member } from '../src/templates/ListScreen';
import { LoginScreen } from '../src/templates/LoginScreen';
import { SettingsScreen } from '../src/templates/SettingsScreen';
import { render } from './helpers';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const settle = (ms = 1000) => act(() => vi.advanceTimersByTimeAsync(ms));
const show = async (screen: ReactNode) => {
  render(<ToastProvider>{screen}</ToastProvider>);
  await settle();
};
const text = () => document.body.textContent!;
const button = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('button')].findLast((el) => el.textContent === name || el.getAttribute('aria-label') === name)!;
const press = async (name: string) => {
  // 実際の操作と同じく、押す前にフォーカスが移る
  await act(async () => button(name).focus());
  await act(async () => button(name).click());
  await settle();
};
const type = (id: string, value: string) =>
  act(() => {
    const input = document.getElementById(id) as HTMLInputElement;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
const fail = () => Promise.reject(new Error('見本'));

const PEOPLE: Member[] = ['一', '二', '三'].map((name, index) => ({ id: String(index), name, email: 'a@example.com', status: '利用中', joined: '2026-01-01' }));

describe('ひな形', () => {
  it('目録とファイルが一致し、すべての画面を見本で試せる', () => {
    const files = readdirSync('src/templates').filter((name) => name.endsWith('Screen.tsx')).map((name) => name.replace('.tsx', ''));
    expect(TEMPLATES.map(({ file }) => file).sort()).toEqual(files.sort());
    expect(Object.keys(STATES)).toEqual(TEMPLATES.map(({ name }) => name));
  });

  it('推奨まで含めて、規則の指摘がない', () => {
    const files = readdirSync('src/templates').map((name) => ({ path: `src/templates/${name}`, text: readFileSync(`src/templates/${name}`, 'utf8') }));
    const tokens = { path: 'src/theme/tokens.css', text: readFileSync('src/theme/tokens.css', 'utf8') };
    expect(check({ files, tokens, theme: 'minimal', elements: false, isLibrary: (specifier) => specifier === '../components' })).toEqual([]);
  });

  it.each(Object.entries(STATES).flatMap(([name, states]) => states.map(({ label, screen }) => ({ name, label, screen }))))(
    '$name の「$label」は、部品の名前・見出し・主なボタンの数に問題がない',
    async ({ screen }) => {
      await show(screen);
      expect(document.querySelectorAll('h1')).toHaveLength(1);
      expect(inspect().filter(({ rule }) => rule !== 'target-size').map(({ rule, message }) => `${rule} ${message}`)).toEqual([]);
    },
  );
});

describe('ひな形の動き', () => {
  it('ログイン：送信するまで誤りを出さず、最初の誤りの欄へ移る。失敗は入力を残して知らせる', async () => {
    const signIn = vi.fn(fail);
    await show(<LoginScreen signIn={signIn} />);
    expect(document.querySelector('[aria-invalid="true"]')).toBeNull();
    await press('ログイン');
    expect(document.activeElement!.id).toBe('login-email');
    type('login-email', 'a@example.com');
    type('login-password', 'x');
    await press('ログイン');
    expect(signIn).toHaveBeenCalledExactlyOnceWith({ email: 'a@example.com', password: 'x' });
    expect(text()).toContain('ログインできませんでした');
    expect((document.getElementById('login-email') as HTMLInputElement).value).toBe('a@example.com');
  });

  it('一覧：外した行を、元の位置に戻せる', async () => {
    const remove = vi.fn(async () => {});
    const restore = vi.fn(async () => {});
    await show(<ListScreen load={async () => PEOPLE} remove={remove} restore={restore} />);
    const names = () => [...document.querySelectorAll('tbody a')].map((el) => el.textContent);
    await press('二 さんを外す');
    expect(names()).toEqual(['一', '三']);
    await press('元に戻す');
    expect(names()).toEqual(['一', '二', '三']);
    expect([remove.mock.calls.length, restore.mock.calls.length]).toEqual([1, 1]);
  });

  it('一覧：選んだ人をまとめて外せる。外せなかった人は選んだまま残し、元に戻すと並びも戻る', async () => {
    const remove = vi.fn(async ({ name }: Member) => {
      if (name === '二') throw new Error('見本');
    });
    await show(<ListScreen load={async () => PEOPLE} remove={remove} />);
    const names = () => [...document.querySelectorAll('tbody a')].map((el) => el.textContent);
    await act(async () => document.querySelector<HTMLInputElement>('thead input')!.click());
    await press('選んだ人を外す');
    expect(names()).toEqual(['二']);
    expect(text()).toContain('2 人を一覧から外しました');
    expect(text()).toContain('二 さんを外せませんでした');
    expect(text()).toContain('1 件を選択中');
    await press('元に戻す');
    expect(names()).toEqual(['一', '二', '三']);
  });

  it('一覧：外せなかったら行を残す。読み込みに失敗したら、やり直せる', async () => {
    const load = vi.fn<() => Promise<Member[]>>().mockRejectedValueOnce(new Error('見本')).mockResolvedValue(PEOPLE);
    await show(<ListScreen load={load} remove={fail} />);
    expect(text()).toContain('メンバーを読み込めませんでした');
    await press('もう一度読み込む');
    await press('二 さんを外す');
    expect(text()).toContain('二 さんを外せませんでした');
    expect(document.querySelectorAll('tbody a')).toHaveLength(3);
  });

  it('詳細：削除は確かめてから行い、失敗したら閉じずに知らせる', async () => {
    const remove = vi.fn(fail);
    await show(<DetailScreen remove={remove} />);
    await press('注文を削除');
    expect(remove).not.toHaveBeenCalled();
    await press('削除する');
    expect(remove).toHaveBeenCalledOnce();
    expect(text()).toContain('削除できませんでした');
  });

  it('入力と確認：誤りがあれば進まず、送信に失敗しても入力が残る', async () => {
    const submit = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error('見本')).mockResolvedValue();
    await show(<FormScreen submit={submit} />);
    // 2 か所の誤りは上部にまとめ、そこから欄へ移る
    await press('確認へ進む');
    expect(document.activeElement!.textContent).toContain('2 か所の誤り');
    await act(async () => document.activeElement!.querySelector('a')!.click());
    expect(document.activeElement!.id).toBe('request-title');
    type('request-title', '交通費の精算');
    await press('確認へ進む');
    expect(document.activeElement!.id).toBe('request-amount');
    type('request-amount', '1200');
    await press('確認へ進む');
    expect(document.activeElement!.getAttribute('aria-label')).toBe('確認');
    await press('申請する');
    expect(text()).toContain('申請できませんでした');
    await press('申請する');
    expect(submit).toHaveBeenLastCalledWith({ title: '交通費の精算', kind: '備品', amount: 1200, reason: '' });
    expect(text()).toContain('申請を受け付けました');
  });

  it('設定：切り替えに失敗したら、元の状態に戻す', async () => {
    await show(<SettingsScreen saveNotice={fail} />);
    await act(async () => [...document.querySelectorAll<HTMLElement>('[role="tab"]')].find((el) => el.textContent === '通知')!.click());
    const toggle = () => document.querySelector<HTMLInputElement>('[role="switch"]')!;
    const on = () => toggle().checked ?? toggle().getAttribute('aria-checked') === 'true';
    const before = on();
    await act(async () => toggle().click());
    await settle();
    expect(on()).toBe(before);
    expect(text()).toContain('通知の設定を変えられませんでした');
  });
});

it('使い分けの組は、説明と見本のある部品だけでできている', () => {
  for (const { components } of CHOICES) {
    for (const name of components) {
      expect(USAGE[name], name).toBeDefined();
      expect(ENTRIES.some((entry) => entry.name === name), name).toBe(true);
    }
  }
});
