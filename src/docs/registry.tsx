import { useState, type ReactNode } from 'react';
import type { CommandItem, DataTableColumn, RowKey, SelectOption } from '../components';
import { BellIcon, PlusIcon, SearchIcon, SettingsIcon, TrashIcon, UserIcon } from '../components/lib/icons';
import { escapeHtml, html, jsx, raw, type Attributes } from './lib/markup';
import {
  bool, disabled, loading, num, omit, pick, select, size, text, useStateCode, type Control, type Entry, type Values,
} from './lib/entry';
import { ELEMENTS } from './entries-elements';
import { DOCUMENTS, LAYOUT, MORE_ENTRIES, TYPOGRAPHY } from './entries-more';
import type { Lib } from './state';

export type { Control, Entry, PropDoc } from './lib/entry';

// ---------- 例に使うデータ ----------

const languages: SelectOption[] = [
  { value: 'ja', label: '日本語' },
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
  { value: 'ko', label: '한국어', disabled: true },
  { value: 'de', label: 'Deutsch' },
];
const languagesCode = `const languages = [
  { value: 'ja', label: '日本語' },
  { value: 'en', label: 'English' },
  { value: 'ko', label: '한국어', disabled: true },
];`;

const plans = [
  { value: 'free', label: 'フリー', description: '個人での試用' },
  { value: 'team', label: 'チーム', description: '10 人まで' },
  { value: 'org', label: '組織', description: '人数の上限なし' },
];

interface Member {
  id: number;
  name: string;
  role: string;
  tasks: number;
  joined: string;
}
const members: Member[] = [
  ['佐藤 花子', '管理者', 42, '2023-04-01'],
  ['鈴木 一郎', '編集者', 17, '2024-01-15'],
  ['Ada Lovelace', '編集者', 98, '2022-11-30'],
  ['高橋 健', '閲覧者', 3, '2025-06-10'],
  ['田中 美咲', '編集者', 56, '2023-09-22'],
  ['Alan Turing', '管理者', 71, '2022-08-08'],
  ['伊藤 翼', '閲覧者', 0, '2025-12-01'],
  ['渡辺 直美', '編集者', 28, '2024-07-19'],
].map(([name, role, tasks, joined], index) => ({ id: index + 1, name, role, tasks, joined }) as Member);
const memberColumns: DataTableColumn<Member>[] = [
  { key: 'name', header: '名前', sortable: true },
  { key: 'role', header: '権限', sortable: true },
  { key: 'tasks', header: 'タスク', sortable: true, align: 'end' },
  { key: 'joined', header: '参加日', sortable: true, nowrap: true },
];

const faq = [
  { value: 'shipping', title: '送料はかかりますか', content: '全国一律 500 円です。5,000 円以上の注文では無料になります。' },
  { value: 'return', title: '返品できますか', content: '到着から 14 日以内なら、未使用の商品を返品できます。' },
  { value: 'gift', title: 'ギフト包装はありますか', content: '注文画面で「ギフト包装」を選んでください。' },
];

const tabItems = [
  { value: 'profile', label: 'プロフィール', content: '表示名と自己紹介を編集します。' },
  { value: 'security', label: 'セキュリティ', content: 'パスワードと 2 段階認証を管理します。' },
  { value: 'billing', label: '請求', content: '支払い方法と領収書を確認します。' },
  { value: 'audit', label: '監査ログ', content: '', disabled: true },
];

// ---------- 開閉の状態を持つ例 ----------

function Toggle({ lib, label, children }: {
  lib: Lib;
  label: string;
  children: (open: boolean, setOpen: (open: boolean) => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <lib.Button variant="outline" onClick={() => setOpen(true)}>
        {label}
      </lib.Button>
      {children(open, setOpen)}
    </>
  );
}

function DataTableDemo({ lib, props: { selection, columnVisibility, maxHeight, ...props } }: { lib: Lib; props: Values }) {
  const [selected, setSelected] = useState<RowKey[] | 'all'>([2, 3]);
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <lib.DataTable
      {...props}
      caption="メンバー"
      columns={memberColumns}
      rows={members}
      rowKey={(row) => row.id}
      maxHeight={maxHeight || undefined}
      columnVisibility={columnVisibility ? { hidden, onChange: setHidden } : undefined}
      selection={selection ? { selected, onChange: setSelected, actions: <lib.Button size="sm" variant="outline">書き出す</lib.Button> } : undefined}
    />
  );
}

function ToastDemo({ lib, props }: { lib: Lib; props: Values }) {
  const { toast } = lib.useToast();
  const save = () => {
    const id = toast({ title: '保存しています', loading: true });
    setTimeout(() => toast({ id, title: '保存しました', variant: 'success' }), 1500);
  };
  return (
    <div className="dx-row">
      <lib.Button
        variant="outline"
        onClick={() =>
          toast({
            title: props.title,
            description: props.description,
            variant: props.variant,
            action: { label: '元に戻す', onClick: () => toast({ title: '元に戻しました' }) },
          })
        }
      >
        通知を出す
      </lib.Button>
      <lib.Button variant="ghost" onClick={save}>
        保存中 → 完了
      </lib.Button>
    </div>
  );
}

function AlertDemo({ lib, props }: { lib: Lib; props: Values }) {
  const [closed, setClosed] = useState(false);
  const { closable, body, ...rest } = props;
  if (closed) {
    return (
      <lib.Button variant="outline" onClick={() => setClosed(false)}>
        もう一度表示
      </lib.Button>
    );
  }
  return (
    <lib.Alert {...rest} onClose={closable ? () => setClosed(true) : undefined}>
      {body}
    </lib.Alert>
  );
}

