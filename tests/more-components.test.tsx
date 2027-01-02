import { act, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  ApprovalStamps, Breadcrumb, Calendar, Checkbox, ClauseList, Combobox, ConfirmDialog, DatePicker, ErrorSummary, FileUpload, formatBytes,
  IconSetProvider, LedgerTable, Menu, NumberInput, parseDate, parseNumber, PinInput, Popover, RadioGroup, SegmentedControl, SideNav, Stepper, TagInput, TextInput, TreeView,
} from '../src/components';
import { retroIcons } from '../src/components/icon-sets/retro';
import { addMonths, monthGrid, parseIso } from '../src/components/lib/date';
import { setIcons, type TlBanner, type TlCheckbox, type TlKbd, type TlStat, type TlStepper } from '../src/web-components';
import { retroIcons as retroElementIcons } from '../src/web-components/icon-sets/retro';
import { $, $$, byText, click, mount, press, render, type } from './helpers';

const blur = (el: HTMLElement) => act(() => el.dispatchEvent(new FocusEvent('focusout', { bubbles: true })));
const focus = (el: HTMLElement) => act(() => el.focus());

describe('NumberInput', () => {
  it('全角や桁区切りを読み、数でないものを退ける', () => {
    expect(parseNumber('１２，３００')).toBe(12300);
    expect(parseNumber('−5')).toBe(-5);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('12円')).toBeUndefined();
  });

  it('確定時に範囲へ収めて桁を区切り、送信する値には区切りを入れない', () => {
    const onChange = vi.fn();
    render(<NumberInput label="金額" name="amount" max={5000} onValueChange={onChange} />);
    const input = $<HTMLInputElement>('[role="spinbutton"]');
    type(input, '9999');
    expect(onChange).not.toHaveBeenCalled();
    blur(input);
    expect(onChange).toHaveBeenLastCalledWith(5000);
    expect(input.value).toBe('5,000');
    expect($<HTMLInputElement>('input[name="amount"]').value).toBe('5000');
    type(input, 'abc');
    blur(input);
    expect(input.value).toBe('5,000');
  });

  it('小数の刻みで誤差を出さない', () => {
    const onChange = vi.fn();
    render(<NumberInput aria-label="率" step={0.1} defaultValue={0.2} onValueChange={onChange} />);
    press('ArrowUp', {}, $('[role="spinbutton"]'));
    expect(onChange).toHaveBeenLastCalledWith(0.3);
  });
});

describe('Combobox', () => {
  const options = [
    { value: 'a', label: '総務部', keywords: 'そうむぶ' },
    { value: 'b', label: '経理部', keywords: 'けいりぶ' },
    { value: 'c', label: 'ＩＴ推進室', disabled: true },
  ];
  it('かなの違いを区別せずに絞り込み、Enter で決める', () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="部署" options={options} onValueChange={onChange} />);
    const input = $<HTMLInputElement>('[role="combobox"]');
    type(input, 'ケイリ');
    expect($$('[role="option"]').map((el) => el.textContent)).toEqual(['経理部']);
    press('Enter', {}, input);
    expect(onChange).toHaveBeenCalledWith('b');
    expect(input.value).toBe('経理部');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('候補の一覧にも大きさを伝える', () => {
    render(<Combobox aria-label="部署" options={options} size="sm" />);
    type($<HTMLInputElement>('[role="combobox"]'), 'ケイリ');
    expect($('[role="listbox"]').dataset.size).toBe('sm');
  });

  it('選べない候補は選ばず、一致しなければその旨を出す', () => {
    const onChange = vi.fn();
    render(<Combobox aria-label="部署" options={options} onValueChange={onChange} />);
    const input = $<HTMLInputElement>('[role="combobox"]');
    type(input, 'it');
    press('Enter', {}, input);
    expect(onChange).not.toHaveBeenCalled();
    type(input, 'zzz');
    expect($('[role="listbox"]').textContent).toBe('一致する候補がありません');
  });
});

