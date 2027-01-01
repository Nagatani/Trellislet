import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  Button,
  Checkbox,
  CommandPalette,
  getInitials,
  IconButton,
  ProgressBar,
  Select,
  Slider,
  Switch,
  TextInput,
  ToastProvider,
  Tooltip,
  useToast,
} from '../src/components';
import { computePosition } from '../src/components/lib/useFloating';
import { $, $$, click, press, render, type } from './helpers';

describe('Button', () => {
  it('loading 中はフォーカスできるまま、クリックだけを止める', () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>保存</Button>);
    const button = $<HTMLButtonElement>('button');
    click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('loading 中はフォームを送信しない', () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(<form onSubmit={onSubmit}><Button type="submit" loading>送信</Button></form>);
    click($('button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('切り替えボタン', () => {
  it('pressed を渡すと aria-pressed が付き、variant は outline になる', () => {
    const { rerender } = render(<Button pressed={false}>太字</Button>);
    const button = $('button');
    expect([button.getAttribute('aria-pressed'), button.dataset.variant]).toEqual(['false', 'outline']);
    rerender(<Button pressed variant="secondary">太字</Button>);
    expect([button.getAttribute('aria-pressed'), button.dataset.variant]).toEqual(['true', 'secondary']);
    rerender(<IconButton pressed label="ミュート" icon={<i />} />);
    expect([$('button').getAttribute('aria-pressed'), $('button').dataset.variant]).toEqual(['true', 'ghost']);
  });

  it('pressed を使わないボタンは変わらず、aria-pressed を直接書いても残る', () => {
    const { rerender } = render(<Button>保存</Button>);
    expect($('button').hasAttribute('aria-pressed')).toBe(false);
    expect($('button').dataset.variant).toBe('primary');
    rerender(<Button aria-pressed="true">保存</Button>);
    expect($('button').getAttribute('aria-pressed')).toBe('true');
  });
});

describe('Slider', () => {
  it('resetValue があると、ボタンとダブルクリックで基準値に戻せる', () => {
    const onValueChange = vi.fn();
    render(<Slider label="明るさ" defaultValue={80} resetValue={50} onValueChange={onValueChange} />);
    const input = $<HTMLInputElement>('input');
    const reset = $<HTMLButtonElement>('button');
    expect(reset.getAttribute('aria-labelledby')!.split(' ').map((id) => document.getElementById(id)!.getAttribute('aria-label') ?? document.getElementById(id)!.textContent)).toEqual(['明るさ', '基準値に戻す']);
    click(reset);
    expect(input.value).toBe('50');
    expect(reset.disabled).toBe(true);
    expect(document.activeElement).toBe(input);
    type(input, '20');
    expect(reset.disabled).toBe(false);
    act(() => void input.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })));
    expect(input.value).toBe('50');
    expect(onValueChange.mock.calls).toEqual([[50], [20], [50]]);
  });

  it('基準値は範囲に収め、使えない間は戻せない。resetValue がなければボタンは出ない', () => {
    const { rerender } = render(<Slider max={10} defaultValue={3} resetValue={99} />);
    click($('button'));
    expect($<HTMLInputElement>('input').value).toBe('10');
    rerender(<Slider max={10} value={3} resetValue={0} disabled />);
    expect($<HTMLButtonElement>('button').disabled).toBe(true);
    rerender(<Slider max={10} value={3} />);
    expect($$('button')).toEqual([]);
  });
});

describe('TextInput', () => {
  it('エラーと説明を入力欄に結び付ける', () => {
    render(<TextInput id="mail" label="メール" description="会社のもの" error="必須です" />);
    const input = $('input');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('mail-error mail-description');
  });

  it('消去すると onValueChange が呼ばれ、入力欄にフォーカスが戻る', () => {
    const onValueChange = vi.fn();
    render(<TextInput label="名前" clearable defaultValue="abc" onValueChange={onValueChange} />);
    click($('[aria-label="入力を消去"]'));
    expect($<HTMLInputElement>('input').value).toBe('');
    expect(onValueChange).toHaveBeenCalledWith('');
    expect(document.activeElement).toBe($('input'));
  });
});

describe('Select', () => {
  const options = [
    { value: 'apple', label: 'Apple' },
    { value: 'avocado', label: 'Avocado', disabled: true },
    { value: 'banana', label: 'Banana' },
    { value: 'blueberry', label: 'Blueberry' },
  ];
  const activeLabel = () => {
    const id = $('[role="combobox"]').getAttribute('aria-activedescendant');
    return id && document.getElementById(id)?.textContent;
  };

  it('キーボードだけで開いて選べる。無効な項目は飛ばす', () => {
    const onValueChange = vi.fn();
    render(<Select label="果物" name="fruit" options={options} onValueChange={onValueChange} />);
    $('[role="combobox"]').focus();
    press('Enter');
    expect(activeLabel()).toBe('Apple');
    press('ArrowDown');
    expect(activeLabel()).toBe('Banana');
    press('Enter');
    expect(onValueChange).toHaveBeenCalledWith('banana');
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect($<HTMLInputElement>('input[name="fruit"]').value).toBe('banana');
  });

  it('文字入力で候補へ移動し、同じ文字の連打で次の候補へ進む', () => {
    render(<Select label="果物" options={options} />);
    $('[role="combobox"]').focus();
    press('b');
    expect(activeLabel()).toBe('Banana');
    press('b');
    expect(activeLabel()).toBe('Blueberry');
  });

  it('Esc では値を変えない', () => {
    render(<Select label="果物" options={options} defaultValue="apple" />);
    $('[role="combobox"]').focus();
    press(' ');
    press('End');
    press('Escape');
    expect($('[role="combobox"]').textContent).toBe('Apple');
  });
});