function TagDemo({ lib, props }: { lib: Lib; props: Values }) {
  const all = ['デザイン', '実装', 'レビュー待ち'];
  const [tags, setTags] = useState(all);
  const { removable, ...rest } = props;
  return (
    <div className="dx-row">
      {tags.map((tag) => (
        <lib.Tag
          key={tag}
          {...rest}
          onRemove={removable ? () => setTags((prev) => prev.filter((other) => other !== tag)) : undefined}
        >
          {tag}
        </lib.Tag>
      ))}
      {tags.length < all.length && (
        <lib.Button size="sm" variant="ghost" onClick={() => setTags(all)}>
          戻す
        </lib.Button>
      )}
    </div>
  );
}

const commandItems = (notify: (label: string) => void): CommandItem[] =>
  [
    { id: 'new', label: '新しいファイル', group: 'ファイル', icon: <PlusIcon />, hint: 'N', keywords: 'new' },
    { id: 'trash', label: 'ごみ箱を開く', group: 'ファイル', icon: <TrashIcon />, keywords: 'trash' },
    { id: 'settings', label: '設定を開く', group: '移動', icon: <SettingsIcon />, hint: ',', keywords: 'settings' },
    { id: 'profile', label: 'プロフィールを開く', group: '移動', icon: <UserIcon />, keywords: 'profile' },
  ].map((item) => ({ ...item, onSelect: () => notify(item.label) }));

function PaletteDemo({ lib, props }: { lib: Lib; props: Values }) {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('');
  return (
    <div className="dx-stack">
      <lib.Button variant="outline" leadingIcon={<SearchIcon />} onClick={() => setOpen(true)}>
        コマンドを検索
      </lib.Button>
      {last && <span className="dx-muted">実行：{last}</span>}
      {/* ショーケース自身が ⌘K を使っているため、この例ではショートカットを無効にしている */}
      <lib.CommandPalette {...props} hotkey={false} open={open} onOpenChange={setOpen} commands={commandItems(setLast)} />
    </div>
  );
}

// ---------- 一覧 ----------

const ACTIONS = '基本・アクション';
const FORMS = 'フォーム';
const FEEDBACK = 'フィードバック';
const DATA = 'ナビゲーション・データ';

export const CATEGORIES = [ACTIONS, LAYOUT, TYPOGRAPHY, FORMS, FEEDBACK, DATA, DOCUMENTS];

const fieldControls: Control[] = [
  select('variant', ['outline', 'filled'], 'outline', '見た目'),
  size,
  text('label', '', '見出し。入力欄と結び付く'),
  text('description', '', '補足の説明'),
  text('error', '', 'エラー文。渡すと aria-invalid が付く'),
  bool('required', '必須の印を付ける'),
  disabled,
];
/** 例として見せる初期値に差し替える。 */
const withValues = (controls: Control[], values: Values): Control[] =>
  controls.map((control) =>
    control.prop in values ? ({ ...control, value: values[control.prop] } as Control) : control,
  );

const overlayKeys: Array<[string, string]> = [
  ['Tab / Shift + Tab', '内側の要素だけを循環する'],
  ['Esc', '閉じて、開く前の要素にフォーカスを戻す'],
];

