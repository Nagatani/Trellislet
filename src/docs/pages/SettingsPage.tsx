import { useState } from 'react';
import type { Lib } from '../state';
import { TemplateFrame } from './TemplateFrame';

const TIMEZONES = [
  { value: 'tokyo', label: '東京 (UTC+9)' },
  { value: 'london', label: 'ロンドン (UTC+0)' },
  { value: 'newyork', label: 'ニューヨーク (UTC−5)' },
];

function Profile({ lib }: { lib: Lib }) {
  const { toast } = lib.useToast();
  const [name, setName] = useState('佐藤 花子');
  const [saving, setSaving] = useState(false);
  const error = name.trim() ? undefined : '表示名を入力してください';

  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast({ variant: 'success', title: 'プロフィールを保存しました' });
    }, 900);
  };

  return (
    <form
      className="dx-stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (!error && !saving) save();
      }}
    >
      <lib.Card headingLevel={2}
        title="プロフィール"
        description="ほかのメンバーに表示されます"
        footer={
          <lib.Button type="submit" loading={saving} disabled={Boolean(error)}>
            変更を保存
          </lib.Button>
        }
      >
        <div className="dx-stack">
          <div className="dx-row">
            <lib.Avatar name={name || '?'} size="lg" status="online" />
            <lib.Button variant="outline" size="sm" onClick={() => toast({ title: '画像の選択はこの例では動きません' })}>
              画像を変更
            </lib.Button>
          </div>
          <div className="dx-form-grid">
            <lib.TextInput label="表示名" required clearable value={name} onValueChange={setName} error={error} />
            <lib.TextInput label="メールアドレス" type="email" defaultValue="hanako@example.com" />
          </div>
          <lib.Textarea label="自己紹介" showCount maxLength={160} defaultValue="デザインシステムを担当しています。" />
          <div className="dx-form-grid">
            <lib.Select label="タイムゾーン" options={TIMEZONES} defaultValue="tokyo" />
          </div>
        </div>
      </lib.Card>
    </form>
  );
}

function Notifications({ lib }: { lib: Lib }) {
  const [enabled, setEnabled] = useState(true);
  return (
    <lib.Card headingLevel={2} title="通知" description="変更はすぐに反映されます">
      <div className="dx-stack">
        <lib.Switch variant="card" label="通知を受け取る" description="オフにすると、すべての通知が止まります" checked={enabled} onCheckedChange={setEnabled} />
        <lib.Switch variant="card" label="コメント" description="自分の投稿への返信" defaultChecked disabled={!enabled} />
        <lib.Switch variant="card" label="週ごとのまとめ" description="毎週月曜の朝に届きます" disabled={!enabled} />
        <lib.RadioGroup
          label="届け方"
          variant="card"
          orientation="horizontal"
          disabled={!enabled}
          defaultValue="email"
          options={[
            { value: 'email', label: 'メール', description: 'hanako@example.com' },
            { value: 'app', label: 'アプリ', description: '画面右下に表示' },
          ]}
        />
        <lib.Slider label="まとめて送る間隔" min={5} max={60} step={5} defaultValue={15} formatValue={(value) => `${value} 分`} disabled={!enabled} />
      </div>
    </lib.Card>
  );
}

function Security({ lib }: { lib: Lib }) {
  const { toast } = lib.useToast();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const close = () => {
    setOpen(false);
    setConfirmation('');
  };
  return (
    <div className="dx-stack">
      <lib.Alert variant="warning" title="2 段階認証が無効です">
        パスワードだけでログインできる状態です。認証アプリの登録をおすすめします。
      </lib.Alert>
      <lib.Card headingLevel={2} title="ログイン">
        <lib.Accordion
          items={[
            { value: 'session', title: 'ログイン中の端末', content: 'MacBook Pro（東京）、iPhone（東京）の 2 台です。' },
            { value: 'history', title: '最近のログイン', content: '今日 9:12、昨日 18:40' },
          ]}
        />
      </lib.Card>
      <lib.Card headingLevel={2}
        title="アカウントの削除"
        description="作成したデータもすべて削除されます"
        footer={
          <lib.Button variant="danger" onClick={() => setOpen(true)}>
            アカウントを削除
          </lib.Button>
        }
      />
      <lib.Modal
        open={open}
        onClose={close}
        variant="alert"
        title="アカウントを削除しますか？"
        description="この操作は元に戻せません。"
        footer={
          <>
            <lib.Button variant="outline" onClick={close}>
              キャンセル
            </lib.Button>
            <lib.Button
              variant="danger"
              disabled={confirmation !== '削除'}
              onClick={() => {
                close();
                toast({ title: 'この例では実際には削除されません' });
              }}
            >
              削除する
            </lib.Button>
          </>
        }
      >
        <lib.TextInput label="確認のため「削除」と入力してください" value={confirmation} onValueChange={setConfirmation} />
      </lib.Modal>
    </div>
  );
}

export function SettingsPage() {
  return (
    <TemplateFrame title="設定画面の例" summary="入力・切り替え・確認の流れを、部品だけで組んだ画面です。">
      {(lib) => (
        <lib.Tabs
          label="設定"
          items={[
            { value: 'profile', label: 'プロフィール', content: <Profile lib={lib} /> },
            { value: 'notifications', label: '通知', content: <Notifications lib={lib} /> },
            { value: 'security', label: 'セキュリティ', content: <Security lib={lib} /> },
          ]}
        />
      )}
    </TemplateFrame>
  );
}
