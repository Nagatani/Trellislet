import { describe, expect, it } from 'vitest';
import { DataTable, getPageRange, type DataTableColumn } from '../src/components';
import { $, $$, byText, click, render, type } from './helpers';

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
