import { useState } from 'react';
import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { USAGE, tagName } from '../src/guidelines/usage';
import { TEMPLATES } from '../src/templates/catalog';
import { AddressFields, EMPTY_ADDRESS, type Address, type AddressHint } from '../src/templates/AddressFields';
import { validateBirthDate } from '../src/templates/BirthDateField';
import { validateCompany } from '../src/templates/CompanyFields';
import {
  formatDate, readAccountName, readCorporateNumber, readDate, readEmail, readKana, readNumber, readPhone, readPostalCode, readPrefecture,
} from '../src/templates/formats';
import { PATTERNS } from '../src/templates/patterns';
import { $, $$, byText, click, mount, render, type } from './helpers';
import '../src/web-components';

describe('文字の読み取り', () => {
  const READERS: Record<string, (text: string) => string | undefined> = {
    'name-fields': readKana, 'phone-field': readPhone, 'email-field': readEmail, 'birth-date-field': readDate, 'company-fields': readCorporateNumber,
    'address-fields': (text) => readPostalCode(text) ?? readPrefecture(text),
    'bank-account-fields': (text) => readNumber(text, 7, { pad: true }) ?? readAccountName(text),
  };
  it.each(PATTERNS.flatMap(({ name, accepts }) => accepts.map(([text, value]) => [name, text, value] as const)))('%s：説明に書いた「%s」を「%s」と読み取る', (name, text, value) => {
    expect(READERS[name]!(text)).toBe(value);
  });

  it.each(['-', '－', '‐', '‑', '–', '—', '−', 'ー', 'ｰ', ' ', '　', ''])('区切りが「%s」でも読み取る', (mark) => {
    expect(readPostalCode(`100${mark}0001`)).toBe('1000001');
    expect(readPhone(`０３${mark}１２３４${mark}５６７８`)).toBe('0312345678');
    expect(readCorporateNumber(`8${mark}7001${mark}1000${mark}5901`)).toBe('8700110005901');
  });

  it('桁や形が違うものは読み取らない', () => {
    expect([readPostalCode('100-000'), readPhone('1234-5678'), readPhone('+81 3-1234-5678'), readEmail('name@example'), readKana('山田'), readNumber('12345678', 7, { pad: true })])
      .toEqual([undefined, undefined, '0312345678', undefined, undefined, undefined]);
    expect([readDate('1990/2/30'), readDate('90/4/1'), readDate('令和元年5月1日'), readDate('大正15年12月24日'), readDate('1990-04-01')]).toEqual([undefined, undefined, '2019-05-01', '1926-12-24', '1990-04-01']);
    expect(readPrefecture('京都')).toBe('京都府');
    expect([readPrefecture('北海'), readPrefecture('東')]).toEqual([undefined, undefined]);
  });

  it('法人番号は、どの 1 桁を打ち間違えても見分ける', () => {
    const number = '8700110005901';
    for (let index = 0; index < 13; index++) {
      for (let digit = 0; digit < 10; digit++) {
        const typed = `${number.slice(0, index)}${digit}${number.slice(index + 1)}`;
        // 0 と 9 の違いは、9 で割る計算なので見分けられない
        const same = typed === number || (index > 0 && Math.abs(Number(number[index]) - digit) === 9);
        expect(readCorporateNumber(typed) !== undefined, typed).toBe(same);
      }
    }
    expect(validateCompany({ name: 'みほん', number: '' })['company-number']).toBeUndefined();
  });

  it('生年月日は、読み取った日付を西暦と和暦で見せ、未来の日を受け取らない', () => {
    expect(formatDate('1989-01-07')).toBe('1989年1月7日（昭和64年）');
    expect(validateBirthDate('2999-01-01')['birth-date']).toContain('今日までの日付');
    expect(validateBirthDate('H2.4.1')['birth-date']).toBeUndefined();
  });
});

describe('住所の検索', () => {
  const open = (lookup: (code: string) => Promise<readonly AddressHint[]>, initial: Partial<Address> = {}) => {
    let current: Address = { ...EMPTY_ADDRESS, postalCode: '１００-０００１', ...initial };
    function Form() {
      const [value, setValue] = useState(current);
      current = value;
      return <AddressFields value={value} onValueChange={setValue} lookup={lookup} />;
    }
    const { container } = render(<Form />);
    return { container, value: () => current, search: () => act(async () => click(byText('button', '郵便番号から住所を入れる', container))), status: () => $('[role="status"]', container).textContent };
  };
  const hint = (town: string) => ({ prefecture: '東京都', city: '千代田区', town });

  it('見つかった住所を入れて番地の欄へ移る。書いてある番地は消さない', async () => {
    const lookup = vi.fn(async () => [hint('千代田')]);
    const first = open(lookup);
    await first.search();
    expect(lookup).toHaveBeenCalledExactlyOnceWith('1000001');
    expect(first.value()).toMatchObject({ prefecture: '東京都', city: '千代田区', street: '千代田' });
    expect(document.activeElement!.id).toBe('address-street');
    const second = open(lookup, { street: '丸の内 1-1' });
    await second.search();
    expect(second.value().street).toBe('丸の内 1-1');
  });

  it('町名が 2 つ以上なら選んでもらい、見つからないときと失敗は知らせる', async () => {
    const many = open(async () => [hint('甲'), hint('乙')]);
    await many.search();
    click($$('input[type=radio]', many.container)[1]!);
    expect(many.value().street).toBe('乙');
    const none = open(async () => []);
    await none.search();
    expect(none.status()).toContain('見つかりませんでした');
    const failed = open(() => Promise.reject(new Error('見本')));
    await failed.search();
    expect(failed.status()).toContain('探せませんでした');
  });

  it('探している間に打った内容を消さず、郵便番号が変わったら結果を使わない', async () => {
    let finish!: (hints: AddressHint[]) => void;
    const slow = () => new Promise<AddressHint[]>((resolve) => (finish = resolve));
    const first = open(slow);
    await first.search();
    type($<HTMLInputElement>('#address-building', first.container), '101 号室');
    await act(async () => finish([hint('千代田')]));
    expect(first.value()).toMatchObject({ building: '101 号室', city: '千代田区' });
    const second = open(slow);
    await second.search();
    type($<HTMLInputElement>('#address-postal-code', second.container), '150-0001');
    await act(async () => finish([hint('千代田')]));
    expect(second.value().city).toBe('');
  });
});

it('型の説明が目録とそろい、Web Components の見本が実在する要素で書かれている', () => {
  expect(PATTERNS.map(({ name }) => name)).toEqual(TEMPLATES.filter(({ kind }) => kind === 'fields').map(({ name }) => name));
  const tags = new Set(Object.keys(USAGE).map(tagName));
  for (const { html } of PATTERNS) {
    const host = mount<HTMLElement>(html);
    for (const el of [host, ...host.querySelectorAll('*')]) if (el.localName.includes('-')) expect(tags).toContain(el.localName);
  }
  const input = mount<HTMLElement>('<tl-input label="電話番号" autocomplete="tel" inputmode="tel"></tl-input>').shadowRoot!.querySelector('input')!;
  expect([input.autocomplete, input.getAttribute('inputmode')]).toEqual(['tel', 'tel']);
});
