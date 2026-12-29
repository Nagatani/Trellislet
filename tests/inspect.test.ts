import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GUIDELINES, inspect, nameOf, SCREEN_RULES } from '../src/guidelines/inspect';
import { startInspector } from '../src/guidelines/inspector';

/** jsdom は配置を計算しないので、`data-box="左,上,幅,高さ"` を大きさとして返す。 */
beforeEach(() => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const [x = 0, y = 0, width = 100, height = 48] = (this.getAttribute('data-box') ?? '').split(',').filter(Boolean).map(Number);
    return new DOMRect(x, y, width, height);
  });
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const run = (html: string, guideline?: keyof typeof GUIDELINES) => {
  document.body.innerHTML = html;
  return inspect(guideline ? { guideline } : {});
};
const ids = (html: string, guideline?: keyof typeof GUIDELINES) => run(html, guideline).map(({ rule }) => rule);

describe('押せる範囲', () => {
  const small = (x: number, name: string) => `<button data-box="${x},0,16,16">${name}</button>`;

  it('24px に足りず、隣に近いものは必須。離れていれば WCAG では問題にしない', () => {
    expect(run(small(0, 'a') + small(18, 'b')).map(({ rule, level }) => [rule, level])).toEqual([['target-size', 'error'], ['target-size', 'error']]);
    expect(ids(small(0, 'a') + small(40, 'b'))).toEqual([]);
  });

  it('選んだ基準の大きさに足りないものは推奨', () => {
    const button = '<button data-box="0,0,80,44">保存</button>';
    expect(ids(button, 'apple')).toEqual([]);
    expect(run(button, 'google')).toMatchObject([{ rule: 'target-size', level: 'warn', message: expect.stringContaining('80×44px') }]);
  });

  it('横に並んだラベルは範囲に含め、上に置いたラベルは含めない', () => {
    expect(ids('<input id="a" type="checkbox" data-box="0,10,18,18"><label for="a" data-box="18,0,90,48">同意</label>', 'google')).toEqual([]);
    expect(ids('<label for="b" data-box="0,0,90,20">名前</label><input id="b" data-box="0,20,200,36">', 'google')).toEqual(['target-size']);
  });

  it('文章の中のリンクと、使えない部品は対象外', () => {
    expect(ids('<p>詳しくは<a href="#" data-box="0,0,40,18">規約</a>へ</p>', 'google')).toEqual([]);
    expect(ids('<button disabled data-box="0,0,10,10"></button><button aria-disabled="true"></button>')).toEqual([]);
  });
});

describe('名前・見出し・主なボタン・色', () => {
  it('名前のない部品を見つける。Shadow DOM の中とスロットも見る', () => {
    expect(ids('<button><svg></svg></button><input placeholder="名前">')).toEqual(['control-name', 'control-name']);
    expect(ids('<button aria-label="閉じる"></button><button><img alt="検索" src="a"></button><label>名前<input></label>')).toEqual([]);
    document.body.innerHTML = '<x-a>保存</x-a>';
    const host = document.querySelector('x-a')!;
    host.attachShadow({ mode: 'open' }).innerHTML = '<button><slot></slot></button><button id="empty"></button>';
    expect(nameOf(host.shadowRoot!.querySelector('button')!)).toBe('保存');
    expect(inspect().map(({ element }) => element.id)).toEqual(['empty']);
  });

  it('見出しの飛びは、ダイアログの中を別に数える', () => {
    expect(ids('<h1>a</h1><h2>b</h2><h3>c</h3><h2>d</h2><div role="dialog"><h2>e</h2></div>')).toEqual([]);
    expect(ids('<h1>a</h1><h3>b</h3>')).toEqual(['heading-order']);
  });

  it('同じまとまりに主なボタンが 2 つあると知らせる', () => {
    const primary = (name: string) => `<button data-variant="primary">${name}</button>`;
    expect(ids(`<form>${primary('保存')}</form><form>${primary('送信')}</form>`)).toEqual([]);
    expect(run(`<form>${primary('保存')}${primary('送信')}</form>`)[0]!.message).toBe('「保存」のほかに、「送信」も主なボタンです。');
  });

  it('文字と背景の比を、外側の背景までたどって計算する', () => {
    const text = (color: string, style = '') => `<div style="background-color: rgb(0, 0, 0)"><p style="color: ${color}; ${style}">文字</p></div>`;
    expect(ids(text('rgb(255, 255, 255)'))).toEqual([]);
    expect(run(text('rgb(80, 80, 80)'))[0]!.message).toContain('基準 4.5:1');
    expect(ids(text('rgb(110, 110, 110)', 'font-size: 30px'))).toEqual([]);
    expect(ids(`<div style="background-image: url(a.png)">${'<p style="color: rgb(255, 255, 255)">文字</p>'}</div>`)).toEqual([]);
  });

  it('理由のある除外だけが、内側まで効く', () => {
    expect(ids('<div data-letforge-ignore="control-name: 見本; heading-order: 見本"><button></button></div>')).toEqual([]);
    expect(ids('<div data-letforge-ignore="control-name"><button></button></div>')).toEqual(['control-name']);
  });
});

describe('パネル', () => {
  it('件数を示し、基準を変えると調べ直して、選択を覚える', () => {
    document.body.innerHTML = '<button data-box="0,0,80,36">保存</button>';
    const inspector = startInspector();
    expect(startInspector()).toBe(inspector);
    const shadow = document.querySelector('letforge-inspector')!.shadowRoot!;
    expect(shadow.querySelector('.count')!.textContent).toBe('0');
    const select = shadow.querySelector('select')!;
    select.value = 'google';
    select.dispatchEvent(new Event('change'));
    expect(shadow.querySelector('.count')!.textContent).toBe('1');
    inspector.stop();
    expect(document.querySelector('letforge-inspector')).toBeNull();
    startInspector({ guideline: 'wcag' });
    expect(document.querySelector('letforge-inspector')!.shadowRoot!.querySelector('select')!.value).toBe('google');
    startInspector().stop();
  });

  it('画面が変わると、自動で調べ直す', async () => {
    const inspector = startInspector();
    const count = document.querySelector('letforge-inspector')!.shadowRoot!.querySelector('.count')!;
    document.body.append(document.createElement('button'));
    await vi.waitFor(() => expect(count.textContent).toBe('1'), 2000);
    inspector.stop();
  });

  it('すべての規則に、理由と根拠がある', () => {
    for (const rule of Object.values(SCREEN_RULES)) expect(rule).toMatchObject({ why: expect.any(String), ref: { url: expect.stringMatching(/^https:/) } });
  });
});

describe('data-density', () => {
  const css = readFileSync('src/theme/tokens.css', 'utf8');
  it('touch と、指で操作する端末の auto は、同じ大きさにする', () => {
    expect([...css.matchAll(/--tl-target: ([^;]+);/g)].map(([, value]) => value)).toEqual(['1.5rem', '3rem', '3rem']);
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*:where\(\[data-density='auto'\]\)/);
  });
});
