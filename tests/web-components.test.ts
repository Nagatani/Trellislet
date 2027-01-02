import { describe, expect, it, vi } from 'vitest';
import type {
  TlAccordion,
  TlAlert,
  TlButton,
  TlCheckbox,
  TlInput,
  TlModal,
  TlProgress,
  TlSwitch,
  TlTabs,
} from '../src/web-components';
import '../src/web-components';
import { $, $$, mount, press } from './helpers';

const inner = <T extends HTMLElement = HTMLElement>(host: HTMLElement, selector: string) =>
  $<T>(selector, host.shadowRoot!);
const detailOf = (spy: ReturnType<typeof vi.fn>) => (spy.mock.lastCall?.[0] as CustomEvent).detail;

describe('属性とプロパティの反映', () => {
  it('tl-button は、pressed を付けると押すたびに切り替わる', () => {
    const button = mount<TlButton>('<tl-button pressed="false">太字</tl-button>');
    const inner = $('button', button.shadowRoot!);
    const heard: unknown[] = [];
    button.addEventListener('tl-change', (event) => heard.push((event as CustomEvent).detail));
    expect([inner.getAttribute('aria-pressed'), inner.dataset.variant]).toEqual(['false', 'outline']);
    button.click();
    expect([inner.getAttribute('aria-pressed'), button.pressed, button.getAttribute('pressed')]).toEqual(['true', true, 'true']);
    button.click();
    expect(heard).toEqual([{ pressed: true }, { pressed: false }]);
    button.loading = true;
    button.click();
    expect(button.pressed).toBe(false);
    button.loading = false;
    button.pressed = null;
    button.click();
    expect(inner.hasAttribute('aria-pressed')).toBe(false);
    expect(heard).toHaveLength(2);
  });

  it('tl-slider は、reset-value の値に戻せる', () => {
    const slider = mount<HTMLElementTagNameMap['tl-slider']>('<tl-slider label="明るさ" value="80" reset-value="0" min="-100"></tl-slider>');
    const reset = $<HTMLButtonElement>('#reset', slider.shadowRoot!);
    const heard: string[] = [];
    for (const type of ['tl-input', 'tl-change']) slider.addEventListener(type, () => heard.push(`${type}:${slider.value}`));
    expect([reset.hidden, reset.disabled]).toEqual([false, false]);
    reset.click();
    expect(heard).toEqual(['tl-input:0', 'tl-change:0']);
    expect(reset.disabled).toBe(true);
    slider.value = 30;
    $('input', slider.shadowRoot!).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(slider.value).toBe(0);
    slider.removeAttribute('reset-value');
    expect(reset.hidden).toBe(true);
  });

  it('属性の変更がプロパティと Shadow DOM に届く', () => {
    const button = mount<TlButton>('<tl-button variant="danger">削除</tl-button>');
    expect(button.variant).toBe('danger');
    expect(inner(button, 'button').dataset.variant).toBe('danger');
    button.setAttribute('variant', 'outline');
    expect(inner(button, 'button').dataset.variant).toBe('outline');
  });

  it('プロパティの変更が属性に届く。真偽値は有無で表す', () => {
    const button = mount<TlButton>('<tl-button>保存</tl-button>');
    expect(button.size).toBe('md');
    button.size = 'lg';
    button.fullWidth = true;
    expect(button.getAttribute('size')).toBe('lg');
    expect(button.hasAttribute('full-width')).toBe(true);
    button.fullWidth = false;
    expect(button.hasAttribute('full-width')).toBe(false);
  });

  it('利用者の文字列を HTML として解釈しない', () => {
    const modal = mount<TlModal>('<tl-modal></tl-modal>');
    modal.heading = '<img src=x>';
    expect(modal.shadowRoot!.querySelector('img')).toBeNull();
    expect(inner(modal, '#title').textContent).toBe('<img src=x>');
  });
});