const REACT_ENTRIES: Entry[] = [
  {
    id: 'button',
    name: 'Button',
    jp: 'ボタン',
    category: ACTIONS,
    summary: '操作を実行します。処理中は loading で二重送信を防げます。',
    controls: [
      select('variant', ['primary', 'secondary', 'outline', 'ghost', 'danger'], 'primary', '見た目と重要度'),
      size,
      text('children', '保存する', 'ラベル'),
      bool('fullWidth', '幅いっぱいに広げる'),
      loading,
      disabled,
    ],
    props: [
      { name: 'pressed', type: 'boolean', description: 'オンとオフを切り替えるボタンの、今の状態。aria-pressed とオンの見た目が付く。省略時の variant は outline になる' },
      { name: 'leadingIcon / trailingIcon', type: 'ReactNode', description: 'ラベルの前後に置くアイコン' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", description: '既定は button。フォームの誤送信を防ぐ' },
    ],
    keys: [['Enter / Space', '実行する']],
    render: (props, lib) => <lib.Button {...props} />,
    code: (changed, { children }) => jsx('Button', { ...omit(changed, 'children'), onClick: raw('save') }, children),
    element: { file: 'tl-button', html: (changed, { children }) => html('tl-button', omit(changed, 'children'), escapeHtml(children)) },
  },
  {
    id: 'icon-button',
    name: 'IconButton',
    jp: 'アイコンボタン',
    category: ACTIONS,
    summary: 'アイコンだけのボタンです。読み上げ用の label が必須です。',
    controls: [
      select('variant', ['ghost', 'primary', 'secondary', 'outline', 'danger'], 'ghost', '見た目'),
      size,
      text('label', '通知を開く', '読み上げ用の名前（必須）'),
      bool('pressed', '切り替えボタンのオンの状態（secondary・outline・ghost）'),
      loading,
      disabled,
    ],
    props: [{ name: 'icon', type: 'ReactNode', description: '表示するアイコン（必須）' }],
    keys: [['Enter / Space', '実行する']],
    render: ({ pressed, ...props }, lib) => <lib.IconButton {...(props as { label: string })} pressed={pressed || undefined} icon={<BellIcon />} />,
    code: (changed, { label }) => jsx('IconButton', { label, icon: raw('<BellIcon />'), ...omit(changed, 'label') }),
    imports: ["import { BellIcon } from './trellislet/components/lib/icons';"],
    element: {
      file: 'tl-button',
      html: (changed, { label, variant }) =>
        html(
          'tl-button',
          { iconOnly: true, 'aria-label': label, variant, ...omit(changed, 'label', 'variant') },
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\n  <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4" />\n</svg>',
        ),
    },
  },
  {
    id: 'badge',
    name: 'Badge',
    jp: 'バッジ',
    category: ACTIONS,
    summary: '状態や件数を短く示します。',
    controls: [
      select('variant', ['neutral', 'accent', 'success', 'warning', 'danger', 'info'], 'neutral', '意味'),
      select('appearance', ['soft', 'solid', 'outline'], 'soft', '塗り方'),
      size,
      text('children', '稼働中', '文字'),
      bool('dot', '先頭に点を付ける'),
    ],
    render: (props, lib) => <lib.Badge {...props} />,
    code: (changed, { children }) => jsx('Badge', omit(changed, 'children'), children),
    element: { file: 'tl-badge', html: (changed, { children }) => html('tl-badge', omit(changed, 'children'), escapeHtml(children)) },
  },
  {
    id: 'tag',
    name: 'Tag',
    jp: 'タグ',
    category: ACTIONS,
    summary: '分類や絞り込み条件を示します。onRemove を渡すと削除できます。',
    controls: [
      select('variant', ['neutral', 'accent', 'outline'], 'neutral', '見た目'),
      size,
      bool('removable', '削除ボタンを付ける（実際の props は onRemove）', true),
      disabled,
    ],
    props: [
      { name: 'onRemove', type: '() => void', description: '渡すと削除ボタンが付く' },
      { name: 'icon', type: 'ReactNode', description: '先頭のアイコン' },
    ],
    keys: [['Tab', '削除ボタンへ移動する'], ['Enter / Space', '削除する']],
    render: (props, lib) => <TagDemo lib={lib} props={props} />,
    code: (changed, { removable }) =>
      jsx('Tag', { ...omit(changed, 'removable'), onRemove: removable ? raw('() => remove(tag)') : undefined }, 'デザイン'),
  },
  {
    id: 'avatar',
    name: 'Avatar',
    jp: 'アバター',
    category: ACTIONS,
    summary: '人物を画像かイニシャルで示します。画像が読めないときはイニシャルに切り替わります。',
    controls: [
      text('name', '佐藤 花子', '名前。イニシャルと読み上げに使う'),
      text('src', '', '画像の URL'),
      select('variant', ['circle', 'square'], 'circle', '形'),
      size,
      select('status', ['', 'online', 'busy', 'offline'], '', '在席状況'),
    ],
    render: (props, lib) => <lib.Avatar {...(props as { name: string })} status={props.status || undefined} />,
    code: (changed, { name }) => jsx('Avatar', { name, ...omit(changed, 'name') }),
    element: { file: 'tl-avatar', html: (changed, { name }) => html('tl-avatar', { name, ...omit(changed, 'name') }) },
  },
  {
    id: 'text-input',
    name: 'TextInput',
    jp: 'テキスト入力',
    category: FORMS,
    summary: 'ラベル・説明・エラーが結び付いた 1 行の入力欄です。',
    controls: [
      ...withValues(fieldControls, { label: 'メールアドレス', description: '通知の送り先になります' }),
      text('placeholder', 'name@example.com', '入力例'),
      bool('clearable', '消去ボタンを付ける', true),
      loading,
    ],
    props: [
      { name: 'leadingIcon', type: 'ReactNode', description: '左端のアイコン' },
      { name: 'onValueChange', type: '(value: string) => void', description: '値が変わったときに呼ばれる' },
    ],
    render: (props, lib) => (
      <div className="dx-narrow">
        <lib.TextInput {...props} type="email" />
      </div>
    ),
    code: (_, all) => jsx('TextInput', { type: 'email', ...given(all, 'variant', 'size'), onValueChange: raw('setEmail') }),
    element: { file: 'tl-input', html: (_, all) => html('tl-input', { name: 'email', type: 'email', ...given(all, 'variant', 'size') }) },
  },
  {
    id: 'textarea',
    name: 'Textarea',
    jp: '複数行入力',
    category: FORMS,
    summary: '入力に合わせて高さが伸びる入力欄です。maxRows を超えると内側でスクロールします。',
    controls: [
      ...withValues(fieldControls, { label: '自己紹介' }),
      bool('autoResize', '内容に合わせて高さを変える', true),
      num('minRows', 3, 1, 8, '最小の行数'),
      num('maxRows', 10, 3, 20, '最大の行数'),
      bool('showCount', '文字数を表示する'),
      num('maxLength', 200, 20, 500, '最大の文字数'),
    ],
    render: (props, lib) => (
      <div className="dx-narrow">
        <lib.Textarea {...props} placeholder="改行すると高さが伸びます" />
      </div>
    ),
    code: (changed, { label, maxLength }) => jsx('Textarea', { label, ...omit(changed, 'label'), maxLength }),
  },
  {
    id: 'select',
    name: 'Select',
    jp: '選択',
    category: FORMS,
    summary: 'キーボードと文字入力で選べるドロップダウンです。候補は最前面に表示され、親要素に切り取られません。',
    controls: [
      ...withValues(fieldControls, { label: '言語' }),
      text('placeholder', '選択してください', '未選択のときの文字'),
      loading,
    ],
    props: [
      { name: 'options', type: 'SelectOption[]', description: 'value / label / description / icon / disabled' },
      { name: 'value / defaultValue', type: 'string', description: '選択中の値（制御・非制御）' },
      { name: 'onValueChange', type: '(value: string) => void', description: '選択が変わったときに呼ばれる' },
      { name: 'name', type: 'string', description: '渡すとフォームに値を載せる' },
    ],
    keys: [
      ['↑ / ↓ / Enter / Space', '候補を開く、移動する、決定する'],
      ['Home / End', '先頭・末尾の候補へ'],
      ['文字キー', 'その文字で始まる候補へ'],
      ['Esc', '値を変えずに閉じる'],
    ],
    render: (props, lib) => (
      <div className="dx-narrow">
        <lib.Select {...props} options={languages} />
      </div>
    ),
    code: (changed, { label }) =>
      `${languagesCode}\n\n${jsx('Select', { label, options: raw('languages'), ...omit(changed, 'label'), onValueChange: raw('setLanguage') })}`,
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    jp: 'チェックボックス',
    category: FORMS,
    summary: '複数の項目を個別に選びます。一部だけ選択された状態も表せます。',
    controls: [
      select('variant', ['plain', 'card'], 'plain', '見た目'),
      size,
      text('label', '利用規約に同意する', 'ラベル'),
      text('description', '', '補足の説明'),
      text('error', '', 'エラー文'),
      bool('defaultChecked', '最初からオンにする'),
      bool('indeterminate', '一部選択の状態にする'),
      disabled,
    ],
    props: [{ name: 'onCheckedChange', type: '(checked: boolean) => void', description: '切り替わったときに呼ばれる' }],
    keys: [['Space', '切り替える']],
    // 最初の状態は描いたあとに変えられないので、切り替えたら作り直す
    render: (props, lib) => <lib.Checkbox key={String(props.defaultChecked)} {...props} />,
    code: (changed, { label }) => jsx('Checkbox', { label, ...omit(changed, 'label'), onCheckedChange: raw('setAgreed') }),
    element: {
      file: 'tl-checkbox',
      html: (changed, { label, defaultChecked }) =>
        html('tl-checkbox', { name: 'agree', checked: defaultChecked, ...omit(changed, 'label', 'defaultChecked') }, escapeHtml(label)),
    },
  },
  {
    id: 'switch',
    name: 'Switch',
    jp: 'スイッチ',
    category: FORMS,
    summary: '設定のオンとオフをその場で切り替えます。',
    controls: [
      select('variant', ['plain', 'card'], 'plain', '見た目'),
      size,
      text('label', 'メールで通知する', 'ラベル'),
      text('description', '', '補足の説明'),
      loading,
      disabled,
    ],
    props: [
      { name: 'checked / defaultChecked', type: 'boolean', description: '状態（制御・非制御）' },
      { name: 'onCheckedChange', type: '(checked: boolean) => void', description: '切り替わったときに呼ばれる' },
    ],
    keys: [['Space', '切り替える']],
    render: (props, lib) =>
      props.variant === 'card' ? <div className="dx-narrow"><lib.Switch {...props} defaultChecked /></div> : <lib.Switch {...props} defaultChecked />,
    code: (changed, { label }) =>
      jsx('Switch', { label, defaultChecked: true, ...omit(changed, 'label'), onCheckedChange: raw('setNotify') }),
    element: {
      file: 'tl-switch',
      html: (changed, { label }) => html('tl-switch', { name: 'notify', checked: true, ...omit(changed, 'label') }, escapeHtml(label)),
    },
  },
  {
    id: 'radio-group',
    name: 'RadioGroup',
    jp: 'ラジオグループ',
    category: FORMS,
    summary: '少数の候補からひとつを選びます。候補が多いときは Select を使います。',
    controls: [
      select('variant', ['plain', 'card'], 'plain', '見た目'),
      size,
      select('orientation', ['vertical', 'horizontal'], 'vertical', '並べる向き'),
      text('label', 'プラン', '見出し'),
      text('description', '', '補足の説明'),
      text('error', '', 'エラー文'),
      disabled,
    ],
    props: [
      { name: 'options', type: 'RadioOption[]', description: 'value / label / description / disabled' },
      { name: 'onValueChange', type: '(value: string) => void', description: '選択が変わったときに呼ばれる' },
    ],
    keys: [['↑ ↓ ← →', '選択を移動する'], ['Tab', 'グループを抜ける']],
    render: (props, lib) => <lib.RadioGroup {...props} options={plans} defaultValue="team" />,
    code: (changed, { label }) =>
      `const plans = [
  { value: 'free', label: 'フリー', description: '個人での試用' },
  { value: 'team', label: 'チーム', description: '10 人まで' },
];

${jsx('RadioGroup', { label, options: raw('plans'), defaultValue: 'team', ...omit(changed, 'label') })}`,
  },
  {
    id: 'slider',
    name: 'Slider',
    jp: 'スライダー',
    category: FORMS,
    summary: 'おおよその数値を範囲から選びます。',
    controls: [
      select('variant', ['accent', 'neutral'], 'accent', '塗りの色'),
      size,
      text('label', '音量', 'ラベル'),
      num('min', 0, 0, 50, '最小値'),
      num('max', 100, 60, 200, '最大値'),
      num('step', 1, 1, 25, '刻み'),
      disabled,
    ],
    props: [
      { name: 'resetValue', type: 'number', description: '基準にする値。この値に戻すボタンが付く' },
      { name: 'resetLabel', type: 'string', description: '戻すボタンの読み上げ用の名前。既定は「基準値に戻す」' },
      { name: 'formatValue', type: '(value: number) => string', description: '表示と読み上げの書式' },
      { name: 'onValueChange', type: '(value: number) => void', description: '値が変わったときに呼ばれる' },
    ],
    keys: [['← → ↑ ↓', '1 刻みずつ動かす'], ['Page Up / Page Down', '大きく動かす'], ['Home / End', '最小・最大にする'], ['ダブルクリック', '基準値に戻す（resetValue があるとき）']],
    render: (props, lib) => (
      <div className="dx-narrow">
        <lib.Slider {...props} defaultValue={70} resetValue={50} formatValue={(value) => `${value}%`} />
      </div>
    ),
    code: (changed, { label }) =>
      jsx('Slider', { label, defaultValue: 70, resetValue: 50, ...omit(changed, 'label'), formatValue: raw('(value) => `${value}%`') }),
    element: {
      file: 'tl-slider',
      html: (changed, { label }) => html('tl-slider', { name: 'volume', label, value: 70, resetValue: 50, unit: '%', ...omit(changed, 'label') }),
    },
  },
  {
    id: 'modal',
    name: 'Modal',
    jp: 'モーダル',
    category: FEEDBACK,
    summary: '画面を覆って確認や入力を求めます。取り消せない操作には alert を使います。',
    controls: [
      select('variant', ['default', 'alert'], 'default', 'alert は背面クリックで閉じない'),
      size,
      text('title', 'プロジェクトを削除しますか？', '見出し'),
      text('description', 'この操作は元に戻せません。', '補足の説明'),
    ],
    props: [
      { name: 'open / onClose', type: 'boolean / () => void', description: '開閉の状態と、閉じる要求の受け口（必須）' },
      { name: 'footer', type: 'ReactNode', description: '下端に固定される操作' },
      { name: 'initialFocusRef', type: 'RefObject', description: '開いたときにフォーカスする要素' },
      { name: 'closeOnOverlayClick / closeOnEscape', type: 'boolean', description: '閉じ方の制限' },
    ],
    keys: overlayKeys,
    render: (props, lib) => (
      <Toggle lib={lib} label="モーダルを開く">
        {(open, setOpen) => (
          <lib.Modal
            {...(props as { title: string })}
            open={open}
            onClose={() => setOpen(false)}
            footer={
              <>
                <lib.Button variant="outline" onClick={() => setOpen(false)}>
                  キャンセル
                </lib.Button>
                <lib.Button variant="danger" onClick={() => setOpen(false)}>
                  削除する
                </lib.Button>
              </>
            }
          />
        )}
      </Toggle>
    ),
    code: (changed, { title, description }) =>
      useStateCode(
        'open',
        'false',
        jsx('Modal', {
          open: raw('open'),
          onClose: raw('() => setOpen(false)'),
          title,
          description: description || undefined,
          ...omit(changed, 'title', 'description'),
          footer: raw('<Button variant="danger" onClick={remove}>削除する</Button>'),
        }),
      ),
    element: {
      file: 'tl-modal',
      html: (changed, { title, description }) =>
        `<tl-button variant="outline" onclick="document.querySelector('#confirm').show()">
  モーダルを開く
</tl-button>

${html(
  'tl-modal',
  { id: 'confirm', heading: title, description, ...omit(changed, 'title', 'description') },
  `<tl-button slot="footer" variant="outline" data-tl-close>キャンセル</tl-button>
<tl-button slot="footer" variant="danger" data-tl-close>削除する</tl-button>`,
)}`,
    },
  },
  {
    id: 'drawer',
    name: 'Drawer',
    jp: 'ドロワー',
    category: FEEDBACK,
    summary: '画面の端から出る補助的な面です。元の画面を見ながら絞り込みや編集ができます。',
    controls: [
      select('side', ['right', 'left', 'bottom'], 'right', '出てくる向き'),
      size,
      text('title', '絞り込み', '見出し'),
      text('description', '', '補足の説明'),
    ],
    props: [
      { name: 'open / onClose', type: 'boolean / () => void', description: '開閉の状態と、閉じる要求の受け口（必須）' },
      { name: 'footer', type: 'ReactNode', description: '下端に固定される操作' },
    ],
    keys: overlayKeys,
    render: (props, lib) => (
      <Toggle lib={lib} label="ドロワーを開く">
        {(open, setOpen) => (
          <lib.Drawer
            {...(props as { title: string })}
            open={open}
            onClose={() => setOpen(false)}
            footer={<lib.Button onClick={() => setOpen(false)}>適用する</lib.Button>}
          >
            <div className="dx-stack">
              <lib.Select label="言語" options={languages} />
              <lib.Checkbox label="完了したものを含める" />
            </div>
          </lib.Drawer>
        )}
      </Toggle>
    ),
    code: (changed, { title }) =>
      useStateCode(
        'open',
        'false',
        jsx(
          'Drawer',
          { open: raw('open'), onClose: raw('() => setOpen(false)'), title, ...omit(changed, 'title') },
          '<Checkbox label="完了したものを含める" />',
        ),
      ),
  },
  {
    id: 'toast',
    name: 'Toast',
    jp: 'トースト',
    category: FEEDBACK,
    summary: '操作の結果を画面の隅に積み重ねて知らせます。ポインタを乗せている間は消えません。',
    controls: [
      select('variant', ['neutral', 'info', 'success', 'warning', 'danger'], 'neutral', '意味'),
      text('title', '下書きを削除しました', '見出し'),
      text('description', '30 日間はごみ箱に残ります。', '補足の説明'),
      select('position', ['bottom-right', 'bottom-center', 'top-right', 'top-center'], 'bottom-right', '出す場所（ToastProvider）'),
      { ...size, description: '大きさ（ToastProvider）' } as Control,
    ],
    props: [
      { name: 'toast(options)', type: '(options) => string', description: '通知を出して id を返す。同じ id で呼ぶと置き換わる' },
      { name: 'dismiss(id)', type: '(id: string) => void', description: '通知を消す' },
      { name: 'duration', type: 'number', description: '消えるまでのミリ秒。0 で自動では消えない' },
      { name: 'action', type: '{ label, onClick }', description: '「元に戻す」などの操作' },
      { name: 'icon', type: 'ReactNode', description: 'アイコンの差し替え。省略時は variant に応じたもの' },
      { name: 'loading', type: 'boolean', description: '進行中の表示。自動では消えない' },
      { name: 'onClose', type: '(reason) => void', description: '閉じるボタン（button）、Esc（escape）、時間切れ（timeout）で消えるときに呼ばれる' },
      { name: 'limit', type: 'number', description: '同時に表示する件数（ToastProvider）' },
    ],
    keys: [['Tab', '通知の中の操作へ移動する'], ['Esc', 'フォーカス中の通知を閉じる']],
    render: (props, lib) => (
      <lib.ToastProvider position={props.position} size={props.size}>
        <ToastDemo lib={lib} props={props} />
      </lib.ToastProvider>
    ),
    code: (changed, { title, description, variant }) =>
      `// アプリの根元で一度だけ囲む
${jsx('ToastProvider', pick(changed, 'position', 'size'), '<App />')}

// 使う側
const { toast } = useToast();

toast({
  title: ${JSON.stringify(title)},
  description: ${JSON.stringify(description)},
  variant: '${variant}',
  action: { label: '元に戻す', onClick: undo },
});`,
    imports: ["import { ToastProvider, useToast } from './trellislet/components/Toast';"],
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    jp: 'ツールチップ',
    category: FEEDBACK,
    summary: 'ポインタを乗せたときや、キーボードでフォーカスしたときに短い補足を出します。',
    controls: [
      select('placement', ['top', 'bottom', 'left', 'right'], 'top', '出す向き。入らなければ反転する'),
      select('variant', ['inverse', 'surface'], 'inverse', '見た目'),
      size,
      text('content', '30 日後に完全に削除されます', '補足の文'),
      num('delay', 300, 0, 1000, '表示するまでのミリ秒'),
      disabled,
    ],
    props: [{ name: 'children', type: 'ReactElement', description: 'フォーカスできる要素をひとつ（必須）' }],
    keys: [['Tab', 'フォーカスすると表示する'], ['Esc', 'フォーカスを保ったまま消す']],
    render: (props, lib) => (
      <lib.Tooltip {...props} content={props.content}>
        <lib.Button variant="outline">ごみ箱へ移動</lib.Button>
      </lib.Tooltip>
    ),
    code: (changed, { content }) =>
      jsx('Tooltip', { content, ...omit(changed, 'content') }, '<Button variant="outline">ごみ箱へ移動</Button>'),
    element: {
      file: 'tl-tooltip',
      html: (changed, { content }) =>
        html('tl-tooltip', { content, ...omit(changed, 'content') }, '<tl-button variant="outline">ごみ箱へ移動</tl-button>'),
    },
  },
  {
    id: 'alert',
    name: 'Alert',
    jp: 'アラート',
    category: FEEDBACK,
    summary: 'ページの中で、状況や対処を伝えます。',
    controls: [
      select('variant', ['info', 'success', 'warning', 'danger'], 'info', '意味'),
      select('appearance', ['soft', 'outline'], 'soft', '塗り方'),
      size,
      text('title', 'メンテナンスのお知らせ', '見出し'),
      text('body', '1 月 10 日 2:00〜4:00 は保存ができません。', '本文（children）'),
      bool('closable', '閉じるボタンを付ける（React では onClose）', true),
    ],
    props: [
      { name: 'action', type: 'ReactNode', description: '右端に置く操作' },
      { name: 'onClose', type: '() => void', description: '渡すと閉じるボタンが付く' },
    ],
    render: (props, lib) => <AlertDemo lib={lib} props={props} />,
    code: (changed, { title, body, closable }) =>
      jsx('Alert', { title, ...omit(changed, 'title', 'body', 'closable'), onClose: closable ? raw('dismiss') : undefined }, body),
    element: {
      file: 'tl-alert',
      html: (changed, { title, body, closable }) =>
        html('tl-alert', { heading: title, ...omit(changed, 'title', 'body'), closable }, escapeHtml(body)),
    },
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    jp: 'スケルトン',
    category: FEEDBACK,
    summary: '読み込み中に、これから出る内容の形を示します。',
    controls: [
      select('variant', ['text', 'rect', 'circle'], 'text', '形'),
      size,
      num('lines', 3, 1, 8, '行数（text のとき）'),
    ],
    props: [{ name: 'width / height', type: 'string | number', description: '寸法を直接指定する' }],
    render: (props, lib) => (
      <div className={props.variant === 'circle' ? undefined : 'dx-narrow'}>
        <lib.Skeleton {...props} />
      </div>
    ),
    code: (changed, { lines, variant }) =>
      jsx('Skeleton', { ...omit(changed, 'lines'), lines: variant === 'text' ? lines : undefined }),
    element: {
      file: 'tl-skeleton',
      html: (changed, { lines, variant }) =>
        html('tl-skeleton', { ...omit(changed, 'lines'), lines: variant === 'text' ? lines : undefined }),
    },
  },
  {
    id: 'progress-bar',
    name: 'ProgressBar',
    jp: '進捗バー',
    category: FEEDBACK,
    summary: '処理の進み具合を示します。value を省くと、終わりの分からない表示になります。',
    controls: [
      select('variant', ['accent', 'success', 'warning', 'danger', 'info'], 'accent', '色'),
      size,
      text('label', 'アップロード', 'ラベル'),
      num('value', 64, 0, 100, '現在の値'),
      bool('indeterminate', '終わりが分からない状態（実際は value を省く）'),
      bool('showValue', '割合を表示する', true),
    ],
    props: [
      { name: 'max', type: 'number', description: '最大値。既定は 100' },
      { name: 'formatValue', type: '(value, max) => string', description: '表示と読み上げの書式' },
    ],
    render: ({ indeterminate, value, ...props }, lib) => (
      <div className="dx-narrow">
        <lib.ProgressBar {...props} value={indeterminate ? undefined : value} />
      </div>
    ),
    code: (changed, { label, value, indeterminate, showValue }) =>
      jsx('ProgressBar', {
        label,
        value: indeterminate ? undefined : value,
        ...omit(changed, 'label', 'value', 'indeterminate', 'showValue'),
        showValue: showValue || undefined,
      }),
    element: {
      file: 'tl-progress',
      html: (changed, { label, value, indeterminate, showValue }) =>
        html('tl-progress', {
          label,
          value: indeterminate ? undefined : value,
          ...omit(changed, 'label', 'value', 'indeterminate', 'showValue'),
          showValue,
        }),
    },
  },
  {
    id: 'tabs',
    name: 'Tabs',
    jp: 'タブ',
    category: DATA,
    summary: '同じ場所に置いた内容を切り替えます。選択中の印が滑らかに動きます。',
    controls: [
      select('variant', ['line', 'pill'], 'line', '見た目'),
      size,
      select('orientation', ['horizontal', 'vertical'], 'horizontal', '並べる向き'),
      text('label', 'アカウント', 'タブ全体の読み上げ名'),
    ],
    props: [
      { name: 'items', type: 'TabItem[]', description: 'value / label / icon / disabled / content' },
      { name: 'value / defaultValue', type: 'string', description: '選択中のタブ（制御・非制御）' },
      { name: 'onValueChange', type: '(value: string) => void', description: '切り替わったときに呼ばれる' },
    ],
    keys: [
      ['← / →', '前後のタブへ（縦置きでは ↑ / ↓）'],
      ['Home / End', '先頭・末尾のタブへ'],
      ['Tab', 'パネルへ移動する'],
    ],
    render: (props, lib) => (
      <div className="dx-wide">
        <lib.Tabs {...(props as { label: string })} items={tabItems} />
      </div>
    ),
    code: (changed, { label }) =>
      `const items = [
  { value: 'profile', label: 'プロフィール', content: <Profile /> },
  { value: 'security', label: 'セキュリティ', content: <Security /> },
  { value: 'audit', label: '監査ログ', disabled: true },
];

${jsx('Tabs', { label, items: raw('items'), ...omit(changed, 'label') })}`,
    element: {
      file: 'tl-tabs',
      html: (changed, { label }) =>
        html(
          'tl-tabs',
          { label, ...omit(changed, 'label') },
          tabItems
            .map((item) => html('tl-tab-panel', { value: item.value, label: item.label, disabled: item.disabled }, item.content))
            .join('\n'),
        ),
    },
  },
  {
    id: 'accordion',
    name: 'Accordion',
    jp: 'アコーディオン',
    category: DATA,
    summary: '見出しを押して中身を開閉します。',
    controls: [
      select('variant', ['line', 'card'], 'line', '見た目'),
      size,
      bool('multiple', '複数を同時に開けるようにする'),
    ],
    props: [
      { name: 'items', type: 'AccordionItem[]', description: 'value / title / content / disabled' },
      { name: 'value / defaultValue', type: 'string[]', description: '開いている項目（制御・非制御）' },
      { name: 'headingLevel', type: '2–6', description: '見出しの階層。ページの構造に合わせる' },
    ],
    keys: [['Enter / Space', '開閉する']],
    render: (props, lib) => (
      <div className="dx-wide">
        <lib.Accordion {...props} items={faq} defaultValue={['shipping']} />
      </div>
    ),
    code: (changed) =>
      `const items = [
  { value: 'shipping', title: '送料はかかりますか', content: '全国一律 500 円です。' },
  { value: 'return', title: '返品できますか', content: '到着から 14 日以内なら可能です。' },
];

${jsx('Accordion', { items: raw('items'), defaultValue: raw("['shipping']"), ...changed })}`,
    element: {
      file: 'tl-accordion',
      html: (changed) =>
        html(
          'tl-accordion',
          changed,
          faq
            .map((item, index) => html('tl-accordion-item', { value: item.value, heading: item.title, open: index === 0 }, item.content))
            .join('\n'),
        ),
    },
  },
  {
    id: 'card',
    name: 'Card',
    jp: 'カード',
    category: DATA,
    summary: 'ひとまとまりの情報と操作を囲みます。',
    controls: [
      select('variant', ['outline', 'elevated', 'filled'], 'outline', '見た目'),
      size,
      text('title', '今月の利用量', '見出し'),
      text('description', '12 月 1 日からの合計', '補足の説明'),
      loading,
    ],
    props: [
      { name: 'action', type: 'ReactNode', description: '見出しの右側に置く操作' },
      { name: 'footer', type: 'ReactNode', description: '下端に置く操作や補足' },
      { name: 'headingLevel', type: '2–6', description: '見出しの階層' },
    ],
    render: (props, lib) => (
      <div className="dx-narrow">
        <lib.Card {...props} footer={<lib.Button size="sm" variant="outline">明細を見る</lib.Button>}>
          上限の 64% を使いました。
        </lib.Card>
      </div>
    ),
    code: (changed, { title, description }) =>
      jsx(
        'Card',
        {
          title,
          description: description || undefined,
          ...omit(changed, 'title', 'description'),
          footer: raw('<Button size="sm" variant="outline">明細を見る</Button>'),
        },
        '上限の 64% を使いました。',
      ),
    element: {
      file: 'tl-card',
      html: (changed, { title, description }) =>
        html(
          'tl-card',
          { heading: title, description, ...omit(changed, 'title', 'description') },
          '上限の 64% を使いました。\n<tl-button slot="footer" size="sm" variant="outline">明細を見る</tl-button>',
        ),
    },
  },
  {
    id: 'data-table',
    name: 'DataTable',
    jp: 'データテーブル',
    category: DATA,
    summary: '並べ替え・検索・ページ分けを備えた表です。',
    controls: [
      select('variant', ['line', 'striped'], 'line', '行の見た目'),
      size,
      bool('searchable', '検索欄を付ける', true),
      num('pageSize', 5, 0, 10, '1 ページの行数。0 で分けない（1,000 行までを目安にする）'),
      loading,
      bool('selection', '行を選び、まとめて操作できるようにする'),
      bool('columnVisibility', '表示する列を選べるようにする'),
      select('maxHeight', ['', '12rem'], '', '高さの上限。超えると表の中で動き、見出しが残る'),
      bool('stickyFirstColumn', '横に動かしても先頭の列を残す'),
    ],
    props: [
      { name: 'columns', type: 'DataTableColumn<Row>[]', description: 'key / header / value / render / sortable / align / width / nowrap / required' },
      { name: 'rows / rowKey', type: 'Row[] / (row) => key', description: '行のデータと、行を見分けるキー（必須）' },
      { name: 'caption', type: 'string', description: '表の読み上げ名（必須）' },
      { name: 'defaultSort', type: '{ key, direction }', description: '最初の並び順' },
      { name: 'onSortChange / onPageChange', type: '(sort) => void / (page) => void', description: '並べ替えとページ移動の通知' },
      { name: 'selection', type: '{ selected, onChange, labelOf?, isDisabled?, actions? }', description: '選んだ行のキーと、選んだ行への操作。見出しのチェックボックスはこのページだけを選び、続けて全件を選べる' },
      { name: 'server', type: '{ total, state, onChange }', description: '検索・並べ替え・ページ分けを外で行う。rows には今のページの行だけを渡す' },
      { name: 'columnVisibility', type: '{ hidden, onChange }', description: '隠している列の key。先頭の列と required の列は隠せない' },
      { name: 'icons', type: '{ search, sort, asc, desc }', description: '検索と並べ替えのアイコンの差し替え' },
    ],
    keys: [['Tab', '検索欄 → 表 → 見出しのボタン → ページ送りと進む'], ['Enter / Space', '昇順 → 降順 → 元の並びを切り替える'], ['← / →', '表にフォーカスがあるとき横にスクロールする']],
    render: (props, lib) => (
      <div className="dx-wide">
        <DataTableDemo key={props.pageSize} lib={lib} props={props} />
      </div>
    ),
    code: (_, all) =>
      `const columns: DataTableColumn<Member>[] = [
  { key: 'name', header: '名前', sortable: true },
  { key: 'tasks', header: 'タスク', sortable: true, align: 'end' },
];

${jsx('DataTable', {
  caption: 'メンバー',
  columns: raw('columns'),
  rows: raw('members'),
  rowKey: raw('(row) => row.id'),
  ...given(all, 'variant', 'size'),
  pageSize: all.pageSize,
  ...given({ maxHeight: all.maxHeight, stickyFirstColumn: all.stickyFirstColumn }),
  ...(all.columnVisibility && { columnVisibility: raw('{ hidden, onChange: setHidden }') }),
  ...(all.selection && { selection: raw('{ selected, onChange: setSelected, actions: <Button size="sm">書き出す</Button> }') }),
})}`,
    imports: ["import { DataTable, type DataTableColumn } from './trellislet/components/DataTable';"],
  },
  {
    id: 'pagination',
    name: 'Pagination',
    jp: 'ページ送り',
    category: DATA,
    summary: 'ページ番号で移動します。ボタンの数が一定なので、続けて押しても位置がずれません。',
    controls: [
      select('variant', ['plain', 'outline'], 'plain', '見た目'),
      size,
      num('pageCount', 12, 1, 40, '全ページ数'),
      num('siblings', 1, 0, 3, '現在のページの両隣に出す数'),
      disabled,
    ],
    props: [
      { name: 'page / defaultPage', type: 'number', description: '1 から始まるページ番号（制御・非制御）' },
      { name: 'onPageChange', type: '(page: number) => void', description: 'ページが変わったときに呼ばれる' },
    ],
    keys: [['Tab', '各ページへ移動する'], ['Enter / Space', 'そのページを開く']],
    render: (props, lib) => <lib.Pagination {...(props as { pageCount: number })} defaultPage={1} />,
    code: (changed, { pageCount }) =>
      useStateCode('page', '1', jsx('Pagination', { page: raw('page'), pageCount, onPageChange: raw('setPage'), ...omit(changed, 'pageCount') })),
  },
  {
    id: 'command-palette',
    name: 'CommandPalette',
    jp: 'コマンドパレット',
    category: DATA,
    summary: '⌘K / Ctrl+K で開き、文字を打って操作を実行します。このサイトの検索にも使っています。',
    controls: [size, text('placeholder', 'コマンドを検索', '入力欄の文字'), text('empty', '一致するコマンドがありません', '該当なしの文'), loading],
    props: [
      { name: 'commands', type: 'CommandItem[]', description: 'id / label / group / icon / hint / keywords / onSelect' },
      { name: 'open / onOpenChange', type: 'boolean / (open) => void', description: '開閉の状態（必須）' },
      { name: 'hotkey', type: 'boolean', description: '⌘K / Ctrl+K で開閉する。既定は true' },
    ],
    keys: [['⌘K / Ctrl+K', '開閉する'], ['↑ / ↓', '候補を移動する'], ['Enter', '実行する'], ['Esc', '閉じる']],
    render: (props, lib) => <PaletteDemo lib={lib} props={props} />,
    code: (changed) =>
      useStateCode(
        'open',
        'false',
        `const commands = [
  { id: 'settings', label: '設定を開く', group: '移動', onSelect: openSettings },
];

${jsx('CommandPalette', { open: raw('open'), onOpenChange: raw('setOpen'), commands: raw('commands'), ...changed })}`,
      ),
  },
  ...MORE_ENTRIES,
];

export const ENTRIES: Entry[] = REACT_ENTRIES.map((entry) => ({ element: ELEMENTS[entry.id], ...entry }));

/** 既定値と同じ props を省く。`names` で挙げた列挙値は先頭の選択肢を既定とみなす。 */
function given(all: Values, ...names: string[]): Attributes {
  const defaults: Values = { variant: ['outline', 'line'], size: ['md'] };
  return Object.fromEntries(
    Object.entries(all).filter(([name, value]) => {
      if (names.includes(name)) return !defaults[name].includes(value);
      return value !== '' && value !== false;
    }),
  );
}
