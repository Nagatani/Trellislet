import { useState } from 'react';
import type { BadgeProps, DataTableColumn } from '../../components';
import { DownloadIcon, SettingsIcon } from '../../components/lib/icons';
import type { Lib } from '../state';
import { TemplateFrame } from './TemplateFrame';

type Status = '完了' | '発送待ち' | '返金';
interface Order {
  id: string;
  customer: string;
  item: string;
  amount: number;
  status: Status;
  date: string;
}

const TONE: Record<Status, BadgeProps['variant']> = { 完了: 'success', 発送待ち: 'warning', 返金: 'danger' };
const yen = (value: number) => `¥${value.toLocaleString('ja-JP')}`;

const ORDERS: Order[] = (
  [
    ['山本 彩', 'リネンのシャツ', 8800, '完了'],
    ['中村 陽介', '帆布のトート', 5400, '発送待ち'],
    ['Grace Hopper', '革の名刺入れ', 12600, '完了'],
    ['小林 恵', '陶器のマグ', 2900, '返金'],
    ['加藤 亮', '真鍮のペン', 7200, '完了'],
    ['吉田 桜', 'ウールの毛布', 24800, '発送待ち'],
    ['Linus Berg', '木製トレイ', 4600, '完了'],
    ['山田 太郎', '和紙のノート', 1800, '完了'],
    ['佐々木 蓮', '鉄のフライパン', 9900, '発送待ち'],
    ['松本 葵', '硝子の花器', 6700, '完了'],
    ['井上 悠', '竹のかご', 5100, '完了'],
    ['木村 凛', '琺瑯のポット', 11200, '返金'],
  ] as const
).map(([customer, item, amount, status], index) => ({
  id: `T-${1048 - index}`,
  customer,
  item,
  amount,
  status,
  date: `2026-12-${String(23 - index).padStart(2, '0')}`,
}));

function Dashboard({ lib }: { lib: Lib }) {
  const { toast } = lib.useToast();
  const [status, setStatus] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [threshold, setThreshold] = useState(0);
  const rows = ORDERS.filter((order) => (status === 'all' || order.status === status) && order.amount >= threshold);

  const columns: DataTableColumn<Order>[] = [
    { key: 'id', header: '注文', sortable: true, nowrap: true },
    {
      key: 'customer',
      header: '顧客',
      sortable: true,
      render: (order) => (
        <span className="dx-person">
          <lib.Avatar name={order.customer} size="sm" />
          {order.customer}
        </span>
      ),
    },
    { key: 'item', header: '商品', nowrap: true },
    { key: 'amount', header: '金額', sortable: true, align: 'end', render: (order) => yen(order.amount) },
    {
      key: 'status',
      header: '状態',
      sortable: true,
      render: (order) => (
        <lib.Badge variant={TONE[order.status]} dot>
          {order.status}
        </lib.Badge>
      ),
    },
    { key: 'date', header: '日付', sortable: true, nowrap: true },
  ];

  const total = ORDERS.filter((order) => order.status !== '返金').reduce((sum, order) => sum + order.amount, 0);
  const waiting = ORDERS.filter((order) => order.status === '発送待ち').length;
  const refunded = ORDERS.filter((order) => order.status === '返金').length;

  return (
    <div className="dx-stack-lg">
      <div className="dx-stats">
        <lib.Card headingLevel={2} size="sm" title="売上" description="返金を除く合計">
          <p className="dx-stat">{yen(total)}</p>
        </lib.Card>
        <lib.Card headingLevel={2} size="sm" title="注文" description="12 月 12 日から">
          <p className="dx-stat">{ORDERS.length} 件</p>
        </lib.Card>
        <lib.Card headingLevel={2} size="sm" title="発送待ち" description="3 日以内に発送">
          <p className="dx-stat">{waiting} 件</p>
        </lib.Card>
        <lib.Card headingLevel={2} size="sm" title="返金" description={`注文の ${Math.round((refunded / ORDERS.length) * 100)}%`}>
          <p className="dx-stat">{refunded} 件</p>
        </lib.Card>
      </div>

      <div className="dx-split">
        <lib.Card headingLevel={2}
          title="注文"
          action={
            <div className="dx-row">
              <lib.Button size="sm" variant="outline" leadingIcon={<SettingsIcon />} onClick={() => setFilterOpen(true)}>
                絞り込み
              </lib.Button>
              <lib.Button
                size="sm"
                variant="outline"
                leadingIcon={<DownloadIcon />}
                onClick={() => toast({ title: `${rows.length} 件の書き出しを受け付けました`, description: 'この例では実際のファイルは作られません。' })}
              >
                書き出す
              </lib.Button>
            </div>
          }
        >
          <div className="dx-stack">
            <lib.Tabs
              label="注文の状態"
              variant="pill"
              size="sm"
              showPanel={false}
              value={status}
              onValueChange={setStatus}
              items={[
                { value: 'all', label: 'すべて' },
                { value: '発送待ち', label: '発送待ち' },
                { value: '完了', label: '完了' },
                { value: '返金', label: '返金' },
              ]}
            />
            <lib.DataTable key={status + threshold} caption="注文" columns={columns} rows={rows} rowKey={(order) => order.id} searchable searchPlaceholder="顧客名や商品名" pageSize={6} />
          </div>
        </lib.Card>

        <div className="dx-stack">
          <lib.Card headingLevel={2} title="今月の目標">
            <div className="dx-stack">
              <lib.ProgressBar label="売上" value={total} max={120000} showValue />
              <lib.ProgressBar label="発送の完了" value={ORDERS.length - waiting} max={ORDERS.length} showValue variant="success" />
              <lib.ProgressBar label="在庫の使用" value={86} showValue variant="warning" />
            </div>
          </lib.Card>
          <lib.Alert variant="warning" title="在庫が残りわずかです">
            ウールの毛布はあと 3 点です。
          </lib.Alert>
        </div>
      </div>

      <lib.Drawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="絞り込み"
        footer={
          <>
            <lib.Button variant="outline" onClick={() => setThreshold(0)}>
              解除
            </lib.Button>
            <lib.Button onClick={() => setFilterOpen(false)}>{rows.length} 件を表示</lib.Button>
          </>
        }
      >
        <lib.Slider label="金額の下限" min={0} max={20000} step={1000} value={threshold} onValueChange={setThreshold} formatValue={yen} />
      </lib.Drawer>
    </div>
  );
}

export function DashboardPage() {
  return (
    <TemplateFrame title="ダッシュボードの例" summary="集計・表・絞り込みを、部品だけで組んだ画面です。数値は架空のものです。">
      {(lib) => <Dashboard lib={lib} />}
    </TemplateFrame>
  );
}