describe('日付', () => {
  it('和暦を含む書き方を読み取り、ない日付を退ける', () => {
    for (const text of ['2026/4/1', '20260401', '2026年4月1日', '令和8年4月1日', 'R8.4.1', '２０２６－０４－０１']) {
      expect(parseDate(text), text).toBe('2026-04-01');
    }
    expect(parseDate('令和元年5月1日')).toBe('2019-05-01');
    expect(parseDate('2026/2/30')).toBeUndefined();
    expect(parseDate('8/4/1')).toBeUndefined();
    expect(parseIso('2026-02-30')).toBeUndefined();
  });

  it('月末をまたいでも月がずれない', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
    expect(monthGrid('2026-04-15', 0)[0]![0]).toBe('2026-03-29');
    expect(monthGrid('2026-04-15', 1)[0]![0]).toBe('2026-03-30');
  });

  it('Calendar は矢印で移動し、選べない日を選ばない', () => {
    const onChange = vi.fn();
    render(<Calendar defaultValue="2026-04-30" onValueChange={onChange} isDisabled={(date) => date === '2026-05-02'} />);
    focus($('[tabindex="0"]'));
    press('ArrowRight');
    expect(document.activeElement?.getAttribute('aria-label')).toContain('5月1日');
    press('ArrowRight');
    click(document.activeElement as HTMLElement);
    expect(onChange).not.toHaveBeenCalled();
    press('ArrowLeft');
    click(document.activeElement as HTMLElement);
    expect(onChange).toHaveBeenCalledWith('2026-05-01');
  });

  it('DatePicker は読めない入力を元に戻し、カレンダーで選ぶと閉じる', () => {
    const onChange = vi.fn();
    render(<DatePicker label="希望日" defaultValue="2026-04-01" min="2026-04-01" onValueChange={onChange} />);
    const input = $<HTMLInputElement>('input[type="text"]');
    type(input, 'あした');
    blur(input);
    type(input, '2026/3/1');
    blur(input);
    expect(input.value).toBe('2026/04/01');
    expect(onChange).not.toHaveBeenCalled();
    click($('[aria-label="カレンダーを開く"]'));
    click(byText('[role="dialog"] td button', '20'));
    expect(onChange).toHaveBeenCalledWith('2026-04-20');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('カレンダーを開く');
  });
});