describe('tl-button', () => {
  it('disabled と loading の間は click が届かない', () => {
    const button = mount<TlButton>('<tl-button>保存</tl-button>');
    const onClick = vi.fn();
    button.addEventListener('click', onClick);
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
    button.loading = true;
    button.click();
    button.loading = false;
    button.disabled = true;
    button.click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('カスタムイベント', () => {
  it('tl-checkbox は、一部だけ選んだ状態から押すとオンになる', () => {
    const el = mount<TlCheckbox>('<tl-checkbox indeterminate></tl-checkbox>');
    el.click();
    expect([el.checked, el.indeterminate]).toEqual([true, false]);
  });

  it.each(['tl-switch', 'tl-checkbox'])('%s は checked を反映し、外側まで届く tl-change を送る', (tag) => {
    const el = mount<TlSwitch | TlCheckbox>(`<${tag}>通知</${tag}>`);
    const onChange = vi.fn();
    document.body.addEventListener('tl-change', onChange, { once: true });
    inner(el, 'input').click();
    expect(el.checked).toBe(true);
    expect(el.hasAttribute('checked')).toBe(true);
    expect(detailOf(onChange)).toEqual({ checked: true });
  });

  it('スクリプトからの変更ではイベントを送らない', () => {
    const el = mount<TlSwitch>('<tl-switch></tl-switch>');
    const onChange = vi.fn();
    el.addEventListener('tl-change', onChange);
    el.checked = true;
    expect(inner<HTMLInputElement>(el, 'input').checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('tl-input は入力のたびに値を通知し、消去できる', () => {
    const el = mount<TlInput>('<tl-input label="名前" value="初期値" clearable></tl-input>');
    const onInput = vi.fn();
    el.addEventListener('tl-input', onInput);
    const input = inner<HTMLInputElement>(el, 'input');
    expect(el.value).toBe('初期値');
    input.value = '山田';
    input.dispatchEvent(new Event('input'));
    expect(detailOf(onInput)).toEqual({ value: '山田' });
    el.setAttribute('value', '別の初期値');
    expect(el.value).toBe('山田'); // 入力済みの値は上書きしない
    inner(el, '.tl-text-input__clear').click();
    expect(el.value).toBe('');
    expect(detailOf(onInput)).toEqual({ value: '' });
  });

  it('tl-alert のアイコンは icon スロットで差し替えられる', () => {
    const el = mount<TlAlert>('<tl-alert variant="success">本文<i slot="icon"></i></tl-alert>');
    const slot = inner(el, 'slot[name="icon"]') as HTMLSlotElement;
    expect(slot.assignedElements()).toEqual([el.querySelector('i')]);
    expect(slot.querySelector('svg')).not.toBeNull(); // 渡さないときの代替表示
  });

  it('tl-alert は閉じると隠れ、preventDefault で取り消せる', () => {
    const el = mount<TlAlert>('<tl-alert closable>本文</tl-alert>');
    el.addEventListener('tl-close', (event) => event.preventDefault(), { once: true });
    inner(el, 'button').click();
    expect(el.hidden).toBe(false);
    inner(el, 'button').click();
    expect(el.hidden).toBe(true);
  });
});

describe('tl-modal', () => {
  it('show() で開き、背面のスクロールを止め、閉じると戻す', () => {
    const modal = mount<TlModal>('<tl-modal heading="確認"><button data-tl-close>取消</button></tl-modal>');
    const onOpen = vi.fn();
    const onClose = vi.fn();
    modal.addEventListener('tl-open', onOpen);
    modal.addEventListener('tl-close', onClose);
    modal.show();
    expect(onOpen).toHaveBeenCalledOnce();
    expect(inner<HTMLDialogElement>(modal, 'dialog').open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');
    $('button', modal).click();
    expect(detailOf(onClose)).toEqual({ reason: 'button' });
    expect(modal.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('Esc による終了も tl-close で取り消せる', () => {
    const modal = mount<TlModal>('<tl-modal heading="確認" open></tl-modal>');
    const dialog = inner(modal, 'dialog');
    modal.addEventListener('tl-close', (event) => event.preventDefault(), { once: true });
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(modal.open).toBe(true);
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(modal.open).toBe(false);
  });
});

describe('tl-tabs', () => {
  const html = `
    <tl-tabs label="例">
      <tl-tab-panel value="a" label="概要">A</tl-tab-panel>
      <tl-tab-panel value="b" label="無効" disabled>B</tl-tab-panel>
      <tl-tab-panel value="c" label="履歴">C</tl-tab-panel>
    </tl-tabs>`;
  const create = () => {
    const tabs = mount<TlTabs>(html.trim());
    return { tabs, buttons: $$<HTMLButtonElement>('[role="tab"]', tabs.shadowRoot!) };
  };

  it('矢印キーで無効なタブを飛ばし、パネルと value を切り替える', () => {
    const { tabs, buttons } = create();
    const onChange = vi.fn();
    tabs.addEventListener('tl-change', onChange);
    press('ArrowRight', {}, buttons[0]);
    expect(tabs.value).toBe('c');
    expect(detailOf(onChange)).toEqual({ value: 'c' });
    expect($$('tl-tab-panel', tabs).map((panel) => panel.hidden)).toEqual([true, true, false]);
    expect(tabs.shadowRoot!.activeElement).toBe(buttons[2]);
  });

  it('あとから加えたパネルもタブになる', async () => {
    const { tabs } = create();
    tabs.insertAdjacentHTML('beforeend', '<tl-tab-panel value="d" label="追加">D</tl-tab-panel>');
    await Promise.resolve();
    expect($$('[role="tab"]', tabs.shadowRoot!).map((tab) => tab.textContent)).toEqual(['概要', '無効', '履歴', '追加']);
  });
});

it('tl-accordion はひとつだけ開き、開いている項目を通知する', () => {
  const el = mount<TlAccordion>(
    '<tl-accordion><tl-accordion-item value="a" heading="A" open></tl-accordion-item><tl-accordion-item value="b" heading="B"></tl-accordion-item></tl-accordion>',
  );
  const onChange = vi.fn();
  el.addEventListener('tl-change', onChange);
  inner(el.lastElementChild as HTMLElement, 'button').click();
  expect(el.firstElementChild!.hasAttribute('open')).toBe(false);
  expect(detailOf(onChange)).toEqual({ value: ['b'] });
});

it('tl-progress は value がなければ不定の表示になる', () => {
  const el = mount<TlProgress>('<tl-progress label="読込"></tl-progress>');
  expect(inner(el, '[role="progressbar"]').hasAttribute('aria-valuenow')).toBe(false);
  el.value = 30;
  expect(inner(el, '[role="progressbar"]').getAttribute('aria-valuenow')).toBe('30');
});

it('部品のアイコンは、渡した線の太さで描く', () => {
  const el = mount<HTMLElement>('<tl-checkbox checked>同意する</tl-checkbox>');
  const marks = [...el.shadowRoot!.querySelectorAll('.tl-checkbox__box > svg')];
  expect(marks.map((svg) => svg.getAttribute('stroke-width'))).toEqual(['3', '3']);
});
