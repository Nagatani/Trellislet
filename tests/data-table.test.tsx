import { describe, expect, it } from 'vitest';
import { useState } from 'react';
import { DataTable, getPageRange, type DataTableColumn, type DataTableState, type RowKey } from '../src/components';
import type { TlDataTable } from '../src/web-components';
import '../src/web-components/tl-data-table';
import { $, $$, byText, click, mount, render, type } from './helpers';

interface Row {
  id: number;
  name: string;
  amount: number | null;
}

const rows: Row[] = [
  { id: 1, name: '項目10', amount: 200 },
  { id: 2, name: '項目2', amount: null },
  { id: 3, name: '項目1', amount: 1000 },
  { id: 4, name: '項目3', amount: 30 },
];
const columns: DataTableColumn<Row>[] = [
  { key: 'name', header: '名前', sortable: true },
  { key: 'amount', header: '金額', sortable: true, align: 'end' },
];
const names = () => $$('tbody tr').map((row) => row.firstElementChild?.textContent);
const table = (props = {}) => (
  <DataTable caption="取引" columns={columns} rows={rows} rowKey={(row) => row.id} {...props} />
);

describe('DataTable', () => {
  it('アイコンを差し替えられ、渡さなかったものは既定のまま', () => {
    render(table({ searchable: true, icons: { search: <i id="search" />, asc: <i id="asc" /> } }));
    expect($('#search').closest('div')?.querySelector('input')).not.toBeNull();
    const header = byText('button', '名前');
    expect(header.querySelector('svg')).not.toBeNull();
    click(header);
    expect(header.querySelector('#asc')).not.toBeNull();
    click(header);
    expect(header.querySelector('svg')).not.toBeNull();
  });

  it('ページの移動を知らせる', () => {
    const pages: number[] = [];
    render(table({ pageSize: 2, onPageChange: (page: number) => pages.push(page) }));
    click($('[aria-label="次のページ"]'));
    expect(pages).toEqual([2]);
    expect(names()).toEqual(['項目1', '項目3']);
  });

  it('昇順 → 降順 → 元の並びと切り替わり、aria-sort に反映される', () => {
    render(table());
    const header = $('th');
    expect(header.getAttribute('aria-sort')).toBe('none');
    click(byText('button', '名前'));
    expect(names()).toEqual(['項目1', '項目2', '項目3', '項目10']); // 数字は自然順
    expect(header.getAttribute('aria-sort')).toBe('ascending');
    click(byText('button', '名前'));
    expect(names()).toEqual(['項目10', '項目3', '項目2', '項目1']);
    expect(header.getAttribute('aria-sort')).toBe('descending');
    click(byText('button', '名前'));
    expect(names()).toEqual(['項目10', '項目2', '項目1', '項目3']);
    expect(header.getAttribute('aria-sort')).toBe('none');
  });

  it('数値を大小で並べ、空の値は昇順でも降順でも末尾に置く', () => {
    render(table());
    click(byText('button', '金額'));
    expect(names()).toEqual(['項目3', '項目10', '項目1', '項目2']);
    click(byText('button', '金額'));
    expect(names()).toEqual(['項目1', '項目10', '項目3', '項目2']);
  });

  it('元の配列を書き換えない', () => {
    const before = [...rows];
    render(table({ defaultSort: { key: 'name', direction: 'asc' } }));
    expect(rows).toEqual(before);
  });

  it('検索で絞り込み、該当がなければその旨を表示する', () => {
    render(table({ searchable: true }));
    type($<HTMLInputElement>('input'), '項目1');
    expect(names()).toEqual(['項目10', '項目1']);
    type($<HTMLInputElement>('input'), 'なし');
    expect($('tbody').textContent).toContain('該当するデータがありません');
  });

  it('ページを送り、検索すると先頭のページに戻る', () => {
    render(table({ pageSize: 3, searchable: true }));
    click($('[aria-label="次のページ"]'));
    expect(names()).toEqual(['項目3']);
    expect($('[role="status"]').textContent).toBe('4 件中 4–4 件');
    type($<HTMLInputElement>('input'), '項目');
    expect(names()).toHaveLength(3);
  });
});

