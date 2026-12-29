import { useState } from 'react';
import { Button, Card, ConfirmDialog, PageHeader, Select, Switch, Tabs, TextInput, useToast } from '../components';
import { wait } from './useLoad';
import './screens.css';

export interface Profile {
  name: string;
  email: string;
  timezone: string;
}

const SAMPLE: Profile = { name: '佐藤 花子', email: 'hanako@example.com', timezone: 'tokyo' };
const TIMEZONES = [
  { value: 'tokyo', label: '東京 (UTC+9)' },
  { value: 'london', label: 'ロンドン (UTC+0)' },
  { value: 'newyork', label: 'ニューヨーク (UTC−5)' },
];
const NOTICES = [
  { id: 'comment', label: 'コメント', description: '自分の投稿への返信' },
  { id: 'weekly', label: '週ごとのまとめ', description: '毎週月曜の朝に届きます' },
];

export interface SettingsScreenProps {
  profile?: Profile;
  saveProfile?: (profile: Profile) => Promise<void>;
  /** 通知の切り替え。押すたびに呼ばれる。 */
  saveNotice?: (id: string, enabled: boolean) => Promise<void>;
  deleteAccount?: () => Promise<void>;
}

/** 保存ボタンで確定する項目。 */
function ProfileForm({ profile, save }: { profile: Profile; save: (profile: Profile) => Promise<void> }) {
  const { toast } = useToast();
  const [saved, setSaved] = useState(profile);
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const set = (patch: Partial<Profile>) => setDraft((prev) => ({ ...prev, ...patch }));
  const nameError = draft.name.trim() ? undefined : '表示名を入力してください';
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);

  const submit = async () => {
    setSaving(true);
    try {
      await save(draft);
      setSaved(draft);
      toast({ variant: 'success', title: 'プロフィールを保存しました' });
    } catch {
      toast({ variant: 'danger', title: '保存できませんでした', description: '入力した内容は残っています。もう一度お試しください。' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (changed && !nameError && !saving) void submit();
      }}
    >
      <Card
        title="プロフィール"
        headingLevel={2}
        description="ほかのメンバーに表示されます"
        footer={
          <Button type="submit" loading={saving} disabled={!changed || Boolean(nameError)}>
            変更を保存
          </Button>
        }
      >
        <div className="screen-fields">
          <TextInput label="表示名" required value={draft.name} onValueChange={(name) => set({ name })} error={nameError} />
          <TextInput label="メールアドレス" type="email" autoComplete="email" value={draft.email} onValueChange={(email) => set({ email })} />
          <Select label="タイムゾーン" options={TIMEZONES} value={draft.timezone} onValueChange={(timezone) => set({ timezone })} />
        </div>
      </Card>
    </form>
  );
}

/** 押した瞬間に反映される項目。失敗したら、元の状態に戻して知らせる。 */
function Notices({ save }: { save: (id: string, enabled: boolean) => Promise<void> }) {
  const { toast } = useToast();
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ comment: true });
  const change = async (id: string, next: boolean) => {
    setEnabled((prev) => ({ ...prev, [id]: next }));
    try {
      await save(id, next);
    } catch {
      setEnabled((prev) => ({ ...prev, [id]: !next }));
      toast({ variant: 'danger', title: '通知の設定を変えられませんでした', description: '時間をおいて、もう一度お試しください。' });
    }
  };
  return (
    <Card title="通知" headingLevel={2} description="変更はすぐに反映されます">
      <div className="screen-stack">
        {NOTICES.map(({ id, label, description }) => (
          <Switch
            key={id}
            variant="card"
            label={label}
            description={description}
            checked={enabled[id] ?? false}
            onCheckedChange={(next) => void change(id, next)}
          />
        ))}
      </div>
    </Card>
  );
}

function Account({ remove }: { remove: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Card
        title="アカウントの削除"
        headingLevel={2}
        description="作成したデータもすべて削除されます。元には戻せません。"
        footer={
          <Button variant="danger" onClick={() => setAsking(true)}>
            アカウントを削除
          </Button>
        }
      />
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        onConfirm={remove}
        variant="danger"
        title="アカウントを削除しますか"
        description="この操作は元に戻せません。"
        confirmText="削除"
        confirmLabel="削除する"
        errorLabel="削除できませんでした。時間をおいて、もう一度お試しください。"
      />
    </>
  );
}

export function SettingsScreen({
  profile = SAMPLE,
  saveProfile = () => wait(),
  saveNotice = () => wait(0),
  deleteAccount = () => wait(),
}: SettingsScreenProps) {
  return (
    <div className="screen screen-medium">
      <PageHeader title="設定" />
      <Tabs
        label="設定の種類"
        items={[
          { value: 'profile', label: 'プロフィール', content: <ProfileForm profile={profile} save={saveProfile} /> },
          { value: 'notice', label: '通知', content: <Notices save={saveNotice} /> },
          { value: 'account', label: 'アカウント', content: <Account remove={deleteAccount} /> },
        ]}
      />
    </div>
  );
}
