import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DateRangePicker, TimeInput } from '../src/components';
import { rangePreset, type RangePresetName } from '../src/components/lib/date';
import { fitTime, parseTime, toMinutes } from '../src/components/lib/time';
import '../src/web-components';
import { $, $$, byText, click, mount, press, render, type } from './helpers';

const blur = (el: HTMLElement) => act(() => el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })));
const range = (name: RangePresetName, now: string, fiscal?: number) => {
  const { start, end } = rangePreset(name, fiscal, now);
  return [start, end];
};

describe('よく使う期間', () => {
  it('月末とうるう年を正しく求める', () => {
    expect(range('this-month', '2028-02-10')).toEqual(['2028-02-01', '2028-02-29']);
    expect(range('last-month', '2027-03-31')).toEqual(['2027-02-01', '2027-02-28']);
    expect(range('last-month', '2027-01-15')).toEqual(['2026-12-01', '2026-12-31']);
    expect(range('last-7-days', '2028-03-03')).toEqual(['2028-02-26', '2028-03-03']);
  });

  it('年度の始まりの前後で、年度が切り替わる', () => {
    expect(range('this-fiscal-year', '2027-03-31')).toEqual(['2026-04-01', '2027-03-31']);
    expect(range('this-fiscal-year', '2027-04-01')).toEqual(['2027-04-01', '2028-03-31']);
    expect(range('last-fiscal-year', '2027-04-01')).toEqual(['2026-04-01', '2027-03-31']);
    expect(range('this-fiscal-year', '2027-01-03', 1)).toEqual(['2027-01-01', '2027-12-31']);
    expect(range('this-fiscal-year', '2028-02-29', 3)).toEqual(['2027-03-01', '2028-02-29']);
  });
});

describe('時刻の読み取り', () => {
  it.each([
    ['9:30', '09:30'], ['０９：３０', '09:30'], ['930', '09:30'], ['1730', '17:30'], ['9', '09:00'], ['9時', '09:00'], ['9時半', '09:30'], ['9時5分', '09:05'],
    ['午後3時', '15:00'], ['午前12時', '00:00'], ['午後 12:15', '12:15'], ['3:00 PM', '15:00'], ['23:59', '23:59'],
  ])('%s → %s', (text, expected) => expect(parseTime(text)).toBe(expected));

  it.each(['24:00', '9:60', '9:5', '午後13時', 'あさ', '9時半20', '12345', ''])('「%s」は読まない', (text) => expect(parseTime(text)).toBeUndefined());

  it('翌日の時刻は、認めたときだけ読む', () => {
    expect(parseTime('25:00', true)).toBe('25:00');
    expect(parseTime('2530', true)).toBe('25:30');
    expect(parseTime('48:00', true)).toBeUndefined();
  });

  it('近い刻みにそろえ、範囲に収める', () => {
    const limits = { min: '09:10', max: '18:00', step: 15, over24: false };
    expect(fitTime(toMinutes('09:20'), limits)).toBe('09:25');
    expect(fitTime(toMinutes('08:00'), limits)).toBe('09:10');
    expect(fitTime(toMinutes('23:00'), limits)).toBe('17:55');
    expect(fitTime(toMinutes('23:59'), { step: 30, over24: false })).toBe('23:30');
  });
});

/** React 版と Web Components 版を、同じ手順で確かめる。 */
const pickers = {
  React: (props: { start?: string; end?: string; blocked?: string } = {}) => {
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <DateRangePicker label="期間" startName="from" endName="to" defaultValue={{ start: props.start ?? '', end: props.end ?? '' }} presets={['this-month', { label: '初夏', start: '2026-05-01', end: '2026-06-30' }]} max="2026-06-15" isDisabled={(date) => date === props.blocked} onValueChange={onChange} />
      </form>,
    );
    return { root: container as ParentNode, last: () => onChange.mock.lastCall?.[0], data: () => Object.fromEntries(new FormData($('form', container))) };
  },
  'Web Components': (props: { start?: string; end?: string; blocked?: string } = {}) => {
    const host = mount<HTMLElementTagNameMap['tl-date-range-picker']>(
      `<tl-date-range-picker label="期間" start-name="from" end-name="to" start="${props.start ?? ''}" end="${props.end ?? ''}" max="2026-06-15" blocked-dates='["${props.blocked}"]' presets='["this-month",{"label":"初夏","start":"2026-05-01","end":"2026-06-30"}]'></tl-date-range-picker>`,
    );
    const spy = vi.fn();
    const sent = vi.fn();
    (host as any).internals = { setFormValue: sent, setValidity: vi.fn() };
    host.addEventListener('tl-change', (event) => spy((event as CustomEvent).detail));
    return { root: host.shadowRoot as ParentNode, last: () => spy.mock.lastCall?.[0], data: () => Object.fromEntries(sent.mock.lastCall?.[0] ?? []) };
  },
};