describe('Checkbox / Switch', () => {
  it('indeterminate を DOM に反映し、変更を通知する', () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="すべて" indeterminate onCheckedChange={onCheckedChange} />);
    const input = $<HTMLInputElement>('input');
    expect(input.indeterminate).toBe(true);
    click(input);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('loading 中の Switch は切り替わらない', () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="同期" loading onCheckedChange={onCheckedChange} />);
    click($('[role="switch"]'));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect($<HTMLInputElement>('input').checked).toBe(false);
  });
});

describe('Tooltip', () => {
  it('表示中だけ説明として結び付き、Esc で消える', () => {
    vi.useFakeTimers();
    render(<Tooltip content="補足"><button>対象</button></Tooltip>);
    act(() => {
      $('button').dispatchEvent(new Event('pointerover', { bubbles: true }));
      vi.advanceTimersByTime(300);
    });
    expect($('button').getAttribute('aria-describedby')).toBe($('[role="tooltip"]').id);
    press('Escape');
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect($('button').hasAttribute('aria-describedby')).toBe(false);
    vi.useRealTimers();
  });

  it('上に入らないときは下へ反転し、画面の端に収める', () => {
    const position = computePosition(
      { left: 0, top: 5, width: 20, height: 20 },
      { width: 100, height: 30 },
      { width: 500, height: 500 },
      { side: 'top', align: 'center', gap: 6 },
    );
    expect(position).toEqual({ side: 'bottom', left: 8, top: 31 });
  });
});

describe('Accordion', () => {
  it('単一モードではひとつだけ開き、閉じた中身は操作できない', () => {
    render(<Accordion items={[{ value: 'a', title: 'A', content: '' }, { value: 'b', title: 'B', content: '' }]} defaultValue={['a']} />);
    click($$('button')[1]!);
    expect($$('button').map((button) => button.getAttribute('aria-expanded'))).toEqual(['false', 'true']);
    expect($$('[role="region"]').map((panel) => panel.hasAttribute('inert'))).toEqual([true, false]);
  });
});

describe('CommandPalette', () => {
  it('Ctrl+K で開閉を通知する', () => {
    const onOpenChange = vi.fn();
    render(<CommandPalette open={false} onOpenChange={onOpenChange} commands={[]} />);
    expect(press('k', { ctrlKey: true })).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('絞り込んで Enter で実行する。変換の確定では実行しない', () => {
    const onSelect = vi.fn();
    const commands = [
      { id: '1', label: '設定を開く', group: 'sign', onSelect: () => {} },
      { id: '2', label: 'ログアウト', keywords: 'signout', onSelect },
    ];
    render(<CommandPalette open onOpenChange={() => {}} commands={commands} />);
    type($<HTMLInputElement>('input'), 'sign');
    expect($$('[role="option"]')).toHaveLength(1);
    press('Enter', { isComposing: true });
    expect(onSelect).not.toHaveBeenCalled();
    press('Enter');
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe('Toast', () => {
  it('info は、neutral と同じく割り込まずに知らせる', () => {
    let api!: ReturnType<typeof useToast>;
    const Capture = () => {
      api = useToast();
      return null;
    };
    render(<ToastProvider><Capture /></ToastProvider>);
    act(() => void api.toast({ title: '更新があります', variant: 'info' }));
    const toast = $('[data-variant="info"]');
    expect(toast.hasAttribute('role')).toBe(false);
    expect(toast.querySelector('svg')).not.toBeNull();
  });

  it('積み重なり、同じ id は置き換え、時間が来ると消える', () => {
    vi.useFakeTimers();
    let api!: ReturnType<typeof useToast>;
    const Capture = () => {
      api = useToast();
      return null;
    };
    render(<ToastProvider limit={2}><Capture /></ToastProvider>);
    const titles = () => $$('[aria-label="通知"] > div').map((item) => $('p', item).textContent);
    act(() => {
      api.toast({ title: '1' });
      api.toast({ id: 'save', title: '保存中', loading: true });
      api.toast({ title: '3' });
    });
    expect(titles()).toEqual(['保存中', '3']); // 上限を超えた分は古いものから消える
    act(() => void vi.advanceTimersByTime(6000));
    expect(titles()).toEqual(['保存中']); // loading 中は自動で消えない
    act(() => void api.toast({ id: 'save', title: '完了' }));
    expect(titles()).toEqual(['完了']);
    act(() => void vi.advanceTimersByTime(5000));
    expect(titles()).toEqual([]);
    vi.useRealTimers();
  });

  it('アイコンを差し替えられ、loading 中は進行表示が優先される', () => {
    let api!: ReturnType<typeof useToast>;
    const Capture = () => {
      api = useToast();
      return null;
    };
    render(<ToastProvider><Capture /></ToastProvider>);
    act(() => void api.toast({ id: 'a', title: '保存中', icon: <i id="custom" />, loading: true }));
    expect(document.querySelector('#custom')).toBeNull();
    act(() => void api.toast({ id: 'a', title: '完了', icon: <i id="custom" /> }));
    expect(document.querySelector('#custom')).not.toBeNull();
  });
});

it('ProgressBar は範囲外の値を丸め、値がなければ aria-valuenow を付けない', () => {
  const view = render(<ProgressBar aria-label="進行" value={150} />);
  expect($('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('100');
  view.rerender(<ProgressBar aria-label="進行" />);
  expect($('[role="progressbar"]').hasAttribute('aria-valuenow')).toBe(false);
});

it('getInitials は英字なら 2 文字、日本語なら 1 文字を返す', () => {
  expect(getInitials('Ada Lovelace')).toBe('AL');
  expect(getInitials('佐藤 花子')).toBe('佐');
  expect(getInitials('')).toBe('?');
});
