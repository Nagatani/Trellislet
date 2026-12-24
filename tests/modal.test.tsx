import { act, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Drawer, Modal, Select } from '../src/components';
import { $, byText, click, press, render } from './helpers';

function Example({ onClose = () => {} }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>開く</button>
      <Modal
        open={open}
        onClose={() => {
          onClose();
          setOpen(false);
        }}
        title="確認"
        footer={<button>保存</button>}
      >
        <input aria-label="名前" />
        <button disabled>無効</button>
      </Modal>
    </>
  );
}

const openExample = () => {
  const opener = byText('button', '開く');
  opener.focus();
  click(opener);
  return opener;
};

describe('Modal', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('名前の付いたモーダルダイアログとして公開される', () => {
    render(<Example />);
    openExample();
    const dialog = $('[role="dialog"]');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect($(`#${CSS.escape(dialog.getAttribute('aria-labelledby')!)}`).textContent).toBe('確認');
  });

  it('開くと最初の操作対象へフォーカスし、Tab が内側で循環する', () => {
    render(<Example />);
    openExample();
    const first = $('input');
    const last = $('[aria-label="閉じる"]');
    expect(document.activeElement).toBe(first);

    expect(press('Tab', { shiftKey: true })).toBe(true);
    expect(document.activeElement).toBe(last);
    expect(press('Tab')).toBe(true);
    expect(document.activeElement).toBe(first);
    // 途中の移動はブラウザに任せる
    expect(press('Tab')).toBe(false);
  });

  it('外側へ移ったフォーカスを引き戻す', () => {
    render(<Example />);
    const opener = openExample();
    act(() => opener.focus());
    expect($('[role="dialog"]').contains(document.activeElement)).toBe(true);
  });

  it('Esc で閉じ、フォーカスを元の要素に返す', () => {
    const onClose = vi.fn();
    render(<Example onClose={onClose} />);
    const opener = openExample();
    press('Escape');
    expect(onClose).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(opener);
    act(() => vi.runAllTimers());
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('開いている間だけ背面のスクロールを止める', () => {
    render(<Example />);
    openExample();
    expect(document.body.style.overflow).toBe('hidden');
    press('Escape');
    expect(document.body.style.overflow).toBe('');
  });

  it('重なっているときは最前面だけが Esc に反応する', () => {
    const closeBack = vi.fn();
    const closeFront = vi.fn();
    const view = render(<Modal open onClose={closeBack} title="奥" />);
    view.rerender(
      <>
        <Modal open onClose={closeBack} title="奥" />
        <Drawer open onClose={closeFront} title="手前" />
      </>,
    );
    press('Escape');
    expect(closeFront).toHaveBeenCalledOnce();
    expect(closeBack).not.toHaveBeenCalled();
  });

  it('中の Select を Esc で閉じても、Modal は閉じない', () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="設定">
        <Select label="言語" options={[{ value: 'ja', label: '日本語' }]} />
      </Modal>,
    );
    press('ArrowDown');
    expect($('[role="combobox"]').getAttribute('aria-expanded')).toBe('true');
    press('Escape');
    expect($('[role="combobox"]').getAttribute('aria-expanded')).toBe('false');
    expect(onClose).not.toHaveBeenCalled();
    press('Escape');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('alert では背面を押しても閉じない', () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="削除" variant="alert" />);
    click($('[role="alertdialog"]').previousElementSibling as HTMLElement);
    expect(onClose).not.toHaveBeenCalled();
  });
});