describe('そのほかの入力', () => {
  it('TagInput は区切って加え、重複を入れず、Backspace で消す', () => {
    const onChange = vi.fn();
    render(<TagInput aria-label="宛先" defaultValue={['甲']} max={3} onValueChange={onChange} />);
    const input = $<HTMLInputElement>('input');
    type(input, '甲、乙、丙、丁');
    expect(onChange).toHaveBeenLastCalledWith(['甲', '乙', '丙']);
    press('Backspace', {}, input);
    expect(onChange).toHaveBeenLastCalledWith(['甲', '乙']);
  });

  it('PinInput は全角の数字を受け、埋まったら知らせる', () => {
    const onComplete = vi.fn();
    render(<PinInput label="確認コード" length={4} onComplete={onComplete} />);
    type($$<HTMLInputElement>('input')[0]!, '１2-3');
    expect($$<HTMLInputElement>('input').map((el) => el.value)).toEqual(['1', '2', '3', '']);
    type($$<HTMLInputElement>('input')[3]!, '4');
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('FileUpload は種類と大きさを確かめる', () => {
    const onChange = vi.fn();
    const onReject = vi.fn();
    render(<FileUpload label="添付" accept=".pdf" maxSize={4} multiple onValueChange={onChange} onReject={onReject} />);
    const input = $<HTMLInputElement>('input[type="file"]');
    const [ok, big, other] = [new File(['1'], 'a.PDF'), new File(['12345'], 'b.pdf'), new File(['1'], 'c.txt')];
    Object.defineProperty(input, 'files', { value: [ok, big, other], configurable: true });
    Object.defineProperty(input, 'value', { value: '', writable: true });
    act(() => input.dispatchEvent(new Event('change', { bubbles: true })));
    expect(onChange).toHaveBeenCalledWith([ok]);
    expect(onReject).toHaveBeenCalledWith([{ file: big, reason: 'size' }, { file: other, reason: 'type' }]);
    expect([formatBytes(0), formatBytes(1536), formatBytes(5 * 1024 ** 2)]).toEqual(['0 B', '1.5 KB', '5.0 MB']);
  });

  it('SegmentedControl は 1 つだけ選ぶ', () => {
    const onChange = vi.fn();
    render(<SegmentedControl label="期間" options={[{ value: 'm', label: '月' }, { value: 'y', label: '年' }]} onValueChange={onChange} />);
    click($$<HTMLInputElement>('input')[1]!);
    expect(onChange).toHaveBeenCalledWith('y');
    expect($$<HTMLInputElement>('input').map((el) => el.checked)).toEqual([false, true]);
  });
});

describe('開閉する部品', () => {
  it('Menu は矢印と文字で移動し、選ぶと閉じてボタンに戻る', () => {
    const onSelect = vi.fn();
    render(<Menu label="操作" onSelect={onSelect} items={[{ id: 'copy', label: 'Copy' }, { id: 'no', label: 'None', disabled: true }, { id: 'print', label: 'Print' }]} />);
    const trigger = $('button');
    focus(trigger);
    press('ArrowDown');
    expect(document.activeElement?.textContent).toBe('Copy');
    press('ArrowDown');
    expect(document.activeElement?.textContent).toBe('Print');
    press('c');
    expect(document.activeElement?.textContent).toBe('Copy');
    click(document.activeElement as HTMLElement);
    expect(onSelect).toHaveBeenCalledWith('copy');
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('Popover は Esc と外側を押したときに閉じる', () => {
    render(<Popover label="絞り込み" title="条件"><button type="button">中</button></Popover>);
    const trigger = $('button');
    click(trigger);
    expect(document.activeElement?.textContent).toBe('中');
    press('Escape');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    click(trigger);
    act(() => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('ConfirmDialog は合言葉を待ち、失敗したら開いたままにする', async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(undefined);
    const onClose = vi.fn();
    render(<ConfirmDialog open title="削除しますか" confirmText="削除" confirmLabel="実行" variant="danger" onClose={onClose} onConfirm={onConfirm} />);
    const run = byText('button', '実行') as HTMLButtonElement;
    expect(run.disabled).toBe(true);
    type($<HTMLInputElement>('input'), '削除');
    await act(async () => run.click());
    expect(onClose).not.toHaveBeenCalled();
    expect($('[role="alert"]').textContent).toContain('処理できませんでした');
    await act(async () => run.click());
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('案内と一覧', () => {
  it('Breadcrumb は間をまとめ、押すと広げる', () => {
    render(<Breadcrumb maxItems={3} items={['A', 'B', 'C', 'D', 'E'].map((label) => ({ label, href: '#' }))} />);
    const labels = () => $$('li').map((el) => $('a, button, span:not([aria-hidden])', el).textContent);
    expect(labels()).toEqual(['A', '', 'E']);
    click($('[aria-label="省略した階層を表示"]'));
    expect(labels()).toEqual(['A', 'B', 'C', 'D', 'E']);
    expect($('[aria-current="page"]').textContent).toBe('E');
  });

  it('Stepper は状態を読み上げ、済んだ段階だけ押せる', () => {
    const onStep = vi.fn();
    render(<Stepper current={1} onStepClick={onStep} steps={[{ id: 'a', label: '入力' }, { id: 'b', label: '確認' }, { id: 'c', label: '完了' }]} />);
    expect($$('button')).toHaveLength(1);
    click($('button'));
    expect(onStep).toHaveBeenCalledWith(0);
    expect($('[aria-current="step"]').textContent).toContain('確認（現在）');
  });

  it('TreeView は矢印で開閉し、親子を行き来する', () => {
    const onChange = vi.fn();
    render(<TreeView label="文書" onValueChange={onChange} nodes={[{ id: 'p', label: '親', children: [{ id: 'c', label: '子' }] }, { id: 'q', label: '次' }]} />);
    focus($('[role="treeitem"]'));
    press('ArrowRight');
    press('ArrowRight');
    expect(document.activeElement?.textContent).toBe('子');
    press('Enter');
    expect(onChange).toHaveBeenCalledWith('c');
    press('ArrowLeft');
    expect(document.activeElement?.textContent).toBe('親');
    press('ArrowLeft');
    expect($$('[role="treeitem"]')).toHaveLength(2);
  });

  it('SideNav は畳んでも項目の名前が残る', () => {
    render(<SideNav collapsed defaultValue="a" groups={[{ items: [{ id: 'a', label: 'ホーム' }, { id: 'b', label: '設定' }] }]} />);
    click($$('button')[1]!);
    expect($('[aria-current="page"]').textContent).toBe('設定');
  });
});

describe('帳票', () => {
  it('LedgerTable は行番号・空行・合計を置く', () => {
    render(
      <LedgerTable caption="明細" numbered minRows={3} rows={[{ n: 'A', v: 1 }]} rowKey={(row) => row.n}
        columns={[{ id: 'n', header: '品名', cell: (row) => row.n }, { id: 'v', header: '金額', align: 'number', cell: (row) => row.v }]}
        totals={[{ label: '合計', value: '1', strong: true }]} />,
    );
    expect($$('tbody tr')).toHaveLength(3);
    expect($$('tbody tr[aria-hidden="true"]')).toHaveLength(2);
    expect($('tfoot th').getAttribute('colspan')).toBe('2');
  });

  it('ApprovalStamps は印の内容を文字でも伝える', () => {
    render(<ApprovalStamps slots={[{ id: 'a', role: '部長', name: '高橋', date: '26.4.2' }, { id: 'b', role: '社長' }]} />);
    const [done, waiting] = $$('li');
    expect($('span:not([aria-hidden]) > span:not([aria-hidden])', done).textContent).toContain('承認 高橋 26.4.2');
    expect(waiting!.textContent).toBe('社長未承認');
  });

  it('ClauseList は条・項・号の番号を付ける', () => {
    render(<ClauseList start={3} clauses={[{ id: 'x', title: '目的', paragraphs: [{ text: '一', items: ['い'] }, { text: '二' }] }]} />);
    expect($('h3').textContent).toBe('第3条（目的）');
    expect($('section').textContent).toContain('1一(1)い2二');
  });
});

describe('アイコンの差し替え', () => {
  it('React：内側の部品だけが変わり、外すと元に戻る', () => {
    function Demo() {
      const [on, setOn] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOn(false)}>戻す</button>
          <IconSetProvider icons={on ? retroIcons : undefined}><Checkbox label="内" defaultChecked /></IconSetProvider>
          <Checkbox label="外" defaultChecked />
        </>
      );
    }
    render(<Demo />);
    const icons = () => $$('input').map((input) => $('svg', input.parentElement!).getAttribute('fill'));
    expect(icons()).toEqual(['currentColor', 'none']);
    click(byText('button', '戻す'));
    expect(icons()).toEqual(['none', 'none']);
  });

  it('Web Components：表示中と、後から作った要素の両方に効き、戻せる', () => {
    const check = mount<TlCheckbox>('<tl-checkbox checked>同意</tl-checkbox>');
    const fill = (el: HTMLElement) => el.shadowRoot!.querySelector('svg[data-icon]')!.getAttribute('fill');
    const before = check.shadowRoot!.innerHTML;
    setIcons(retroElementIcons);
    const banner = mount<TlBanner>('<tl-banner>お知らせ</tl-banner>');
    expect([fill(check), fill(banner)]).toEqual(['currentColor', 'currentColor']);
    banner.variant = 'danger';
    expect(fill(banner)).toBe('currentColor');
    setIcons({});
    expect(fill(banner)).toBe('none');
    expect(check.shadowRoot!.innerHTML).toBe(before);
  });
});

describe('追加した Web Components', () => {
  it('tl-banner は閉じる前に取り消せる', () => {
    const banner = mount<TlBanner>('<tl-banner closable>お知らせ</tl-banner>');
    const close = banner.shadowRoot!.querySelector('button')!;
    banner.addEventListener('tl-close', (event) => event.preventDefault(), { once: true });
    close.click();
    expect(banner.hidden).toBe(false);
    close.click();
    expect(banner.hidden).toBe(true);
  });

  it('文字を HTML として解釈しない', () => {
    const stepper = mount<TlStepper>('<tl-stepper current="1"></tl-stepper>');
    stepper.steps = '<img src=x>,確認';
    const kbd = mount<TlKbd>('<tl-kbd></tl-kbd>');
    kbd.keys = 'Ctrl+<b>';
    expect(stepper.shadowRoot!.querySelector('img')).toBeNull();
    expect(stepper.shadowRoot!.querySelector('[aria-current="step"]')!.textContent).toContain('確認');
    expect([...kbd.shadowRoot!.querySelectorAll('kbd')].map((el) => el.textContent)).toEqual(['Ctrl', '<b>']);
  });

  it('tl-stat は増減の向きに合う印と色を出す', () => {
    const stat = mount<TlStat>('<tl-stat label="費用" value="10" change="-3%" trend="down" tone="positive"></tl-stat>');
    const change = stat.shadowRoot!.querySelector<HTMLElement>('.tl-stat__change')!;
    expect(change.dataset.tone).toBe('positive');
    expect([...change.querySelectorAll<HTMLElement>('[data-trend]')].filter((el) => !el.hidden).map((el) => el.dataset.trend)).toEqual(['down']);
  });
});

describe('ErrorSummary', () => {
  const Form = ({ title = '', kind = '', count = 1 }) => {
    const errors = { title: title ? undefined : '件名を入力してください', kind: kind ? undefined : '種類を選んでください' };
    return (
      <>
        <ErrorSummary errors={errors} focusKey={count} />
        <TextInput id="title" label="件名" defaultValue={title} error={errors.title} />
        <RadioGroup id="kind" label="種類" options={[{ value: 'a', label: 'A', disabled: true }, { value: 'b', label: 'B' }]} error={errors.kind} />
      </>
    );
  };

  it('現れるとフォーカスを受け取り、リンクから欄へ移れる', () => {
    render(<Form />);
    const summary = $('[role="group"]');
    expect(document.activeElement).toBe(summary);
    expect(summary.textContent).toContain('入力内容に 2 か所の誤りがあります');
    const links = $$('a');
    expect(links.map((link) => link.textContent)).toEqual(['件名を入力してください', '種類を選んでください']);
    click(links[0]!);
    expect(document.activeElement).toBe($('#title'));
    // まとまりなら、押せる最初の選択肢へ
    click(links[1]!);
    expect(document.activeElement).toBe($('input[value="b"]'));
  });

  it('送信し直すとまとめへ戻り、直し終えると消える', () => {
    const { rerender } = render(<Form />);
    $('#title').focus();
    rerender(<Form title="備品" />);
    expect(document.activeElement).toBe($('#title'));
    rerender(<Form title="備品" count={2} />);
    expect(document.activeElement).toBe($('[role="group"]'));
    expect($$('a')).toHaveLength(1);
    rerender(<Form title="備品" kind="b" />);
    expect($$('[role="group"]')).toHaveLength(0);
  });

  it('Web Components 版も、現れたときにフォーカスを受け取り、欄へ移れる', async () => {
    const host = mount<HTMLElement>('<div><tl-error-summary></tl-error-summary><tl-input id="wc-title" label="件名"></tl-input></div>');
    const summary = host.firstElementChild as HTMLElement & { errors: Record<string, string> };
    expect(summary.shadowRoot!.querySelector<HTMLElement>('.tl-error-summary')!.hidden).toBe(true);
    summary.errors = { 'wc-title': '件名を入力してください' };
    expect(document.activeElement).toBe(summary);
    const focus = vi.spyOn($('#wc-title'), 'focus');
    summary.shadowRoot!.querySelector('a')!.click();
    expect(focus).toHaveBeenCalled();
  });
});
