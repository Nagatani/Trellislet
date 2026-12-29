import { act, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommandPalette, Modal, ToastProvider, useToast } from '../src/components';
import { toast as elementToast } from '../src/web-components';
import { $, $$, press, render } from './helpers';

/** jsdom にはアニメーションがないので、長さだけを返す代わりを置く。 */
const playing = (...times: number[]) => {
  Element.prototype.getAnimations = () =>
    times.map((endTime) => ({ effect: { getComputedTiming: () => ({ endTime }) } }) as unknown as Animation);
};

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  delete (Element.prototype as Partial<Element>).getAnimations;
});

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe('消える動き', () => {
  function Example() {
    const [open, setOpen] = useState(true);
    return <Modal open={open} onClose={() => setOpen(false)} title="確認" />;
  }

  it('Modal は、要素で動いているものが終わるまで残る。終わらない動きは待たない', () => {
    playing(90, 260, Infinity);
    render(<Example />);
    press('Escape');
    expect($('[role="dialog"]').parentElement!.dataset.state).toBe('closing');
    wait(259);
    expect($$('[role="dialog"]')).toHaveLength(1);
    wait(1);
    expect($$('[role="dialog"]')).toHaveLength(0);
  });

  it('動きがなければ、すぐに外す', () => {
    render(<Example />);
    press('Escape');
    expect($$('[role="dialog"]')).toHaveLength(0);
  });

  it('CommandPalette は、消える途中でも背面の操作を妨げない', () => {
    playing(100);
    function Palette() {
      const [open, setOpen] = useState(true);
      return <CommandPalette open={open} onOpenChange={setOpen} commands={[]} />;
    }
    render(<Palette />);
    expect(document.body.style.overflow).toBe('hidden');
    press('Escape');
    expect($$('[role="dialog"]')).toHaveLength(1);
    expect(document.body.style.overflow).toBe('');
    wait(100);
    expect($$('[role="dialog"]')).toHaveLength(0);
  });

  it('Toast は動いてから消え、途中で同じ id を出し直すと残る', () => {
    playing(150);
    let api!: ReturnType<typeof useToast>;
    const Capture = () => {
      api = useToast();
      return null;
    };
    render(<ToastProvider limit={2}><Capture /></ToastProvider>);
    const states = () => $$('[aria-label="通知"] > div').map((item) => `${$('p', item).textContent}:${item.dataset.state}`);
    act(() => {
      for (const id of ['a', 'b', 'c']) api.toast({ id, title: id, duration: 0 });
    });
    expect(states()).toEqual(['a:closing', 'b:open', 'c:open']);
    wait(150);
    expect(states()).toEqual(['b:open', 'c:open']);
    act(() => api.dismiss('b'));
    act(() => void api.toast({ id: 'b', title: 'B', duration: 0 }));
    wait(1000);
    expect(states()).toEqual(['B:open', 'c:open']);
  });

  it('Toast は、利用者の操作と時間切れで消えるときだけ知らせる', () => {
    const closed: string[] = [];
    let api!: ReturnType<typeof useToast>;
    const Capture = () => {
      api = useToast();
      return null;
    };
    render(<ToastProvider><Capture /></ToastProvider>);
    const show = (id: string) => act(() => void api.toast({ id, title: id, duration: 1000, onClose: (reason) => closed.push(`${id}:${reason}`) }));
    show('a');
    act(() => $('[aria-label="通知を閉じる"]').click());
    show('b');
    wait(1000);
    show('c');
    act(() => api.dismiss('c'));
    wait(1000);
    expect(closed).toEqual(['a:button', 'b:timeout']);

    const id = elementToast({ title: 'a', duration: 1000 });
    const region = $('tl-toast') as HTMLElementTagNameMap['tl-toast'];
    region.addEventListener('tl-close', (event) => closed.push((event as CustomEvent).detail.reason));
    vi.advanceTimersByTime(1000);
    region.dismiss(elementToast({ title: 'b' }));
    expect(closed.slice(2)).toEqual(['timeout']);
    expect(id).toBeTruthy();
  });

  it('tl-toast も同じように消える', () => {
    playing(150);
    const id = elementToast({ title: 'a', duration: 0 });
    const region = $('tl-toast') as HTMLElementTagNameMap['tl-toast'];
    const states = () => [...region.shadowRoot!.querySelectorAll<HTMLElement>('.tl-toast__toast')].map((item) => item.dataset.state);
    region.dismiss(id);
    vi.advanceTimersByTime(100);
    region.dismiss(id); // 2 度目の指示で待ち時間が延びない
    expect(states()).toEqual(['closing']);
    vi.advanceTimersByTime(50);
    expect(states()).toEqual([]);
    region.dismiss(elementToast({ id: 'x', title: 'x', duration: 0 }));
    elementToast({ id: 'x', title: 'y', duration: 0 });
    vi.advanceTimersByTime(1000);
    expect(states()).toEqual(['open']);
  });
});
