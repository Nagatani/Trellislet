import { useState } from 'react';
import {
  Alert, Badge, Breadcrumb, Button, Card, ConfirmDialog, DescriptionList, PageHeader, Skeleton, Timeline, useToast, type TimelineItem,
} from '../components';
import { useLoad, wait } from './useLoad';
import './screens.css';

export interface Order {
  id: string;
  customer: string;
  item: string;
  amount: number;
  status: '発送待ち' | '発送済み';
  address: string;
  history: TimelineItem[];
}

const SAMPLE: Order = {
  id: 'A-1042',
  customer: '佐藤 花子',
  item: 'ウールの毛布 × 2',
  amount: 17600,
  status: '発送待ち',
  address: '東京都千代田区丸の内 1-1-1',
  history: [
    { id: 'paid', time: '1 月 8 日 10:12', title: '支払いを確認', tone: 'success' },
    { id: 'ordered', time: '1 月 8 日 10:05', title: '注文を受け付け' },
  ],
};

const loadSample = () => wait().then(() => SAMPLE);

export interface DetailScreenProps {
  load?: () => Promise<Order>;
  /** 主な操作。失敗したら例外を投げる。 */
  ship?: (order: Order) => Promise<void>;
  /** 取り消せない削除。消した後の画面の移動も、ここで行う。失敗したら例外を投げる。 */
  remove?: (order: Order) => Promise<void>;
  listHref?: string;
}

export function DetailScreen({ load = loadSample, ship = () => wait(), remove = () => wait(), listHref = '#' }: DetailScreenProps) {
  const { toast } = useToast();
  const { data: order, failed, reload, setData } = useLoad(load);
  const [sending, setSending] = useState(false);
  const [asking, setAsking] = useState(false);

  if (failed) {
    return (
      <div className="screen">
        <PageHeader title="注文の詳細" navigation={<Breadcrumb items={[{ label: '注文', href: listHref }, { label: '詳細' }]} />} />
        <Alert
          variant="danger"
          title="注文を読み込めませんでした"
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
  if (!order) {
    return (
      <div className="screen" aria-busy="true">
        <PageHeader title="注文の詳細" description="読み込んでいます…" />
        <Card>
          <Skeleton lines={5} />
        </Card>
      </div>
    );
  }

  const waiting = order.status === '発送待ち';
  const markShipped = async () => {
    setSending(true);
    try {
      await ship(order);
      setData((prev) => ({
        ...prev,
        status: '発送済み',
        history: [{ id: 'shipped', time: 'たった今', title: '発送を記録', tone: 'success' }, ...prev.history],
      }));
      toast({ variant: 'success', title: '発送を記録しました' });
    } catch {
      toast({ variant: 'danger', title: '発送を記録できませんでした', description: '時間をおいて、もう一度お試しください。' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="screen">
      <PageHeader
        title={`注文 ${order.id}`}
        navigation={<Breadcrumb items={[{ label: '注文', href: listHref }, { label: order.id }]} />}
        status={<Badge variant={waiting ? 'warning' : 'success'}>{order.status}</Badge>}
        actions={
          waiting && (
            <Button loading={sending} onClick={() => void markShipped()}>
              発送済みにする
            </Button>
          )
        }
      />
      <div className="screen-split">
        <Card title="注文の内容" headingLevel={2}>
          <DescriptionList
            variant="ruled"
            items={[
              { term: '注文した人', description: order.customer },
              { term: '商品', description: order.item },
              { term: '金額', description: `${order.amount.toLocaleString('ja-JP')} 円` },
              { term: '届け先', description: order.address },
            ]}
          />
        </Card>
        <Card title="経過" headingLevel={2}>
          <Timeline size="sm" label="経過" items={order.history} />
        </Card>
      </div>
      {/* 取り消せない操作は、よく使う操作から離して置く */}
      <Card
        title="注文の削除"
        headingLevel={2}
        description="経過の記録も一緒に消えます。元には戻せません。"
        footer={
          <Button variant="danger" onClick={() => setAsking(true)}>
            注文を削除
          </Button>
        }
      />
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        onConfirm={() => remove(order)}
        variant="danger"
        title={`注文 ${order.id} を削除しますか`}
        description="この操作は元に戻せません。"
        confirmLabel="削除する"
        errorLabel="削除できませんでした。時間をおいて、もう一度お試しください。"
      />
    </div>
  );
}
