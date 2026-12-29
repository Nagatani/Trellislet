import { Alert, Badge, Button, Card, DataTable, EmptyState, PageHeader, ProgressBar, Stat, type DataTableColumn } from '../components';
import { useLoad, wait } from './useLoad';
import './screens.css';

interface Sale {
  id: string;
  item: string;
  quantity: number;
  amount: number;
  stock: number;
}

export interface Summary {
  stats: Array<{ label: string; value: string; unit?: string; change?: string; trend?: 'up' | 'down' | 'flat'; tone?: 'positive' | 'negative' | 'neutral' }>;
  goal: { label: string; value: number; max: number };
  /** 対応が要ること。なければ空にする。 */
  notices: Array<{ id: string; title: string; description: string }>;
  sales: Sale[];
}

const SAMPLE: Summary = {
  stats: [
    { label: '売上', value: '1,284,000', unit: '円', change: '+12.4%', trend: 'up' },
    { label: '注文', value: '86', unit: '件', change: '+4 件', trend: 'up' },
    { label: '返品', value: '3', unit: '件', change: '+1 件', trend: 'up', tone: 'negative' },
  ],
  goal: { label: '今月の売上目標', value: 1284000, max: 1500000 },
  notices: [{ id: 'stock', title: '在庫が残りわずかです', description: 'ウールの毛布は、あと 3 点です。' }],
  sales: [
    { id: 'P-01', item: 'ウールの毛布', quantity: 41, amount: 360800, stock: 3 },
    { id: 'P-02', item: '木のスツール', quantity: 28, amount: 504000, stock: 24 },
    { id: 'P-03', item: '陶器のマグ', quantity: 62, amount: 136400, stock: 80 },
    { id: 'P-04', item: 'リネンのカーテン', quantity: 19, amount: 282800, stock: 12 },
  ],
};

const COLUMNS: DataTableColumn<Sale>[] = [
  { key: 'item', header: '商品', sortable: true, nowrap: true },
  { key: 'quantity', header: '販売数', sortable: true, align: 'end' },
  { key: 'amount', header: '売上（円）', sortable: true, align: 'end', render: ({ amount }) => amount.toLocaleString('ja-JP') },
  {
    key: 'stock',
    header: '在庫',
    sortable: true,
    align: 'end',
    nowrap: true,
    render: ({ stock }) => (stock < 10 ? <Badge variant="warning">残り {stock}</Badge> : stock),
  },
];

const loadSample = () => wait().then(() => SAMPLE);

export interface DashboardScreenProps {
  load?: () => Promise<Summary>;
}

export function DashboardScreen({ load = loadSample }: DashboardScreenProps) {
  const { data, loading, failed, reload } = useLoad(load);
  if (failed) {
    return (
      <div className="screen">
        <PageHeader title="今月の状況" />
        <Alert
          variant="danger"
          title="集計を読み込めませんでした"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              もう一度読み込む
            </Button>
          }
        >
          通信の状態を確かめてください。
        </Alert>
      </div>
    );
  }
  return (
    <div className="screen" aria-busy={loading}>
      <PageHeader title="今月の状況" description="前の月の同じ日までと比べています。" />
      <div className="screen-stats">
        {(data?.stats ?? ['売上', '注文', '返品'].map((label) => ({ label, value: '' }))).map((stat) => (
          <Stat key={stat.label} {...stat} loading={loading} />
        ))}
      </div>
      {data?.notices.map(({ id, title, description }) => (
        <Alert key={id} variant="warning" title={title}>
          {description}
        </Alert>
      ))}
      <div className="screen-split">
        <Card title="商品ごとの売上" headingLevel={2}>
          <DataTable
            caption="商品ごとの売上"
            columns={COLUMNS}
            rows={data?.sales ?? []}
            rowKey={({ id }) => id}
            defaultSort={{ key: 'amount', direction: 'desc' }}
            loading={loading}
            empty={<EmptyState title="今月の売上はまだありません" description="注文が入ると、ここに並びます。" />}
          />
        </Card>
        <Card title="目標" headingLevel={2} loading={loading}>
          {data && <ProgressBar label={data.goal.label} value={data.goal.value} max={data.goal.max} showValue />}
        </Card>
      </div>
    </div>
  );
}