describe('getPageRange', () => {
  it('ページ数が変わらない限り、表示する要素の数も変わらない', () => {
    expect(getPageRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageRange(1, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
    expect(getPageRange(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    expect(getPageRange(20, 20)).toEqual([1, null, 16, 17, 18, 19, 20]);
    for (let page = 1; page <= 20; page++) {
      const range = getPageRange(page, 20);
      expect(range).toHaveLength(7);
      expect(range).toContain(page);
    }
  });
});

describe('DataTable の行の選択', () => {
  const box = (label: string) => $<HTMLInputElement>(`input[aria-label="${label}"]`);
  const status = () => $('[role="status"]').textContent;
  function Selectable(props: { disabled?: number }) {
    const [selected, setSelected] = useState<RowKey[] | 'all'>([]);
    return table({
      pageSize: 2,
      selection: { selected, onChange: setSelected, isDisabled: (row: Row) => row.id === props.disabled, actions: <button type="button">まとめて外す</button> },
    });
  }

  it('見出しはこのページだけを選び、続けて全件を選べる', () => {
    render(<Selectable />);
    expect(status()).toBe('選択していません');
    expect($$('button').some((button) => button.textContent === 'まとめて外す')).toBe(false);
    click(box('項目10を選ぶ'));
    expect(status()).toBe('1 件を選択中');
    expect(box('このページの 2 件を選ぶ').indeterminate).toBe(true);
    click(box('このページの 2 件を選ぶ'));
    expect(status()).toBe('2 件を選択中');
    byText('button', 'まとめて外す');
    click(byText('button', '4 件すべてを選ぶ'));
    expect(status()).toBe('4 件を選択中');
    expect(document.activeElement).toBe($('[aria-label="取引の選択"]'));
    // 別のページへ移っても、選んだまま
    click($('[aria-label="次のページ"]'));
    expect(box('項目1を選ぶ').checked).toBe(true);
    click(byText('button', '選択を外す'));
    expect(status()).toBe('選択していません');
  });

  it('選べない行は、まとめて選ぶときも除く', () => {
    render(<Selectable disabled={2} />);
    expect(box('項目2を選ぶ').disabled).toBe(true);
    click(box('このページの 1 件を選ぶ'));
    click(byText('button', '4 件すべてを選ぶ'));
    expect(status()).toBe('3 件を選択中');
  });
});

describe('DataTable のサーバー側の処理', () => {
  function Remote({ onChange, loading = false }: { onChange: (state: DataTableState) => void; loading?: boolean }) {
    const [state, setState] = useState<DataTableState>({ page: 1, sort: null, query: '' });
    const [selected, setSelected] = useState<RowKey[] | 'all'>([]);
    return table({
      rows: rows.slice(0, 2), pageSize: 2, searchable: true, loading, selection: { selected, onChange: setSelected },
      server: { total: 57, state, onChange: (next: DataTableState) => { setState(next); onChange(next); } },
    });
  }

  it('渡した行をそのまま出し、条件の変化だけを知らせる', () => {
    const states: DataTableState[] = [];
    const { rerender } = render(<Remote onChange={(state) => states.push(state)} />);
    expect(names()).toHaveLength(2);
    expect($$('[role="status"]').at(-1)!.textContent).toBe('57 件中 1–2 件');
    click($('[aria-label="次のページ"]'));
    click(byText('button', '金額'));
    expect(states).toEqual([{ page: 2, sort: null, query: '' }, { page: 1, sort: { key: 'amount', direction: 'asc' }, query: '' }]);
    type($('input[type="search"]'), 'x');
    expect(states.at(-1)).toEqual({ page: 1, sort: { key: 'amount', direction: 'asc' }, query: 'x' });
    expect($$('tbody tr')).toHaveLength(2);
    // 次の行を待つ間も、前の行とページ送りを残す
    rerender(<Remote onChange={() => {}} loading />);
    expect($$('tbody tr')).toHaveLength(2);
    expect($('table').getAttribute('aria-busy')).toBe('true');
    $('[aria-label="次のページ"]');
  });

  it('手元にない行も含めて、条件に合うものすべてを選べる', () => {
    render(<Remote onChange={() => {}} />);
    click($('input[aria-label="このページの 2 件を選ぶ"]'));
    click(byText('button', '57 件すべてを選ぶ'));
    expect($('[role="status"]').textContent).toBe('条件に合う 57 件すべてを選択中');
    expect($$<HTMLInputElement>('tbody input').every(({ checked, disabled }) => checked && disabled)).toBe(true);
  });
});

describe('DataTable の列の表示', () => {
  it('列を隠しても、検索の対象には残る。先頭の列は隠せない', () => {
    function Columns() {
      const [hidden, setHidden] = useState<string[]>([]);
      return table({ searchable: true, columnVisibility: { hidden, onChange: setHidden } });
    }
    render(<Columns />);
    click(byText('button', '表示する列'));
    const boxes = $$<HTMLInputElement>('[role="dialog"] input');
    expect(boxes.map(({ disabled }) => disabled)).toEqual([true, false]);
    click(boxes[1]!);
    expect($$('thead th')).toHaveLength(1);
    type($('input[type="search"]'), '1000');
    expect(names()).toEqual(['項目1']);
  });
});

describe('tl-data-table の選択とサーバー側の処理', () => {
  const make = (attributes: string) =>
    mount<TlDataTable>(`<tl-data-table caption="取引" page-size="2" selectable ${attributes} columns='[{"key":"name","header":"名前","sortable":true},{"key":"amount","header":"金額"}]' rows='${JSON.stringify(rows)}'></tl-data-table>`);
  const status = (table: TlDataTable) => $('.tl-data-table__selection [role="status"]', table.shadowRoot!).textContent;
  const check = (table: TlDataTable, label: string) => $(`tl-checkbox[aria-label="${label}"]`, table.shadowRoot!).click();

  it('行・ページ・全件の順に選べる', () => {
    const table = make('');
    const seen: unknown[] = [];
    table.addEventListener('tl-selection', (event) => seen.push((event as CustomEvent).detail.selected));
    check(table, '項目10を選ぶ');
    check(table, 'このページの 2 件を選ぶ');
    expect(status(table)).toBe('2 件を選択中');
    byText('button', '4 件すべてを選ぶ', table.shadowRoot!).click();
    byText('button', '選択を外す', table.shadowRoot!).click();
    expect(seen).toEqual([[1], [1, 2], [1, 2, 3, 4], []]);
  });

  it('remote では、渡した行をそのまま出し、条件の変化だけを知らせる', () => {
    const table = make('remote total="57"');
    const queries: unknown[] = [];
    table.addEventListener('tl-query', (event) => queries.push((event as CustomEvent).detail));
    expect($$('tbody tr', table.shadowRoot!)).toHaveLength(4);
    byText('button', '名前', table.shadowRoot!).click();
    expect(queries).toEqual([{ page: 1, sort: { key: 'name', direction: 'asc' }, query: '' }]);
    check(table, 'このページの 4 件を選ぶ');
    byText('button', '57 件すべてを選ぶ', table.shadowRoot!).click();
    expect(table.selected).toBe('all');
    expect(status(table)).toBe('条件に合う 57 件すべてを選択中');
  });

  it('列を隠せる', () => {
    const table = make('column-picker');
    table.hiddenColumns = ['amount'];
    expect($$('thead th', table.shadowRoot!)).toHaveLength(2);
  });
});
