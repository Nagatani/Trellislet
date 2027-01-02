// src/components から `npm run generate` で生成。直接編集しない。
import { useId, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { useLocale } from './lib/useLocale';
import './LedgerTable.css';

export interface LedgerColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row, index: number) => ReactNode;
  /** `number` は右寄せにして、桁の幅をそろえる。 */
  align?: 'start' | 'center' | 'number';
  width?: string;
}

export interface LedgerTotal {
  label: ReactNode;
  value: ReactNode;
  /** 合計など、いちばん強く見せる行。 */
  strong?: boolean;
}

export interface LedgerTableProps<Row> {
  columns: LedgerColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row, index: number) => string;
  /** 表の題名。 */
  caption: ReactNode;
  /** 題名を見た目から隠し、読み上げだけに残す。 */
  hideCaption?: boolean;
  /** 表の右上に置く「単位：円」など。 */
  unit?: ReactNode;
  /** 小計・消費税・合計など。右端の列に値を置く。 */
  totals?: LedgerTotal[];
  /** `grid` は縦横の罫線、`ruled` は横線だけ、`striped` は 1 行おきの地色。 */
  variant?: 'grid' | 'ruled' | 'striped';
  size?: 'sm' | 'md' | 'lg';
  /** 行番号の列を付ける。 */
  numbered?: boolean;
  /** 明細がこの行数に満たないとき、空の行で埋める。 */
  minRows?: number;
  empty?: ReactNode;
  className?: string;
}

/** 見積書や会計の明細のような、罫線のある表。並べ替えや選択が要るなら DataTable を使う。 */
export function LedgerTable<Row>({
  columns,
  rows,
  rowKey,
  caption,
  hideCaption = false,
  unit,
  totals = [],
  variant = 'grid',
  size = 'md',
  numbered = false,
  minRows = 0,
  empty = '明細はありません',
  className,
}: LedgerTableProps<Row>) {
  const { t } = useLocale();
  empty = t(empty);
  const captionId = useId();
  const span = columns.length + (numbered ? 1 : 0);
  const blanks = Math.max(0, minRows - Math.max(rows.length, 1));
  return (
    <div className={cx('tl-ledger-table', className)} data-variant={variant} data-size={size}>
      {unit && <p className="tl-ledger-table__unit">{unit}</p>}
      {/* 狭い画面では、フォーカスして矢印キーで横に動かす */}
      <div className="tl-ledger-table__scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
        <table className="tl-ledger-table__table">
          <caption id={captionId} className="tl-ledger-table__caption" data-hidden={hideCaption || undefined}>
            {caption}
          </caption>
          <thead>
            <tr>
              {numbered && (
                <th scope="col" className="tl-ledger-table__head" data-align="center">
                  No.
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className="tl-ledger-table__head"
                  data-align={column.align === 'number' ? 'center' : column.align}
                  style={{ width: column.width, minWidth: column.width }}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={rowKey(row, index)} className="tl-ledger-table__row">
                {numbered && (
                  <td className="tl-ledger-table__cell" data-align="center">
                    {index + 1}
                  </td>
                )}
                {columns.map((column) => (
                  <td key={column.id} className="tl-ledger-table__cell" data-align={column.align}>
                    {column.cell(row, index)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr className="tl-ledger-table__row">
                <td className="tl-ledger-table__cell" data-align="center" colSpan={span}>
                  {empty}
                </td>
              </tr>
            )}
            {Array.from({ length: blanks }, (_, index) => (
              <tr key={`blank-${index}`} className="tl-ledger-table__row" aria-hidden="true">
                {Array.from({ length: span }, (_cell, cell) => (
                  <td key={cell} className="tl-ledger-table__cell">
                    &nbsp;
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {totals.length > 0 && (
            <tfoot>
              {totals.map((total, index) => (
                <tr key={index} className="tl-ledger-table__total" data-strong={total.strong || undefined}>
                  <th scope="row" className="tl-ledger-table__cell" data-align="number" colSpan={Math.max(1, span - 1)}>
                    {total.label}
                  </th>
                  <td className="tl-ledger-table__cell" data-align="number">
                    {total.value}
                  </td>
                </tr>
              ))}
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
