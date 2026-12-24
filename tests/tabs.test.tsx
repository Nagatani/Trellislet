import { describe, expect, it, vi } from 'vitest';
import { Tabs } from '../src/components';
import { $, $$, press, render } from './helpers';

const items = [
  { value: 'a', label: '概要', content: '概要の中身' },
  { value: 'b', label: '無効', content: '', disabled: true },
  { value: 'c', label: '履歴', content: '履歴の中身' },
];
const selected = () => $('[role="tab"][aria-selected="true"]').textContent;

describe('Tabs', () => {
  it('矢印キーで移動し、無効なタブを飛ばして端で循環する', () => {
    const onValueChange = vi.fn();
    render(<Tabs label="例" items={items} onValueChange={onValueChange} />);
    $('[role="tab"]').focus();
    press('ArrowRight');
    expect(selected()).toBe('履歴');
    expect(document.activeElement?.textContent).toBe('履歴');
    expect(onValueChange).toHaveBeenLastCalledWith('c');
    press('ArrowRight');
    expect(selected()).toBe('概要');
    press('ArrowLeft');
    expect(selected()).toBe('履歴');
  });

  it('Home と End で端へ移動する', () => {
    render(<Tabs label="例" items={items} />);
    $('[role="tab"]').focus();
    press('End');
    expect(selected()).toBe('履歴');
    press('Home');
    expect(selected()).toBe('概要');
  });

  it('縦置きでは上下キーだけを使う', () => {
    render(<Tabs label="例" items={items} orientation="vertical" />);
    $('[role="tab"]').focus();
    expect(press('ArrowRight')).toBe(false);
    press('ArrowDown');
    expect(selected()).toBe('履歴');
  });

  it('Tab キーで止まるのは選択中のタブだけで、パネルと結び付いている', () => {
    render(<Tabs label="例" items={items} defaultValue="c" />);
    expect($$('[role="tab"]').map((tab) => tab.tabIndex)).toEqual([-1, -1, 0]);
    const panel = $('[role="tabpanel"]');
    expect(panel.textContent).toBe('履歴の中身');
    expect($('[aria-selected="true"]').getAttribute('aria-controls')).toBe(panel.id);
  });
});