describe.each(Object.entries(pickers))('期間の入力（%s）', (_, create) => {
  const inputs = (root: ParentNode) => $$<HTMLInputElement>('input[type="text"]', root);
  const calendar = (root: ParentNode) => root.querySelector('tl-calendar')?.shadowRoot ?? root;
  const day = (root: ParentNode, name: string) => $(`[aria-label*="${name}"]`, calendar(root));
  const key = (root: ParentNode, name: string) => act(() => $('[tabindex="0"]', calendar(root)).dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true })));

  it('打った日付を読み、フォームの値にする', () => {
    const { root, last, data } = create();
    const [start, end] = inputs(root);
    type(start!, '令和8年4月1日');
    blur(start!);
    act(() => void start!.dispatchEvent(new FocusEvent('blur')));
    expect(last()).toEqual({ start: '2026-04-01', end: '' });
    type(end!, '20260430');
    blur(end!);
    act(() => void end!.dispatchEvent(new FocusEvent('blur')));
    expect(last()).toEqual({ start: '2026-04-01', end: '2026-04-30' });
    expect(data()).toEqual({ from: '2026-04-01', to: '2026-04-30' });
  });

  it('前後が逆になったら、今入れたほうを残して、もう一方を空にする', () => {
    const { root, last } = create({ start: '2026-04-10', end: '2026-04-20' });
    const start = inputs(root)[0]!;
    type(start, '2026/5/1');
    blur(start);
    act(() => void start.dispatchEvent(new FocusEvent('blur')));
    expect(last()).toEqual({ start: '2026-05-01', end: '' });
  });

  it('キーボードだけで期間を選べる。先に遅い日を選んでもよい', () => {
    const { root, last } = create({ start: '2026-04-10', end: '2026-04-20' });
    click($('[aria-label="カレンダーを開く"]', root));
    click(day(root, '4月10日'));
    expect(last()).toBeUndefined();
    expect($('[role="status"]', root).textContent).toContain('終了日');
    key(root, 'ArrowUp');
    expect($$('[data-inside]', calendar(root))).toHaveLength(8);
    click($('[tabindex="0"]', calendar(root)));
    expect(last()).toEqual({ start: '2026-04-03', end: '2026-04-10' });
    expect(root.querySelector('[role="dialog"]')).toBeNull();
  });

  it('同じ日を 2 回選ぶと、1 日だけの期間になる', () => {
    const { root, last } = create({ start: '2026-04-10', end: '2026-04-20' });
    click($('[aria-label="カレンダーを開く"]', root));
    click(day(root, '4月10日'));
    click(day(root, '4月10日'));
    expect(last()).toEqual({ start: '2026-04-10', end: '2026-04-10' });
  });

  it('選べない日は両端にできないが、途中に含められる', () => {
    const { root, last } = create({ start: '2026-04-01', end: '2026-04-02', blocked: '2026-04-29' });
    click($('[aria-label="カレンダーを開く"]', root));
    click(day(root, '4月29日'));
    expect($('[role="status"]', root).textContent).toContain('開始日');
    click(day(root, '4月28日'));
    click(day(root, '4月30日'));
    expect(last()).toEqual({ start: '2026-04-28', end: '2026-04-30' });
  });

  it('候補は、選べる範囲に切り詰める', () => {
    const { root, last } = create();
    click($('[aria-label="カレンダーを開く"]', root));
    click(byText('button', '初夏', root));
    expect(last()).toEqual({ start: '2026-05-01', end: '2026-06-15' });
  });
});

describe('TimeInput', () => {
  it('打った時刻を整え、読めない文字は元に戻す', () => {
    const onChange = vi.fn();
    const { container } = render(<form><TimeInput label="始業" name="start" defaultValue="09:00" step={15} onValueChange={onChange} /></form>);
    const input = $<HTMLInputElement>('[role="spinbutton"]');
    type(input, '９時２０分');
    blur(input);
    expect(onChange).toHaveBeenCalledWith('09:15');
    type(input, 'あさ');
    blur(input);
    expect(input.value).toBe('09:15');
    act(() => input.focus());
    press('ArrowUp');
    press('PageUp');
    expect(Object.fromEntries(new FormData($('form', container)))).toEqual({ start: '10:30' });
    expect(input.getAttribute('aria-valuetext')).toBe('10時30分');
  });

  it('Web Components 版も、同じ結果になる', () => {
    const host = mount<HTMLElementTagNameMap['tl-time-input']>('<tl-time-input label="終業" step="15" over24></tl-time-input>');
    const input = $<HTMLInputElement>('input', host.shadowRoot!);
    input.value = '2520';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('blur'));
    expect(host.value).toBe('25:15');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', bubbles: true }));
    expect(host.value).toBe('24:15');
  });
});
