import { useState } from 'react';
import { approvals, lineColumns, lines, lineTotals } from '../entries-more';
import type { Lib } from '../state';
import { TemplateFrame } from './TemplateFrame';

const STEPS = [
  { id: 'draft', label: '起案' },
  { id: 'manager', label: '課長' },
  { id: 'director', label: '部長' },
  { id: 'president', label: '社長' },
];

function Application({ lib }: { lib: Lib }) {
  const { toast } = lib.useToast();
  const [asking, setAsking] = useState(false);
  const [approved, setApproved] = useState(false);
  const slots = approvals.map((slot) => (approved && slot.id === 'president' ? { ...slot, name: '田中', date: '26.4.3' } : slot));

  return (
    <div className="dx-stack-lg">
      <lib.PageHeader
        variant="rule"
        headingLevel={2}
        navigation={<lib.Breadcrumb items={[{ label: '電子決裁', href: '#/templates/application' }, { label: '承認待ち', href: '#/templates/application' }, { label: 'GA-2026-0412' }]} />}
        eyebrow="営業第一部"
        title="稟議書"
        status={<lib.Badge variant={approved ? 'success' : 'warning'}>{approved ? '決裁済み' : '決裁待ち'}</lib.Badge>}
        meta={[{ label: '起案日', value: '2026/04/01' }, { label: '決裁期限', value: '2026/04/10' }]}
        actions={
          <lib.ButtonGroup label="書類の操作" attached={false}>
            <lib.Menu label="その他" items={[{ id: 'print', label: '印刷する', onSelect: () => window.print() }]} />
            <lib.Button disabled={approved} onClick={() => setAsking(true)}>
              決裁する
            </lib.Button>
          </lib.ButtonGroup>
        }
      />
      <lib.Stepper variant="arrow" steps={STEPS} current={approved ? 4 : 3} label="決裁の経路" />
      <lib.DocumentSheet
        variant="form"
        headingLevel={3}
        title="業務用パソコンの更新について"
        reference="文書番号 GA-2026-0412"
        aside={<lib.ApprovalStamps slots={slots} size="sm" heading="決裁" />}
        footer="保存期間：7 年"
      >
        <div className="dx-stack-lg">
          <lib.DescriptionList
            columns={2}
            items={[
              { term: '起案者', description: '佐藤 花子' },
              { term: '希望納期', description: '令和 8 年 5 月 15 日' },
              { term: '購入先', description: 'あおば電機株式会社' },
              { term: '予算区分', description: '設備費' },
              { term: '理由', description: '現行機の保守が 6 月末に終了するため、営業担当 12 名分を更新します。', wide: true },
            ]}
          />
          <lib.LedgerTable caption="購入の内訳" unit="単位：円" numbered columns={lineColumns} rows={lines} rowKey={(row) => row.name} totals={lineTotals} />
        </div>
      </lib.DocumentSheet>
      <lib.Card title="経過" headingLevel={3}>
        <lib.Timeline
          variant="ledger"
          size="sm"
          items={[
            ...(approved ? [{ id: 'done', time: '4 月 3 日 9:00', title: '田中 社長が決裁', tone: 'success' as const }] : []),
            { id: 'director', time: '4 月 2 日 10:05', title: '高橋 部長が承認', tone: 'success' },
            { id: 'manager', time: '4 月 1 日 16:40', title: '鈴木 課長が承認', description: '見積書を確認しました。', tone: 'success' },
            { id: 'draft', time: '4 月 1 日 9:30', title: '佐藤 花子が起案' },
          ]}
        />
      </lib.Card>
      <lib.ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        onConfirm={() => {
          setApproved(true);
          toast({ variant: 'success', title: '決裁しました' });
        }}
        title="この稟議を決裁しますか"
        description="決裁すると、購入の手続きに進みます。"
        confirmLabel="決裁する"
      />
    </div>
  );
}

export function ApplicationPage() {
  return (
    <TemplateFrame title="稟議書の例" summary="申請・審査・決裁の画面を、帳票の部品で組んだものです。テーマを Formal か Classic にすると、より書類らしくなります。">
      {(lib) => <Application lib={lib} />}
    </TemplateFrame>
  );
}
