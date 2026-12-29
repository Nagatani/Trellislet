import { describe, expect, it, vi } from 'vitest';
import { setIcons, toast } from '../src/web-components';
import { retroIcons } from '../src/web-components/icon-sets/retro';
import { $, $$, byText, mount, press, type } from './helpers';

const create = <K extends keyof HTMLElementTagNameMap>(tag: K, attributes = '', children = '') =>
  mount<HTMLElementTagNameMap[K]>(`<${tag} ${attributes}>${children}</${tag}>`);
const inner = <T extends HTMLElement = HTMLElement>(host: HTMLElement, selector: string) => $<T>(selector, host.shadowRoot!);
const all = (host: HTMLElement, selector: string) => $$(selector, host.shadowRoot!);
const texts = (host: HTMLElement, selector: string) => all(host, selector).map((el) => el.textContent);
const listen = (host: HTMLElement, name: string) => {
  const spy = vi.fn();
  host.addEventListener(name, spy);
  return { spy, detail: () => (spy.mock.lastCall?.[0] as CustomEvent).detail };
};
const OPTIONS = '<option value="a">Apple</option><option value="b" disabled>Banana</option><option value="c" data-keywords="さくらんぼ">Cherry</option>';

describe('配列のデータ', () => {
  it('属性の JSON とプロパティの両方で渡せて、プロパティが優先する', () => {
    const list = create('tl-description-list', `items='[{"term":"所属","description":"営業"}]'`);
    expect(texts(list, 'dt')).toEqual(['所属']);
    list.items = [{ term: '氏名', description: '佐藤' }];
    expect(texts(list, 'dt')).toEqual(['氏名']);
    list.setAttribute('items', '[]');
    expect(texts(list, 'dt')).toEqual(['氏名']);
  });

  it('読めない JSON は、壊れずに知らせる', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(texts(create('tl-timeline', `items="[oops"`), 'li')).toEqual([]);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('利用者の文字列を HTML として解釈しない', () => {
    const list = create('tl-description-list');
    list.items = [{ term: '<img src=x>', description: '<b>x</b>' }];
    expect(list.shadowRoot!.querySelector('img, b')).toBeNull();
    expect(texts(list, 'dt')).toEqual(['<img src=x>']);
  });

  it('あとから増やした <option> も選べる', async () => {
    const group = create('tl-radio-group', 'label="果物"', OPTIONS);
    group.insertAdjacentHTML('beforeend', '<option value="d">Durian</option>');
    await Promise.resolve();
    expect(texts(group, 'label')).toEqual(['Apple', 'Banana', 'Cherry', 'Durian']);
  });
});

it('描き直しても、並べ替えた行の要素とフォーカスを保つ', () => {
  const tree = create('tl-tree-view', `nodes='[{"id":"a","label":"A"},{"id":"b","label":"B"}]'`);
  const second = all(tree, '[role="treeitem"]')[1]!;
  second.focus();
  tree.nodes = [{ id: 'c', label: 'C' }, { id: 'b', label: 'B2' }, { id: 'a', label: 'A' }];
  expect(tree.shadowRoot!.activeElement).toBe(second);
  expect(texts(tree, '[role="treeitem"]')).toEqual(['C', 'B2', 'A']);
});

it('setIcons() は、描き直しのあとも効き続け、元にも戻る', () => {
  const pager = create('tl-pagination', 'page-count="3"');
  const fill = () => inner(pager, 'svg').getAttribute('fill');
  setIcons(retroIcons);
  expect(fill()).toBe('currentColor');
  pager.page = 2;
  expect(all(pager, 'svg')).toHaveLength(2);
  expect(fill()).toBe('currentColor');
  setIcons({});
  expect(fill()).toBe('none');
});

describe('選ぶ部品', () => {
  it('tl-select は無効な候補を飛ばし、キーで選べる', () => {
    const select = create('tl-select', 'label="果物"', OPTIONS);
    const { detail, spy } = listen(select, 'tl-change');
    const button = inner(select, '#input');
    button.focus();
    press('ArrowDown', {}, button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    press('ArrowDown', {}, button);
    press('Enter', {}, button);
    expect(select.value).toBe('c');
    expect(detail()).toEqual({ value: 'c' });
    expect(inner(select, '.tl-select__value').textContent).toBe('Cherry');
    select.value = 'a';
    expect(spy).toHaveBeenCalledOnce();
    press('ArrowDown', {}, button);
    press('Escape', {}, button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('tl-combobox は読みで絞り込み、消して離れると空になる', () => {
    const box = create('tl-combobox', 'label="果物" value="a" size="sm"', OPTIONS);
    const input = inner<HTMLInputElement>(box, 'input');
    expect(input.value).toBe('Apple');
    input.focus();
    type(input, 'サクラ');
    expect(texts(box, '[role="option"]')).toEqual(['Cherry']);
    expect(inner(box, '[role="listbox"]').dataset.size).toBe('sm');
    press('Enter', {}, input);
    expect(box.value).toBe('c');
    expect(input.value).toBe('Cherry');
    type(input, '');
    input.blur();
    expect(box.value).toBe('');
  });

  it('tl-radio-group と tl-segmented-control は選んだ値を通知する', () => {
    for (const tag of ['tl-radio-group', 'tl-segmented-control'] as const) {
      const group = create(tag, 'label="果物"', OPTIONS);
      const { detail } = listen(group, 'tl-change');
      all(group, 'input')[2]!.click();
      expect(group.value).toBe('c');
      expect(detail()).toEqual({ value: 'c' });
    }
  });
});

describe('打つ部品', () => {
  it('tl-number-input は全角と桁区切りを読み、範囲に収める', () => {
    const el = create('tl-number-input', 'label="金額" value="1200" min="0" max="50000" step="100"');
    const input = inner<HTMLInputElement>(el, 'input');
    const { detail } = listen(el, 'tl-change');
    expect(input.value).toBe('1,200');
    press('ArrowUp', {}, input);
    expect(el.valueAsNumber).toBe(1300);
    input.focus();
    type(input, '９９，０００');
    input.blur();
    expect(detail()).toEqual({ value: 50000, previous: 1300 });
    expect(input.value).toBe('50,000');
    input.focus();
    type(input, 'abc');
    input.blur();
    expect(input.value).toBe('50,000');
  });

  it('tl-pin-input は貼り付けた数字を分け、埋まったら知らせる', () => {
    const el = create('tl-pin-input', 'label="コード" length="4"');
    const { detail } = listen(el, 'tl-complete');
    const cells = all(el, 'input') as HTMLInputElement[];
    type(cells[0]!, 'x');
    expect(cells[0]!.value).toBe('');
    type(cells[0]!, '１２3 4');
    expect(cells.map((cell) => cell.value)).toEqual(['1', '2', '3', '4']);
    expect(detail()).toEqual({ value: '1234' });
    press('Backspace', {}, cells[3]);
    expect(el.value).toBe('123');
  });

  it('tl-tag-input は区切って加え、Backspace で消す', () => {
    const el = create('tl-tag-input', `label="語" value='["契約"]'`);
    const { detail } = listen(el, 'tl-change');
    const input = inner<HTMLInputElement>(el, 'input');
    type(input, '更新、契約、');
    expect(detail()).toEqual({ value: ['契約', '更新'] });
    expect(input.value).toBe('');
    press('Backspace', {}, input);
    expect(el.value).toEqual(['契約']);
    inner(all(el, 'tl-tag')[0]!, 'button').click();
    expect(el.value).toEqual([]);
    expect(all(el, 'tl-tag')).toHaveLength(0);
  });

  it('tl-textarea は文字数を数え、value 属性は初期値として働く', () => {
    const el = create('tl-textarea', 'label="備考" value="はい" maxlength="10" show-count');
    const area = inner<HTMLTextAreaElement>(el, 'textarea');
    expect(area.value).toBe('はい');
    type(area, '了解です');
    expect(inner(el, '.tl-field__aside').textContent).toBe('4 / 10');
    el.setAttribute('value', '別');
    expect(el.value).toBe('了解です');
  });

  it('tl-file-upload は種類の合わないファイルを断る', () => {
    const el = create('tl-file-upload', 'label="添付" accept=".pdf" multiple');
    const changed = listen(el, 'tl-change');
    const rejected = listen(el, 'tl-reject');
    const files = [new File(['a'], 'a.pdf', { type: 'application/pdf' }), new File(['b'], 'b.txt', { type: 'text/plain' })];
    const drop = Object.assign(new Event('drop', { bubbles: true, cancelable: true }), { dataTransfer: { files } });
    inner(el, '.tl-file-upload__zone').dispatchEvent(drop);
    expect(changed.detail().files.map((file: File) => file.name)).toEqual(['a.pdf']);
    expect(rejected.detail().rejected).toMatchObject([{ reason: 'type' }]);
    inner(el, 'button').click();
    expect(el.files).toEqual([]);
  });

  it('tl-field は、自分で付けた aria だけを書き換える', () => {
    const el = create('tl-field', 'label="開始" error="必須です"', '<input type="time" aria-description="独自" />');
    const input = $('input', el);
    expect(input.getAttribute('aria-label')).toBe('開始');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-description')).toBe('独自');
    el.error = '';
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('日付', () => {
  it('tl-calendar は範囲外を選ばせず、矢印で移動する', () => {
    const el = create('tl-calendar', `value="2026-04-15" min="2026-04-10" blocked-dates='["2026-04-16"]'`);
    const { spy, detail } = listen(el, 'tl-change');
    const day = (label: string) => all(el, '.tl-calendar__day:not([data-outside])').find((button) => button.textContent === label)!;
    day('9').click();
    day('16').click();
    expect(spy).not.toHaveBeenCalled();
    day('15').focus();
    press('ArrowDown', {}, day('15'));
    expect(el.shadowRoot!.activeElement).toBe(day('22'));
    day('22').click();
    expect(detail()).toEqual({ value: '2026-04-22' });
  });

  it('tl-date-picker は和暦を読み、カレンダーからも選べる', () => {
    const el = create('tl-date-picker', 'label="希望日" value="2026-04-01"');
    const { detail, spy } = listen(el, 'tl-change');
    const input = inner<HTMLInputElement>(el, 'input');
    input.focus();
    type(input, 'R8.5.10');
    input.blur();
    expect(detail()).toEqual({ value: '2026-05-10' });
    inner(el, '#toggle').click();
    const calendar = inner(el, 'tl-calendar');
    all(calendar, '.tl-calendar__day:not([data-outside])')[0]!.click();
    expect(el.value).toBe('2026-05-01');
    expect(spy).toHaveBeenCalledTimes(2);
    expect(el.shadowRoot!.querySelector('tl-calendar')).toBeNull();
    expect(input.value).toBe('2026/05/01');
  });
});

describe('重ねて出す部品', () => {
  it('tl-drawer は tl-close を取り消すと開いたままになる', () => {
    const el = create('tl-drawer', 'heading="絞り込み"', '<button data-tl-close>閉じる</button>');
    const opened = listen(el, 'tl-open');
    el.show();
    expect(opened.spy).toHaveBeenCalledOnce();
    expect(document.body.style.overflow).toBe('hidden');
    el.addEventListener('tl-close', (event) => event.preventDefault(), { once: true });
    $('button', el).click();
    expect(el.open).toBe(true);
    $('button', el).click();
    expect(el.open).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('tl-confirm-dialog は処理を待ち、失敗したら開いたまま知らせる', async () => {
    const el = create('tl-confirm-dialog', 'heading="削除" confirm-text="削除"');
    el.show();
    const confirm = inner<HTMLElementTagNameMap['tl-button']>(el, '#confirm');
    expect(confirm.disabled).toBe(true);
    type(inner<HTMLInputElement>(inner(el, 'tl-input'), 'input'), '削除');
    expect(confirm.disabled).toBe(false);
    let fail = true;
    el.addEventListener('tl-confirm', (event) =>
      (event as CustomEvent).detail.waitUntil(fail ? Promise.reject(new Error('x')) : Promise.resolve()));
    confirm.click();
    expect(confirm.loading).toBe(true);
    await vi.waitFor(() => expect(confirm.loading).toBe(false));
    expect(el.open).toBe(true);
    expect(inner(el, '[role="alert"]').textContent).toContain('処理できませんでした');
    fail = false;
    confirm.click();
    await vi.waitFor(() => expect(el.open).toBe(false));
  });

  it('tl-menu はキーで移動して選び、ボタンに戻る', () => {
    const el = create('tl-menu', `label="操作" items='[{"id":"copy","label":"Copy"},{"id":"x","label":"X","disabled":true},{"id":"delete","label":"Delete"}]'`);
    const { detail } = listen(el, 'tl-select');
    const trigger = inner(el, '#trigger');
    trigger.focus();
    press('ArrowDown', {}, trigger);
    expect(el.open).toBe(true);
    const items = all(el, '[role="menuitem"]');
    expect(el.shadowRoot!.activeElement).toBe(items[0]);
    press('ArrowDown', {}, items[0]);
    expect(el.shadowRoot!.activeElement).toBe(items[2]);
    items[2]!.click();
    expect(detail()).toEqual({ id: 'delete' });
    expect(el.open).toBe(false);
    expect(el.shadowRoot!.activeElement).toBe(trigger);
  });

  it('tl-popover は外側を押すか、中の data-tl-close で閉じる', () => {
    const el = create('tl-popover', 'label="絞り込み"', '<button data-tl-close>適用</button>');
    inner(el, '#trigger').click();
    expect(document.activeElement).toBe($('button', el));
    $('button', el).dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    expect(el.open).toBe(true);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(el.open).toBe(false);
    el.show();
    $('button', el).click();
    expect(el.open).toBe(false);
  });

  it('toast() は場所を用意し、時間で消え、触れている間は残る', () => {
    vi.useFakeTimers();
    const id = toast({ title: '保存しました', variant: 'success' });
    const region = $('tl-toast') as HTMLElementTagNameMap['tl-toast'];
    region.toast({ id, title: '更新しました' });
    expect(texts(region, '.tl-toast__title')).toEqual(['更新しました']);
    inner(region, 'section').dispatchEvent(new Event('pointerenter'));
    vi.advanceTimersByTime(9000);
    expect(all(region, '.tl-toast__toast')).toHaveLength(1);
    inner(region, 'section').dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(5000);
    expect(all(region, '.tl-toast__toast')).toHaveLength(0);
    vi.useRealTimers();
  });

  it('tl-command-palette は ⌘K で開き、絞り込んで実行する', () => {
    const el = create('tl-command-palette', `commands='[{"id":"new","label":"新規","keywords":"new"},{"id":"set","label":"設定"}]'`);
    const { detail } = listen(el, 'tl-select');
    press('k', { metaKey: true }, document.body);
    expect(el.open).toBe(true);
    const input = inner<HTMLInputElement>(el, 'input');
    type(input, '設');
    expect(texts(el, '[role="option"]')).toEqual(['設定']);
    press('Enter', {}, input);
    expect(detail()).toEqual({ id: 'set' });
    expect(el.open).toBe(false);
  });
});

describe('一覧と案内', () => {
  const rows = [{ name: 'B', n: 2 }, { name: 'A', n: 10 }, { name: 'C', n: null }];
  it('tl-data-table は並べ替え、検索し、ページを分ける', () => {
    const el = create('tl-data-table', 'caption="表" searchable page-size="2"');
    Object.assign(el, { columns: [{ key: 'name', header: '名前' }, { key: 'n', header: '数', sortable: true }], rows });
    const names = () => texts(el, 'tbody td:first-child');
    const sorted = listen(el, 'tl-sort');
    const paged = listen(el, 'tl-change');
    expect(names()).toEqual(['B', 'A']);
    byText('button', '数', el.shadowRoot!).click();
    byText('button', '数', el.shadowRoot!).click();
    expect(names()).toEqual(['A', 'B']);
    expect(sorted.detail()).toEqual({ sort: { key: 'n', direction: 'desc' } });
    all(inner(el, 'tl-pagination'), 'button').at(-1)!.click();
    expect(names()).toEqual(['C']);
    expect(paged.detail()).toEqual({ page: 2 });
    const search = inner(el, 'tl-input');
    type(inner<HTMLInputElement>(search, 'input'), 'b');
    expect(names()).toEqual(['B']);
    expect(paged.spy).toHaveBeenCalledOnce();
  });

  it('tl-tree-view は開閉と選択を分けて知らせる', () => {
    const el = create('tl-tree-view', `label="文書" nodes='[{"id":"a","label":"A","children":[{"id":"b","label":"B"}]}]'`);
    const toggled = listen(el, 'tl-toggle');
    const changed = listen(el, 'tl-change');
    const row = () => all(el, '[role="treeitem"]');
    row()[0]!.focus();
    press('ArrowRight', {}, row()[0]);
    expect(toggled.detail()).toEqual({ id: 'a', open: true, expanded: ['a'] });
    press('ArrowRight', {}, row()[0]);
    press('Enter', {}, row()[1]);
    expect(changed.detail()).toEqual({ value: 'b' });
  });

  it('tl-side-nav・tl-breadcrumb・tl-pagination・tl-tag の操作が届く', () => {
    const nav = create('tl-side-nav', `value="a" groups='[{"items":[{"id":"a","label":"A"},{"id":"b","label":"B"}]}]'`);
    const changed = listen(nav, 'tl-change');
    all(nav, 'button')[1]!.click();
    expect(changed.detail()).toEqual({ value: 'b' });

    const crumbs = create('tl-breadcrumb', 'max-items="3"');
    crumbs.items = ['1', '2', '3', '4', '5'].map((label) => ({ label, id: label }));
    expect(all(crumbs, 'li')).toHaveLength(3);
    inner(crumbs, '[aria-label="省略した階層を表示"]').click();
    expect(all(crumbs, 'li')).toHaveLength(5);

    const steps = create('tl-stepper', `clickable current="1" items='[{"id":"a","label":"A"},{"id":"b","label":"B","error":true,"description":"補足"}]'`);
    const stepped = listen(steps, 'tl-select');
    expect(all(steps, 'li').map((li) => li.dataset.state)).toEqual(['done', 'error']);
    expect(all(steps, 'button')).toHaveLength(1);
    inner(steps, 'button').click();
    expect(stepped.detail()).toEqual({ id: 'a', index: 0 });

    const tag = create('tl-tag', 'removable', '契約');
    expect(inner(tag, 'button').getAttribute('aria-label')).toBe('契約を削除');
    inner(tag, 'button').click();
    expect(tag.isConnected).toBe(false);
  });

  it('tl-slider は touch-action: pan-y を持ち、thumb-only-touch でつまみ外のタッチを無視する', () => {
    const slider = create('tl-slider', 'label="音量" value="50" min="0" max="100" thumb-only-touch');
    expect(slider.shadowRoot!.querySelector('style')?.textContent ?? (slider.constructor as { styles?: string }).styles).toContain(
      'touch-action: pan-y;',
    );
    const input = inner<HTMLInputElement>(slider, 'input');
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 200,
      bottom: 18,
      width: 200,
      height: 18,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    const onInput = listen(slider, 'tl-input');
    const onChange = listen(slider, 'tl-change');

    // つまみ中心（約 100px）から離れた位置（20px）をタッチ
    const farTouch = new Event('touchstart', { bubbles: true });
    Object.defineProperty(farTouch, 'touches', { value: [{ clientX: 20 }] });
    input.dispatchEvent(farTouch);
    input.value = '10';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    expect(slider.value).toBe(50);
    expect(input.value).toBe('50');
    expect(onInput.spy).not.toHaveBeenCalled();
    expect(onChange.spy).not.toHaveBeenCalled();

    // つまみ付近（105px）をタッチした場合は値が更新される
    const nearTouch = new Event('touchstart', { bubbles: true });
    Object.defineProperty(nearTouch, 'touches', { value: [{ clientX: 105 }] });
    input.dispatchEvent(nearTouch);
    input.value = '80';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
    expect(slider.value).toBe(80);
    expect(onInput.detail()).toEqual({ value: 80 });
    expect(onChange.detail()).toEqual({ value: 80 });
  });
});
