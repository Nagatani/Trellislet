import { useState } from 'react';
import {
  Alert, Badge, Button, Card, DataTable, EmptyState, Link, PageHeader, SegmentedControl, useToast, type DataTableColumn,
} from '../components';
import { useLoad, wait } from './useLoad';
import './screens.css';

export interface Member {
  id: string;
  name: string;
  email: string;
  status: '利用中' | '招待中' | '停止中';
  joined: string;
}

const SAMPLE: Member[] = [
  { id: 'M-001', name: '佐藤 花子', email: 'hanako@example.com', status: '利用中', joined: '2024-04-01' },
  { id: 'M-002', name: '鈴木 一郎', email: 'ichiro@example.com', status: '利用中', joined: '2024-06-15' },
  { id: 'M-003', name: '高橋 健', email: 'ken@example.com', status: '招待中', joined: '2026-01-08' },
  { id: 'M-004', name: '田中 美咲', email: 'misaki@example.com', status: '停止中', joined: '2023-09-22' },
  { id: 'M-005', name: '伊藤 翼', email: 'tsubasa@example.com', status: '利用中', joined: '2025-12-01' },
];

const TONE = { 利用中: 'success', 招待中: 'info', 停止中: 'neutral' } as const;
const FILTERS = ['すべて', '利用中', '招待中', '停止中'].map((value) => ({ value, label: value }));

const loadSample = () => wait().then(() => SAMPLE);

export interface ListScreenProps {
  load?: () => Promise<Member[]>;
  /** 一覧から外す。失敗したら例外を投げる。 */
  remove?: (member: Member) => Promise<void>;
  /** 外したものを元に戻す。 */
  restore?: (member: Member) => Promise<void>;
  hrefOf?: (member: Member) => string;
  onCreate?: () => void;
}

export function ListScreen({
  load = loadSample,
  remove = () => wait(0),
  restore = () => wait(0),
  hrefOf = ({ id }) => `#${id}`,
  onCreate,
}: ListScreenProps) {
  const { toast } = useToast();
  const { data = [], loading, failed, reload, setData } = useLoad(load);
  const [filter, setFilter] = useState('すべて');
  const rows = data.filter(({ status }) => filter === 'すべて' || status === filter);

  const undo = async (member: Member, index: number) => {
    try {
      await restore(member);
      setData((prev) => (prev.some(({ id }) => id === member.id) ? prev : [...prev.slice(0, index), member, ...prev.slice(index)]));
    } catch {
      toast({ variant: 'danger', title: `${member.name} さんを戻せませんでした`, description: '時間をおいて、もう一度お試しください。' });
    }
  };
  // 元に戻せる操作なので、確認は挟まず、結果と戻し方を知らせる
  const exclude = async (member: Member) => {
    const index = data.indexOf(member);
    try {
      await remove(member);
      setData((prev) => prev.filter(({ id }) => id !== member.id));
      toast({ title: `${member.name} さんを一覧から外しました`, action: { label: '元に戻す', onClick: () => void undo(member, index) } });
    } catch {
      toast({ variant: 'danger', title: `${member.name} さんを外せませんでした`, description: '時間をおいて、もう一度お試しください。' });
    }
  };

  const columns: DataTableColumn<Member>[] = [
    { key: 'name', header: '名前', sortable: true, nowrap: true, render: (member) => <Link href={hrefOf(member)}>{member.name}</Link> },
    { key: 'email', header: 'メールアドレス' },
    { key: 'status', header: '状態', sortable: true, nowrap: true, render: ({ status }) => <Badge variant={TONE[status]}>{status}</Badge> },
    { key: 'joined', header: '参加日', sortable: true, nowrap: true },
    {
      key: 'action',
      header: '操作',
      value: () => '',
      align: 'end',
      nowrap: true,
      render: (member) => (
        <Button size="sm" variant="ghost" aria-label={`${member.name} さんを外す`} onClick={() => void exclude(member)}>
          外す
        </Button>
      ),
    },
  ];

  return (
    <div className="screen">
      <PageHeader title="メンバー" description="このプロジェクトを見られる人の一覧です。" actions={<Button onClick={onCreate}>メンバーを招待</Button>} />
      {failed ? (
        <Alert
          variant="danger"
          title="メンバーを読み込めませんでした"
          action={
            <Button size="sm" variant="outline" onClick={reload}>
              もう一度読み込む
            </Button>
          }
        >
          通信の状態を確かめてください。
        </Alert>
      ) : !loading && data.length === 0 ? (
        <EmptyState variant="outline" title="メンバーはまだいません" description="右上の「メンバーを招待」から、一緒に使う人を加えられます。" />
      ) : (
        <Card>
          <div className="screen-stack">
            <div>
              <SegmentedControl label="状態" options={FILTERS} value={filter} onValueChange={setFilter} />
            </div>
            <DataTable
              key={filter}
              caption="メンバー"
              columns={columns}
              rows={rows}
              rowKey={({ id }) => id}
              loading={loading}
              searchable
              searchPlaceholder="名前やメールアドレス"
              pageSize={10}
              empty={
                <EmptyState
                  title="条件に合うメンバーはいません"
                  description="検索の言葉や、状態の絞り込みを変えてください。"
                  action={
                    filter !== 'すべて' && (
                      <Button size="sm" variant="outline" onClick={() => setFilter('すべて')}>
                        絞り込みを外す
                      </Button>
                    )
                  }
                />
              }
            />
          </div>
        </Card>
      )}
    </div>
  );
}
