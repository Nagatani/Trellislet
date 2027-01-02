import { useId, useState } from 'react';
import { CopyIcon, DownloadIcon, GridIcon, InboxIcon, SearchIcon, SettingsIcon, TrashIcon, UserIcon } from '../components/lib/icons';
import { cyberpunkIcons } from '../components/icon-sets/cyberpunk';
import { modernIcons } from '../components/icon-sets/modern';
import { organicIcons } from '../components/icon-sets/organic';
import { retroIcons } from '../components/icon-sets/retro';
import { showaIcons } from '../components/icon-sets/showa';
import { waIcons } from '../components/icon-sets/wa';
import type { LedgerColumn, TreeNode } from '../components';
import {
  bool, disabled, num, omit, select, size, text, useStateCode, type Control, type Entry, type Values,
} from './lib/entry';
import { escapeHtml, html, json, jsx, raw, type Attributes } from './lib/markup';
import type { Lib } from './state';

const ACTIONS = '基本・アクション';
const FORMS = 'フォーム';
export const LAYOUT = '並びと余白';
const FEEDBACK = 'フィードバック';
const DATA = 'ナビゲーション・データ';
const CHARTS = 'グラフ';
const CHAT = '対話';
export const DOCUMENTS = '帳票・書類';
export const TYPOGRAPHY = '文字';

export const ARTICLE = `<h2>活版印刷のはじまり</h2>
<p>金属の<mark>活字を組んで刷る</mark>方法は、15 世紀に広まりました。文字の大きさは<em>号数</em>で呼ばれ、<a href="#/components/prose">今の組版</a>にも名残があります。</p>
<h3>用語</h3>
<ul>
  <li><strong>字送り</strong>：隣の文字までの距離</li>
  <li><ruby>行間<rt>ぎょうかん</rt></ruby>：行と行のあいだ</li>
</ul>
<blockquote><p>読みやすさは、余白で決まる。</p></blockquote>
<table>
  <thead><tr><th>号数</th><th>ポイント</th></tr></thead>
  <tbody><tr><td>五号</td><td>10.5</td></tr><tr><td>四号</td><td>13.75</td></tr></tbody>
</table>
<p>CSS では <code>line-height</code> で指定します。</p>`;

/** 空の文字列と false を除く。 */
const filled = (all: Values): Attributes =>
  Object.fromEntries(Object.entries(all).filter(([, value]) => value !== '' && value !== false)) as Attributes;

const headingProps = ({ level, align, ...all }: Values): Attributes => ({ ...(level !== 2 && { level }), ...filled(all), ...(align !== 'start' && { align }) });

const field = (label: string, description = ''): Control[] => [
  select('variant', ['outline', 'filled'], 'outline', '見た目'),
  size,
  text('label', label, '見出し。入力欄と結び付く'),
  text('description', description, '補足の説明'),
  text('error', '', 'エラー文。渡すと aria-invalid が付く'),
  bool('required', '必須の印を付ける'),
  disabled,
];
const valueProps = (type: string) => [
  { name: 'value / defaultValue', type, description: '値（制御・非制御）' },
  { name: 'onValueChange', type: `(value: ${type}) => void`, description: '値が変わったときに呼ばれる' },
];

const asProp = { name: 'as', type: 'string', description: '出力する要素。項目の並びなら ul にして、中に li を置く' };

const SETS = { standard: undefined, modern: modernIcons, organic: organicIcons, retro: retroIcons, cyberpunk: cyberpunkIcons, wa: waIcons, showa: showaIcons };

const MONTHS = ['4月', '5月', '6月', '7月', '8月', '9月'];
const SALES = [{ name: '店舗', values: [120, 98, 134, 142, 118, 156] }, { name: '通販', values: [64, 72, 70, 88, 97, 103] }];
const RANKING = ['ウールの毛布', '木のスツール', 'リネンのカーテン', '陶器のマグ'];
const TREND = [98, 104, 101, 112, 109, 120, 128];
const chartCode = (categories: string[], series: object[]) => ({ categories: raw(JSON.stringify(categories)), series: raw(JSON.stringify(series)) });
const chartHtml = (categories: string[], series: object[]) => ({ categories: JSON.stringify(categories), series: json(series) });
const chartControls = [size, bool('hideCaption', '題名を見た目から隠し、読み上げだけに残す'), bool('hideTable', '「表で見る」を付けない')];
const chartProps = [
  { name: 'caption / categories', type: 'string / string[]', description: '題名と、横軸の名前（必須）' },
  { name: 'series', type: 'ChartSeries[]', description: 'name / values（ない所は null）/ color（1〜8。省くと並び順）（必須）' },
  { name: 'unit / format', type: 'string / (value: number) => string', description: '値の単位と書き方' },
  { name: 'reference', type: '{ label, value }', description: '目標や平均など、比べる基準の線' },
  { name: 'categoryLabel', type: 'string', description: '表の 1 列目の見出し' },
];
const CHART_KEYS: Array<[string, string]> = [['← → ↑ ↓', '隣の値を読む'], ['Home / End', '最初・最後の値を読む'], ['Esc', '値の表示を消す']];
const barData = ({ direction }: Values) => (direction === 'horizontal' ? [RANKING, [{ name: '売上', values: [361, 504, 283, 136] }]] : [MONTHS, SALES]) as [string[], typeof SALES];

const QUESTION = '送料はいくらですか？';
const REPLY = '全国一律で 500 円です。5,000 円以上のお買い物では無料になります。';
const AI_NOTE = 'よくある質問をもとに、AI が作った回答です。大事なことは窓口で確かめてください。';

function ChatLogDemo({ lib, props }: { lib: Lib; props: Values }) {
  const [count, setCount] = useState(2);
  return (
    <div className="dx-wide dx-stack">
      <lib.ChatLog {...props} maxHeight="16rem">
        {Array.from({ length: count }, (_, index) => (
          <lib.ChatMessage key={index} from={index % 2 ? 'assistant' : 'user'} name={index % 2 ? '案内' : 'あなた'}>{index % 2 ? REPLY : QUESTION}</lib.ChatMessage>
        ))}
      </lib.ChatLog>
      <div><lib.Button variant="outline" size="sm" onClick={() => setCount(count + 1)}>発言を足す</lib.Button></div>
    </div>
  );
}

const KINDS = ['備品', '交通費'].map((value) => ({ value, label: value }));

function ErrorSummaryDemo({ lib, props }: { lib: Lib; props: Values }) {
  const [count, setCount] = useState(0);
  const id = useId();
  const errors = { [`${id}-title`]: '件名を入力してください', [`${id}-kind`]: '種類を選んでください' };
  return (
    <div className="dx-wide dx-stack">
      {/* ページを開いただけでは、フォーカスを奪わない */}
      <lib.ErrorSummary {...props} heading={props.heading || undefined} errors={errors} focusKey={count} autoFocus={count > 0} />
      <lib.TextInput id={`${id}-title`} label="件名" error={errors[`${id}-title`]} />
      <lib.RadioGroup id={`${id}-kind`} label="種類" orientation="horizontal" options={KINDS} error={errors[`${id}-kind`]} />
      <div>
        <lib.Button onClick={() => setCount(count + 1)}>送信する</lib.Button>
      </div>
    </div>
  );
}

const departments = [
  { value: 'general', label: '総務部', keywords: 'そうむぶ' },
  { value: 'accounting', label: '経理部', keywords: 'けいりぶ' },
  { value: 'sales1', label: '営業第一部', description: '東日本', keywords: 'えいぎょう' },
  { value: 'sales2', label: '営業第二部', description: '西日本', keywords: 'えいぎょう' },
  { value: 'legal', label: '法務部', keywords: 'ほうむぶ' },
  { value: 'hr', label: '人事部', keywords: 'じんじぶ', disabled: true },
];
const steps = [
  { id: 'draft', label: '起案', description: '4 月 1 日' },
  { id: 'review', label: '部門審査' },
  { id: 'finance', label: '経理確認' },
  { id: 'approve', label: '決裁' },
];
const history = [
  { id: '1', time: '4 月 3 日 14:20', dateTime: '2026-04-03T14:20', title: '経理部が差し戻し', description: '見積書の添付が不足しています。', tone: 'danger' as const },
  { id: '2', time: '4 月 2 日 10:05', dateTime: '2026-04-02T10:05', title: '営業部長が承認', tone: 'success' as const },
  { id: '3', time: '4 月 1 日 9:30', dateTime: '2026-04-01T09:30', title: '佐藤 花子が起案', description: '業務用パソコンの更新について', tone: 'accent' as const },
];
const tree: TreeNode[] = [
  {
    id: 'rules', label: '社内規程', children: [
      { id: 'work', label: '就業規則.pdf' },
      { id: 'expense', label: '旅費規程.pdf' },
      { id: 'forms', label: '様式', meta: 2, children: [{ id: 'f1', label: '出張申請書' }, { id: 'f2', label: '経費精算書' }] },
    ],
  },
  { id: 'minutes', label: '議事録', meta: 24, children: [{ id: 'm1', label: '第 12 回 取締役会' }] },
  { id: 'old', label: '旧規程（閲覧不可）', disabled: true },
];
const menuItems = [
  { id: 'copy', label: '複製', icon: <CopyIcon />, hint: '⌘D' },
  { id: 'download', label: 'PDF で保存', icon: <DownloadIcon /> },
  { id: 'share', label: '共有（権限がありません）', disabled: true },
  { id: 'delete', label: '削除', icon: <TrashIcon />, danger: true, separated: true },
];
const navGroups = [
  { items: [
    { id: 'home', label: 'ホーム', icon: <GridIcon /> },
    { id: 'inbox', label: '承認待ち', icon: <InboxIcon />, badge: 5 },
    { id: 'search', label: '文書検索', icon: <SearchIcon /> },
  ] },
  { title: '管理', items: [
    { id: 'users', label: '利用者', icon: <UserIcon /> },
    { id: 'settings', label: '設定', icon: <SettingsIcon /> },
  ] },
];

interface Line { name: string; quantity: number; price: number }
export const lines: Line[] = [
  { name: 'ノートパソコン 14 型', quantity: 12, price: 148000 },
  { name: '外付けディスプレイ', quantity: 12, price: 32800 },
  { name: '初期設定作業', quantity: 1, price: 180000 },
];
const yen = (value: number) => value.toLocaleString('ja-JP');
export const lineColumns: LedgerColumn<Line>[] = [
  { id: 'name', header: '品名', width: '13em', cell: (row) => row.name },
  { id: 'quantity', header: '数量', align: 'number', cell: (row) => yen(row.quantity) },
  { id: 'price', header: '単価', align: 'number', cell: (row) => yen(row.price) },
  { id: 'amount', header: '金額', align: 'number', cell: (row) => yen(row.quantity * row.price) },
];
const subtotal = lines.reduce((sum, row) => sum + row.quantity * row.price, 0);
export const lineTotals = [
  { label: '小計', value: yen(subtotal) },
  { label: '消費税（10%）', value: yen(subtotal * 0.1) },
  { label: '合計', value: yen(subtotal * 1.1), strong: true },
];
export const approvals = [
  { id: 'president', role: '社長' },
  { id: 'director', role: '部長', name: '高橋', date: '26.4.2' },
  { id: 'manager', role: '課長', name: '鈴木', date: '26.4.1' },
  { id: 'staff', role: '担当', name: '佐藤', date: '26.4.1' },
];
const clauses = [
  { id: 'purpose', title: '目的', body: <p>この規約は、本サービスの利用条件を定めるものです。</p> },
  {
    id: 'account', title: '利用登録', paragraphs: [
      { text: '利用を希望する者は、当社の定める方法で登録を申請します。' },
      { text: '当社は、次のいずれかに当たる場合、登録を認めないことがあります。', items: ['申請の内容に誤りがある場合', '過去に規約へ違反したことがある場合'] },
    ],
  },
];

function ConfirmDemo({ lib, props }: { lib: Lib; props: Values }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <lib.Button variant={props.variant === 'danger' ? 'danger' : 'primary'} onClick={() => setOpen(true)}>
        {props.confirmLabel}
      </lib.Button>
      <lib.ConfirmDialog
        {...(props as { title: string })}
        confirmText={props.confirmText || undefined}
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => new Promise((done) => setTimeout(done, 700))}
      />
    </>
  );
}

export const MORE_ENTRIES: Entry[] = [
  // ---------- 基本・アクション
  {
    id: 'button-group', name: 'ButtonGroup', jp: 'ボタングループ', category: ACTIONS,
    summary: '関連するボタンを、すき間なくつなげて見せます。',
    controls: [select('orientation', ['horizontal', 'vertical'], 'horizontal', '並べる向き'), bool('attached', 'すき間なくつなげる', true)],
    props: [{ name: 'label', type: 'string', description: 'まとまりの読み上げ名（必須）' }],
    render: (props, lib) => (
      <lib.ButtonGroup {...props} label="書類の操作">
        <lib.Button variant="outline">編集</lib.Button>
        <lib.Button variant="outline">複製</lib.Button>
        <lib.Button variant="outline">印刷</lib.Button>
      </lib.ButtonGroup>
    ),
    code: (changed) => jsx('ButtonGroup', { label: '書類の操作', ...changed }, '<Button variant="outline">編集</Button>\n<Button variant="outline">複製</Button>'),
  },
  {
    id: 'menu', name: 'Menu', jp: 'メニュー', category: ACTIONS,
    summary: 'ボタンから開く操作の一覧です。',
    controls: [
      select('variant', ['outline', 'primary', 'secondary', 'ghost'], 'outline', 'ボタンの見た目'), size, text('label', '操作', 'ボタンの文字'), disabled,
    ],
    props: [
      { name: 'items', type: 'MenuItem[]', description: 'id / label / icon / hint / danger / disabled / separated / onSelect（必須）' },
      { name: 'onSelect', type: '(id: string) => void', description: '選んだ項目の id' },
      { name: 'iconOnly / leadingIcon', type: 'boolean / ReactNode', description: 'アイコンだけのボタンにする' },
    ],
    keys: [['↑ / ↓', '項目を移動する。閉じているときは開く'], ['文字', 'その文字で始まる項目へ移動する'], ['Enter / Space', '実行する'], ['Esc', '閉じる']],
    render: (props, lib) => <lib.Menu {...(props as { label: string })} items={menuItems} />,
    code: (changed, { label }) => `const items = [
  { id: 'copy', label: '複製' },
  { id: 'delete', label: '削除', danger: true, separated: true },
];

${jsx('Menu', { label, items: raw('items'), onSelect: raw('run'), ...omit(changed, 'label') })}`,
  },
  {
    id: 'link', name: 'Link', jp: 'リンク', category: ACTIONS,
    summary: '文中や一覧のリンクです。外部リンクには印と読み上げの補足が付きます。',
    controls: [select('variant', ['underline', 'quiet', 'strong'], 'underline', '見た目'), text('children', '利用規約を読む', '文字'), bool('external', '新しいタブで開く')],
    render: (props, lib) => <lib.Link {...props} href="#/components/link" />,
    code: (changed, { children }) => jsx('Link', { href: '/terms', ...omit(changed, 'children') }, children),
  },
  {
    id: 'kbd', name: 'Kbd', jp: 'キー表示', category: ACTIONS,
    summary: 'キーボードのキーを示します。',
    controls: [size, text('keys', 'Ctrl+Shift+P', '「+」でつないだキー（React では配列）')],
    render: ({ keys, ...props }, lib) => <lib.Kbd {...props} keys={keys.split('+')} />,
    code: (changed, { keys }) => jsx('Kbd', { keys: raw(`[${keys.split('+').map((key: string) => `'${key}'`).join(', ')}]`), ...omit(changed, 'keys') }),
    element: { file: 'tl-kbd', html: (changed, { keys }) => html('tl-kbd', { keys, ...omit(changed, 'keys') }) },
  },
  {
    id: 'divider', name: 'Divider', jp: '区切り線', category: ACTIONS,
    summary: '内容を区切ります。二重罫や、文字を挟む形も選べます。',
    controls: [
      select('variant', ['solid', 'dashed', 'double', 'thick'], 'solid', '線の種類'),
      select('align', ['center', 'start', 'end'], 'center', '文字の位置'), text('children', 'または', '線の途中の文字'),
    ],
    props: [{ name: 'orientation', type: "'horizontal' | 'vertical'", description: '線の向き' }],
    render: (props, lib) => <div className="dx-narrow"><lib.Divider {...props} /></div>,
    code: (changed, { children }) => jsx('Divider', omit(changed, 'children'), children || undefined),
    element: { file: 'tl-divider', html: (changed, { children }) => html('tl-divider', { ...omit(changed, 'children'), style: 'width: 20rem' }, escapeHtml(children)) },
  },
  {
    id: 'icon-set-provider', name: 'IconSetProvider', jp: 'アイコンの切り替え', category: ACTIONS,
    summary: '内側の部品が使うアイコンをまとめて差し替えます。Glyphlet の 6 セットを同梱しています。Web Components では setIcons() を呼びます。',
    controls: [select('icons', Object.keys(SETS), 'retro', 'IconSet（名前と SVG 部品の対応）。省いた名前は標準の線画のまま')],
    render: ({ icons }, lib) => (
      <lib.IconSetProvider icons={SETS[icons as keyof typeof SETS] ?? {}}>
        <div className="dx-stack dx-narrow">
          <lib.Alert variant="success" title="保存しました" onClose={() => {}} />
          <lib.Alert variant="warning" title="期限が近づいています" />
          <lib.Select aria-label="部署" options={departments} defaultValue="legal" />
          <lib.Checkbox label="内容を確認した" defaultChecked />
          <lib.Pagination pageCount={5} />
        </div>
      </lib.IconSetProvider>
    ),
    code: (_, { icons }) => icons === 'standard'
      ? jsx('IconSetProvider', {}, '<App />')
      : `import { ${icons}Icons } from './trellislet/components/icon-sets/${icons}';\n\n${jsx('IconSetProvider', { icons: raw(`${icons}Icons`) }, '<App />')}`,
    elementCode: {
      name: 'setIcons()',
      code: ({ icons }) => icons === 'standard'
        ? `import { setIcons } from './trellislet/web-components/tl-base';\n\nsetIcons({}); // 標準の線画に戻す`
        : `import { setIcons } from './trellislet/web-components/tl-base';\nimport { ${icons}Icons } from './trellislet/web-components/icon-sets/${icons}';\n\nsetIcons(${icons}Icons); // 表示中の要素にも、あとから増えた要素にも効く`,
    },
    files: ({ icons }) => (icons === 'standard' ? [] : [`icon-sets/${icons}`]),
  },
  {
    id: 'locale-provider', name: 'LocaleProvider', jp: '言葉と書式の切り替え', category: ACTIONS,
    summary: '内側の部品の既定の言葉と、日付・数の書式をまとめて切り替えます。日本語と英語を同梱しています。Web Components では setLocale() を呼びます。',
    controls: [select('locale', ['ja', 'en'], 'en', '`en` か、{ lang, phrases }。省くと日本語')],
    render: ({ locale }, lib) => (
      <lib.LocaleProvider locale={locale === 'en' ? lib.en : undefined}>
        <div className="dx-stack dx-narrow">
          <lib.DatePicker label="Date" defaultValue="2026-04-01" era />
          <lib.Select label="Team" options={[{ value: 'design', label: 'Design' }]} />
          <lib.NumberInput label="Amount" defaultValue={1234567} />
          <lib.Link href="#/components/locale-provider" external>Release notes</lib.Link>
          <lib.Calendar defaultValue="2026-04-01" />
        </div>
      </lib.LocaleProvider>
    ),
    code: (_, { locale }) => locale === 'en'
      ? `import { en, LocaleProvider } from './trellislet/components/LocaleProvider';\n\n${jsx('LocaleProvider', { locale: raw('en') }, '<App />')}`
      : jsx('LocaleProvider', {}, '<App />'),
    elementCode: {
      name: 'setLocale()',
      code: ({ locale }) => `import { setLocale } from './trellislet/web-components/tl-base';\nimport { ${locale} } from './trellislet/web-components/lib/${locale === 'en' ? 'en' : 'locale'}';\n\nsetLocale(${locale}); // 表示中の要素にも、あとから増えた要素にも効く`,
    },
  },
  // ---------- フォーム
  {
    id: 'heading', name: 'Heading', jp: '見出し', category: TYPOGRAPHY,
    summary: '見出しです。階層と大きさを別々に決められ、7 種の飾りから選べます。theme はテーマごとに形が変わります。',
    controls: [
      text('children', '夏季休業のお知らせ', '見出しの文字'),
      select('decoration', ['none', 'theme', 'underline', 'bar', 'double', 'marker', 'lines'], 'theme', '飾り'),
      num('level', 2, 1, 6, '階層。h1〜h6 になる'),
      select('size', ['', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'], '', '文字の大きさ。省略時は階層で決まる'),
      select('align', ['start', 'center', 'end'], 'start', '揃え'), text('eyebrow', '', '上に添える短い文字'),
    ],
    render: ({ size, ...props }, lib) => <div className="dx-wide"><lib.Heading {...props} size={size || undefined} /></div>,
    code: (_changed, { children, ...all }) => jsx('Heading', headingProps(all), children),
    element: { file: 'tl-heading', html: (_changed, { children, ...all }) => html('tl-heading', headingProps(all), escapeHtml(children)) },
  },
  {
    id: 'text', name: 'Text', jp: '本文・強調', category: TYPOGRAPHY,
    summary: '見出し以外の文字です。大きさ、色、太さに加えて、マーカーや圏点などの飾りを付けられます。',
    controls: [
      text('children', '提出の締め切りは 4 月 30 日です。', '文字'),
      select('decoration', ['none', 'marker', 'underline', 'wavy', 'dots', 'strike'], 'none', '飾り。dots は圏点'),
      select('size', ['', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'], '', '文字の大きさ。省略時は本文の大きさ'),
      select('tone', ['', 'muted', 'accent', 'success', 'warning', 'danger', 'info'], '', '文字の色'),
      select('weight', ['', 'regular', 'medium', 'bold'], '', '太さ'), select('font', ['', 'body', 'heading', 'mono'], '', '書体'),
      select('align', ['', 'start', 'center', 'end', 'justify'], '', '揃え'),
      bool('tabular', '数字の幅をそろえる'), num('lines', 0, 0, 5, '省略するまでの行数。0 なら省略しない'),
    ],
    props: [{ name: 'as', type: "'p' | 'div' | 'figcaption' | 'span' | 'strong' | 'em' | 'small' | 'label' | 'time'", description: '描画する要素。文中では span など（Web Components では inline 属性）' }],
    render: ({ children, ...props }, lib) => <div className="dx-wide"><lib.Text {...filled(props)}>{children}</lib.Text></div>,
    code: (changed, { children }) => jsx('Text', filled(omit(changed, 'children')), children),
    element: { file: 'tl-text', html: (changed, { children }) => html('tl-text', filled(omit(changed, 'children')), escapeHtml(children)) },
  },
  {
    id: 'stack', name: 'Stack', jp: '縦の並び', category: LAYOUT,
    summary: '縦に並べて、間隔をそろえます。関連の強いものは小さい番号、まとまりの間は大きい番号にします。',
    controls: [num('gap', 4, 1, 6, '間隔。--tl-space-1〜6 の番号'), select('align', ['stretch', 'start', 'center', 'end'], 'stretch', '横の位置')],
    props: [asProp],
    render: (props, lib) => <div className="dx-narrow"><lib.Stack {...props}>{['下書き', '確認中', '承認済み'].map((label) => <lib.Card key={label} size="sm">{label}</lib.Card>)}</lib.Stack></div>,
    code: (changed) => jsx('Stack', changed, '<TextInput label="件名" />\n<Textarea label="理由" />'),
  },
  {
    id: 'inline', name: 'Inline', jp: '横の並び', category: LAYOUT,
    summary: '横に並べます。入りきらない分は、次の行へ折り返します。',
    controls: [
      num('gap', 3, 1, 6, '間隔。--tl-space-1〜6 の番号'), select('align', ['start', 'center', 'end', 'baseline'], 'center', '縦の位置'),
      select('justify', ['start', 'center', 'end', 'between'], 'start', '横の位置'),
    ],
    props: [asProp],
    render: (props, lib) => <div className="dx-wide"><lib.Inline {...props}><lib.Button>申請する</lib.Button><lib.Button variant="outline">入力に戻る</lib.Button><lib.Text>提出の締め切りは 4 月 30 日です。</lib.Text></lib.Inline></div>,
    code: (changed) => jsx('Inline', changed, '<Button>申請する</Button>\n<Button variant="outline">入力に戻る</Button>'),
  },
  {
    id: 'grid', name: 'Grid', jp: '格子の並び', category: LAYOUT,
    summary: '同じ幅の列に並べます。列の数は、置いた場所の幅に合わせて変わります。',
    controls: [
      select('column', ['sm', 'md', 'lg', 'aside'], 'sm', '1 列の最小の幅。aside は、主な内容と添える内容の 2 列'), num('gap', 4, 1, 6, '間隔。--tl-space-1〜6 の番号'),
      select('align', ['stretch', 'start', 'center', 'end'], 'stretch', '縦の位置'),
    ],
    props: [asProp],
    render: (props, lib) => <div className="dx-wide"><lib.Grid {...props}><lib.Stat label="売上" value="128" unit="万円" /><lib.Stat label="注文" value="312" unit="件" /><lib.Stat label="返品" value="4" unit="件" /></lib.Grid></div>,
    code: (changed) => jsx('Grid', { column: 'sm', ...changed }, '<Stat label="売上" value="128" unit="万円" />\n<Stat label="注文" value="312" unit="件" />'),
  },
  {
    id: 'container', name: 'Container', jp: '画面の外枠', category: LAYOUT,
    summary: '読みやすい最大幅と余白を決め、中のまとまりを縦に並べます。1 つの画面の一番外に 1 つ置きます。',
    controls: [
      select('size', ['sm', 'md', 'lg'], 'sm', '最大の幅（26rem・48rem・72rem）'), num('gap', 6, 1, 6, 'まとまりの間隔。--tl-space-1〜6 の番号'),
      bool('flush', '上下の余白をなくす'),
    ],
    props: [{ name: 'as', type: "'div' | 'main' | 'section'", description: '出力する要素。画面の主な内容なら main' }],
    render: (props, lib) => <lib.Container {...props}><lib.PageHeader title="設定" headingLevel={2} /><lib.Card>通知の設定</lib.Card><lib.Card>アカウント</lib.Card></lib.Container>,
    code: (changed) => jsx('Container', { as: 'main', size: 'md', ...changed }, '<PageHeader title="設定" />\n<Card>…</Card>'),
  },
  {
    id: 'prose', name: 'Prose', jp: '文章', category: TYPOGRAPHY,
    summary: '記事や規約など、素の HTML をまとめて整えます。Markdown から作った HTML にもそのまま使えます。',
    controls: [
      size, select('headings', ['theme', 'plain'], 'theme', 'h2 と h3 の飾り。theme はテーマごとに形が変わる'),
      bool('indent', '段落の頭を 1 字下げる'), bool('dropCap', '最初の 1 文字を大きくする'), bool('wide', '幅いっぱいに広げる'),
    ],
    render: (props, lib) => <lib.Prose {...props} dangerouslySetInnerHTML={{ __html: ARTICLE }} />,
    code: (changed) => jsx('Prose', changed, ARTICLE),
    element: { file: 'tl-prose', html: (changed) => html('tl-prose', changed, ARTICLE) },
  },
  {
    id: 'number-input', name: 'NumberInput', jp: '数値入力', category: FORMS,
    summary: '金額や数量の欄です。全角の数字も受け付け、3 桁ごとに区切ります。',
    controls: [...field('申請金額'), text('unit', '円', '単位'), num('step', 1000, 1, 10000, '刻み'), bool('stepper', '増減のボタンを付ける', true), bool('grouping', '3 桁ごとに区切る', true)],
    props: [...valueProps('number | null'), { name: 'min / max', type: 'number', description: '範囲。確定時に収める' }],
    keys: [['↑ / ↓', '刻みの分だけ増減する'], ['Page Up / Down', '刻みの 10 倍だけ増減する']],
    render: (props, lib) => <div className="dx-narrow"><lib.NumberInput {...props} defaultValue={148000} min={0} /></div>,
    code: (changed, all) => useStateCode('amount', '148000', jsx('NumberInput', { label: all.label, value: raw('amount'), onValueChange: raw('setAmount'), min: 0, unit: all.unit, step: all.step, ...omit(changed, 'label', 'unit', 'step') })),
  },
  {
    id: 'combobox', name: 'Combobox', jp: '検索できる選択欄', category: FORMS,
    summary: '文字を打って候補を絞り込みます。ひらがなとカタカナ、全角と半角を区別しません。',
    controls: [...field('担当部署'), text('placeholder', '部署名で検索', '空のときの文')],
    props: [...valueProps('string'), { name: 'options', type: 'ComboboxOption[]', description: 'value / label / description / keywords / disabled（必須）' }],
    keys: [['↑ / ↓', '候補を移動する'], ['Enter', '決める'], ['Esc', '閉じて元の値に戻す']],
    render: (props, lib) => <div className="dx-narrow"><lib.Combobox {...props} options={departments} /></div>,
    code: (changed, { label }) => `const options = [
  { value: 'general', label: '総務部', keywords: 'そうむぶ' },
  { value: 'accounting', label: '経理部', keywords: 'けいりぶ' },
];

${jsx('Combobox', { label, options: raw('options'), ...omit(changed, 'label') })}`,
  },
  {
    id: 'tag-input', name: 'TagInput', jp: '複数入力', category: FORMS,
    summary: '宛先やキーワードを、Enter か読点で区切って複数入れます。',
    controls: [...field('キーワード'), num('max', 5, 1, 10, '数の上限')],
    props: valueProps('string[]'),
    keys: [['Enter', '入力中の文字を加える'], ['Backspace', '欄が空なら最後の 1 つを消す']],
    render: (props, lib) => <div className="dx-narrow"><lib.TagInput {...props} defaultValue={['契約', '更新']} /></div>,
    code: (changed, { label }) => jsx('TagInput', { label, defaultValue: raw("['契約', '更新']"), ...omit(changed, 'label') }),
  },
  {
    id: 'calendar', name: 'Calendar', jp: 'カレンダー', category: FORMS,
    summary: '月ごとの表から日付を選びます。和暦の表示と、選べない日の指定に対応します。',
    controls: [size, bool('era', '年を和暦で表示する')],
    props: [
      ...valueProps('string'),
      { name: 'min / max', type: 'string', description: '選べる範囲（YYYY-MM-DD）' },
      { name: 'isDisabled', type: '(date: string) => boolean', description: '休業日など、選べない日' },
      { name: 'weekStart', type: '0 | 1', description: '週の始まり。0 が日曜' },
    ],
    keys: [['矢印', '日を移動する'], ['Page Up / Down', '月を移動する。Shift を足すと年'], ['Home / End', '週の始めと終わりへ移動する'], ['Enter / Space', '選ぶ']],
    render: (props, lib) => <lib.Card size="sm"><lib.Calendar {...props} defaultValue="2026-04-15" /></lib.Card>,
    code: (changed) => jsx('Calendar', { defaultValue: '2026-04-15', ...changed }),
  },
  {
    id: 'date-picker', name: 'DatePicker', jp: '日付入力', category: FORMS,
    summary: '手で打っても、カレンダーから選んでも入れられます。「令和8年4月1日」「R8.4.1」も読み取ります。',
    controls: [...field('希望日'), bool('era', '和暦を添える', true)],
    props: [...valueProps('string'), { name: 'min / max / isDisabled / weekStart', type: '—', description: 'Calendar と同じ' }],
    keys: [['Alt + ↓', 'カレンダーを開く'], ['Enter', '打った日付を確定する'], ['Esc', 'カレンダーを閉じる']],
    render: (props, lib) => <div className="dx-narrow"><lib.DatePicker {...props} defaultValue="2026-04-01" /></div>,
    code: (changed, { label, era }) => jsx('DatePicker', { label, name: 'date', ...(era ? { era } : {}), ...omit(changed, 'label', 'era') }),
  },
  {
    id: 'date-range-picker', name: 'DateRangePicker', jp: '期間入力', category: FORMS,
    summary: '開始日と終了日を入れます。手で打っても、1 つのカレンダーで 2 回選んでもよく、「今月」「今年度」などの候補も出せます。',
    controls: [...field('集計する期間'), bool('era', '和暦を添える'), num('fiscalStart', 4, 1, 12, '年度が始まる月')],
    props: [
      { name: 'value / defaultValue', type: 'DateRange', description: '開始日と終了日。{ start, end } で、両端の日を含む' },
      { name: 'onValueChange', type: '(value: DateRange) => void', description: '値が変わったときに呼ばれる' },
      { name: 'presets', type: 'Array<RangePresetName | RangePreset>', description: 'today / last-7-days / this-month / last-month / this-fiscal-year / last-fiscal-year か、{ label, start, end }' },
      { name: 'startName / endName', type: 'string', description: 'フォームで送るときの名前' },
      { name: 'min / max / isDisabled / weekStart', type: '—', description: 'Calendar と同じ。期間の途中には、選べない日を含められる' },
    ],
    keys: [['Alt + ↓', 'カレンダーを開く'], ['矢印 と Enter', '開始日、終了日の順に選ぶ'], ['Esc', '選びかけをやめて閉じる']],
    render: (props, lib) => <div className="dx-narrow"><lib.DateRangePicker {...props} defaultValue={{ start: '2026-04-06', end: '2026-04-17' }} presets={['this-month', 'last-month', 'this-fiscal-year']} /></div>,
    code: (changed, { label }) => useStateCode('period', "{ start: '2026-04-06', end: '2026-04-17' }", jsx('DateRangePicker', { label, value: raw('period'), onValueChange: raw('setPeriod'), presets: raw("['this-month', 'last-month', 'this-fiscal-year']"), ...omit(changed, 'label') })),
  },
  {
    id: 'time-input', name: 'TimeInput', jp: '時刻入力', category: FORMS,
    summary: '手で打つ時刻の欄です。「930」「9時半」「午後3時」も読み取り、刻みと範囲にそろえます。',
    controls: [...field('始業時刻'), num('step', 15, 1, 60, '刻み（分）。打った時刻は、近い刻みにそろえる'), bool('over24', '翌日の時刻を 25:00 のように書ける')],
    props: [...valueProps('string'), { name: 'min / max', type: 'string', description: '範囲（HH:MM）。確定時に収める' }],
    keys: [['↑ / ↓', '刻みの分だけ動かす'], ['Page Up / Down', '1 時間動かす'], ['Enter', '打った時刻を確定する']],
    render: (props, lib) => <div className="dx-narrow"><lib.TimeInput {...props} defaultValue="09:00" /></div>,
    code: (changed, { label, step }) => jsx('TimeInput', { label, name: 'start', defaultValue: '09:00', step, ...omit(changed, 'label', 'step') }),
  },
  {
    id: 'file-upload', name: 'FileUpload', jp: 'ファイル選択', category: FORMS,
    summary: 'ファイルを選ぶか、ドラッグして置きます。種類と大きさを確かめてから受け取ります。',
    controls: [size, text('label', '添付書類', '見出し'), text('description', 'PDF か画像、1 つ 5 MB まで', '補足の説明'), text('error', '', 'エラー文'), text('accept', '.pdf,image/*', '受け付ける種類'), bool('multiple', '複数を受け付ける', true), bool('required', '必須の印を付ける'), disabled],
    props: [...valueProps('File[]'), { name: 'maxSize', type: 'number', description: '1 つあたりの上限（バイト）' }, { name: 'onReject', type: '(rejected) => void', description: '受け付けなかったファイルと理由' }],
    render: (props, lib) => <div className="dx-narrow"><lib.FileUpload {...props} maxSize={5 * 1024 * 1024} /></div>,
    code: (changed, { label, accept, multiple }) => useStateCode('files', '[]', jsx('FileUpload', { label, accept, multiple, maxSize: raw('5 * 1024 * 1024'), value: raw('files'), onValueChange: raw('setFiles'), ...omit(changed, 'label', 'accept', 'multiple') })),
  },
  {
    id: 'pin-input', name: 'PinInput', jp: '確認コード', category: FORMS,
    summary: '1 桁ずつ枠を分けた数字の欄です。まとめて貼り付けられます。',
    controls: [size, text('label', '確認コード', '見出し'), num('length', 6, 4, 8, '桁数'), text('error', '', 'エラー文'), bool('masked', '文字を伏せる'), disabled],
    props: [...valueProps('string'), { name: 'onComplete', type: '(value: string) => void', description: 'すべて埋まったときに呼ばれる' }],
    keys: [['← / →', '桁を移動する'], ['Backspace', '消して前の桁へ戻る']],
    render: (props, lib) => <lib.PinInput {...(props as { label: string })} />,
    code: (changed, { label }) => jsx('PinInput', { label, onComplete: raw('verify'), ...omit(changed, 'label') }),
  },
  {
    id: 'segmented-control', name: 'SegmentedControl', jp: 'セグメント', category: FORMS,
    summary: '少ない選択肢から 1 つを選びます。',
    controls: [select('variant', ['solid', 'soft'], 'solid', '見た目'), size, bool('fullWidth', '幅いっぱいに広げる'), disabled],
    props: [...valueProps('string'), { name: 'options', type: 'SegmentedOption[]', description: 'value / label / icon / disabled（必須）' }, { name: 'label', type: 'string', description: '読み上げ名（必須）' }],
    keys: [['矢印', '選択を移す']],
    render: (props, lib) => <lib.SegmentedControl {...props} label="期間" options={[{ value: 'month', label: '月次' }, { value: 'quarter', label: '四半期' }, { value: 'year', label: '年次' }]} />,
    code: (changed) => jsx('SegmentedControl', { label: '期間', options: raw("[\n    { value: 'month', label: '月次' },\n    { value: 'year', label: '年次' },\n  ]"), ...changed }),
  },
  {
    id: 'error-summary', name: 'ErrorSummary', jp: '誤りのまとめ', category: FORMS,
    summary: '送信したときの誤りを上部にまとめ、各欄へのリンクを並べます。現れると、フォーカスが移ります。',
    controls: [size, text('heading', '', '見出し。省くと件数を入れた文になる')],
    props: [
      { name: 'errors', type: 'Record<string, ReactNode>', description: '欄の id → エラーの文。欄の error と同じものを渡す。文が空の欄は出さない' },
      { name: 'headingLevel', type: '2 | 3 | 4 | 5 | 6', description: '見出しの階層（既定は 2）' },
      { name: 'focusKey', type: 'string | number', description: '値が変わるたびに、まとめへフォーカスを移す。送信した回数を渡す' },
      { name: 'autoFocus', type: 'boolean', description: 'フォーカスを移すか（既定は true）' },
    ],
    keys: [['Tab', 'リンクへ移る'], ['Enter', 'その欄へ移る。ラジオボタンなら、選んでいるものか最初のものへ']],
    render: (props, lib) => <ErrorSummaryDemo lib={lib} props={props} />,
    code: (changed) => `const errors = {
  title: title ? undefined : '件名を入力してください',
  kind: kind ? undefined : '種類を選んでください',
};

${jsx('ErrorSummary', { ...filled(changed), errors: raw('errors'), focusKey: raw('submitCount') })}
<TextInput id="title" label="件名" error={errors.title} />
<RadioGroup id="kind" label="種類" orientation="horizontal" options={kinds} error={errors.kind} />`,
  },
  {
    id: 'form-section', name: 'FormSection', jp: 'フォームの項目群', category: FORMS,
    summary: '申請書や設定画面の、項目のまとまりです。続けて並べると罫線で区切られます。',
    controls: [
      select('layout', ['split', 'stacked'], 'split', '見出しを左に置くか、上に置くか'), text('number', '1', '見出しの前の番号'), text('title', '申請者', '見出し'),
      text('description', '社員番号は社員証の裏面にあります。', '補足'), select('requirement', ['required', 'optional'], 'required', '見出しの横の印'),
    ],
    render: (props, lib) => (
      <div className="dx-wide">
        <lib.FormSection {...props} title={props.title}>
          <lib.TextInput label="氏名" defaultValue="佐藤 花子" />
          <lib.TextInput label="社員番号" placeholder="A-00000" />
        </lib.FormSection>
      </div>
    ),
    code: (changed, all) => jsx('FormSection', { ...filled(omit(all as Attributes, 'layout')), ...omit(changed, 'number', 'title', 'description', 'requirement') }, '<TextInput label="氏名" />\n<TextInput label="社員番号" />'),
  },
  // ---------- フィードバック
  {
    id: 'banner', name: 'Banner', jp: 'バナー', category: FEEDBACK,
    summary: '画面の幅いっぱいに出す、全体へのお知らせです。',
    controls: [select('variant', ['neutral', 'info', 'success', 'warning', 'danger'], 'neutral', '意味'), size, text('children', '4 月 5 日 22:00 から、点検のため停止します。', '文'), bool('closable', '閉じるボタンを付ける（React では onClose）', true)],
    props: [{ name: 'action', type: 'ReactNode', description: '文の後ろに置くリンクなど' }, { name: 'onClose', type: '() => void', description: '渡すと閉じるボタンが付く' }],
    render: ({ closable, ...props }, lib) => <div className="dx-wide"><lib.Banner {...props} onClose={closable ? () => {} : undefined} /></div>,
    code: (changed, { children, closable }) => jsx('Banner', { ...omit(changed, 'children', 'closable'), ...(closable ? { onClose: raw('close') } : {}) }, children),
    element: { file: 'tl-banner', html: (changed, { children, closable }) => html('tl-banner', { ...omit(changed, 'children', 'closable'), closable, style: 'width: 100%' }, escapeHtml(children)) },
  },
  {
    id: 'confirm-dialog', name: 'ConfirmDialog', jp: '確認ダイアログ', category: FEEDBACK,
    summary: '実行してよいかを尋ねます。処理が終わるまで待ち、失敗したら開いたまま知らせます。',
    controls: [
      select('variant', ['default', 'danger'], 'danger', '取り消せない操作は danger'), text('title', '申請を取り下げますか', '見出し'),
      text('description', '取り下げると、承認の記録も消えます。', '補足'), text('confirmLabel', '取り下げる', '実行するボタンの文字'), text('confirmText', '', 'この言葉を打つまで実行できない'),
    ],
    props: [{ name: 'open / onClose', type: 'boolean / () => void', description: '開閉の状態（必須）' }, { name: 'onConfirm', type: '() => void | Promise', description: 'Promise が終わるまで待機表示にする（必須）' }],
    keys: [['Tab', '内側だけを循環する'], ['Esc', '取り消す']],
    render: (props, lib) => <ConfirmDemo lib={lib} props={props} />,
    code: (_, all) => useStateCode('open', 'false', jsx('ConfirmDialog', { open: raw('open'), onClose: raw('() => setOpen(false)'), onConfirm: raw('withdraw'), ...filled(all) })),
  },
  {
    id: 'popover', name: 'Popover', jp: 'ポップオーバー', category: FEEDBACK,
    summary: 'ボタンのそばに、説明や短い入力を出します。',
    controls: [select('placement', ['bottom', 'top', 'left', 'right'], 'bottom', '出す向き。入らなければ反転する'), text('label', '絞り込み', 'ボタンの文字'), text('title', '表示する書類', '見出し'), disabled],
    props: [{ name: 'children', type: 'ReactNode | (close) => ReactNode', description: '中身。関数なら閉じる処理を受け取れる' }, { name: 'open / onOpenChange', type: 'boolean / (open) => void', description: '開閉の状態（省ける）' }],
    keys: [['Enter / Space', '開閉する'], ['Esc', '閉じてボタンに戻る']],
    render: (props, lib) => (
      <lib.Popover {...props} label={props.label}>
        {(close) => (
          <div className="dx-stack">
            <lib.Checkbox label="承認待ち" defaultChecked />
            <lib.Checkbox label="差戻し" />
            <lib.Button size="sm" onClick={close}>適用</lib.Button>
          </div>
        )}
      </lib.Popover>
    ),
    code: (changed, { label, title }) => jsx('Popover', { label, title, ...omit(changed, 'label', 'title') }, '{(close) => <Button onClick={close}>適用</Button>}'),
  },
  {
    id: 'empty-state', name: 'EmptyState', jp: '空の状態', category: FEEDBACK,
    summary: '一覧が空のときに、理由と次にすることを伝えます。',
    controls: [select('variant', ['plain', 'outline', 'filled'], 'outline', '囲み方'), size, text('title', '承認待ちの書類はありません', '見出し'), text('description', '新しい申請が届くと、ここに並びます。', '補足')],
    props: [{ name: 'icon / action', type: 'ReactNode', description: 'アイコンと、次の操作' }],
    render: (props, lib) => <div className="dx-wide"><lib.EmptyState {...props} title={props.title} action={<lib.Button size="sm" variant="outline">申請を作る</lib.Button>} /></div>,
    code: (changed, { variant, title, description }) => jsx('EmptyState', { variant, title, description, ...omit(changed, 'variant', 'title', 'description'), action: raw('<Button size="sm" variant="outline">申請を作る</Button>') }),
    element: { file: 'tl-empty-state', html: (changed, { variant, title, description }) => html('tl-empty-state', { variant, heading: title, description, ...omit(changed, 'variant', 'title', 'description'), style: 'width: 100%' }, '<tl-button slot="action" size="sm" variant="outline">申請を作る</tl-button>') },
  },
  {
    id: 'spinner', name: 'Spinner', jp: 'スピナー', category: FEEDBACK,
    summary: '終わる時期が分からない待ち時間を示します。',
    controls: [select('variant', ['ring', 'dots', 'bar'], 'ring', '形'), size, text('label', '照会しています', '読み上げる文'), bool('showLabel', '文を見せる', true)],
    render: (props, lib) => <lib.Spinner {...props} />,
    code: (changed, { label, showLabel }) => jsx('Spinner', { label, showLabel, ...omit(changed, 'label', 'showLabel') }),
    element: { file: 'tl-spinner', html: (changed, { label, showLabel }) => html('tl-spinner', { label, showLabel, ...omit(changed, 'label', 'showLabel') }) },
  },
  // ---------- ナビゲーション・データ
  {
    id: 'breadcrumb', name: 'Breadcrumb', jp: 'パンくずリスト', category: DATA,
    summary: '今いる場所を階層で示します。長いときは間をまとめます。',
    controls: [select('separator', ['chevron', 'slash'], 'chevron', '区切り'), size, num('maxItems', 5, 3, 6, 'これより多い階層をまとめる')],
    props: [{ name: 'items', type: 'BreadcrumbItem[]', description: 'label / href / onClick。最後が今の画面（必須）' }],
    render: (props, lib) => <lib.Breadcrumb {...props} items={['ホーム', '文書管理', '社内規程', '総務', '旅費規程'].map((label) => ({ label, href: '#/components/breadcrumb' }))} />,
    code: (changed) => jsx('Breadcrumb', { items: raw("[\n    { label: 'ホーム', href: '/' },\n    { label: '文書管理', href: '/docs' },\n    { label: '旅費規程' },\n  ]"), ...changed }),
  },
  {
    id: 'stepper', name: 'Stepper', jp: '手順', category: DATA,
    summary: '申請や設定など、順番のある手続きの今の位置を示します。',
    controls: [select('variant', ['circle', 'arrow', 'bar'], 'circle', '形'), select('orientation', ['horizontal', 'vertical'], 'horizontal', '並べる向き'), size, num('current', 2, 0, 4, '今の段階（0 から）')],
    props: [{ name: 'steps', type: 'StepItem[]', description: 'id / label / description / error（必須）' }, { name: 'onStepClick', type: '(index) => void', description: '渡すと、済んだ段階を押して戻れる' }],
    render: (props, lib) => <div className="dx-wide"><lib.Stepper {...(props as { current: number })} steps={steps} /></div>,
    code: (changed, { current }) => jsx('Stepper', { steps: raw("[\n    { id: 'draft', label: '起案' },\n    { id: 'review', label: '部門審査' },\n    { id: 'approve', label: '決裁' },\n  ]"), current, ...omit(changed, 'current') }),
    element: { file: 'tl-stepper', html: (changed, { current }) => html('tl-stepper', { steps: '起案,部門審査,経理確認,決裁', current, ...omit(changed, 'current'), style: 'width: 100%' }) },
  },
  {
    id: 'timeline', name: 'Timeline', jp: 'タイムライン', category: DATA,
    summary: '出来事を時間の順に並べます。ledger は日時を左にそろえた台帳の形です。',
    controls: [select('variant', ['line', 'ledger'], 'line', '形'), size],
    props: [{ name: 'items', type: 'TimelineItem[]', description: 'id / title / time / dateTime / description / icon / tone（必須）' }],
    render: (props, lib) => <div className="dx-wide"><lib.Timeline {...props} items={history} /></div>,
    code: (changed) => jsx('Timeline', { items: raw("[\n    { id: '1', time: '4 月 2 日', title: '部長が承認', tone: 'success' },\n    { id: '2', time: '4 月 1 日', title: '佐藤が起案' },\n  ]"), ...changed }),
  },
  {
    id: 'tree-view', name: 'TreeView', jp: 'ツリー', category: DATA,
    summary: 'フォルダーや組織図など、階層のある一覧です。',
    controls: [size, bool('icons', 'フォルダーと書類のアイコン', true), bool('guides', '階層の縦線', true)],
    props: [{ name: 'nodes', type: 'TreeNode[]', description: 'id / label / icon / meta / children / disabled（必須）' }, ...valueProps('string'), { name: 'expanded / onExpandedChange', type: 'string[] / (ids) => void', description: '開いている階層' }],
    keys: [['↑ / ↓', '行を移動する'], ['→ / ←', '開く、閉じる、親へ戻る'], ['Enter / Space', '選ぶ']],
    render: (props, lib) => <div className="dx-narrow"><lib.TreeView {...props} label="文書" nodes={tree} defaultExpanded={['rules', 'forms']} defaultValue="expense" /></div>,
    code: (changed) => jsx('TreeView', { label: '文書', nodes: raw("[\n    { id: 'rules', label: '社内規程', children: [{ id: 'work', label: '就業規則.pdf' }] },\n  ]"), defaultExpanded: raw("['rules']"), ...changed }),
  },
  {
    id: 'side-nav', name: 'SideNav', jp: 'サイドメニュー', category: DATA,
    summary: '画面の左に置く案内です。solid は業務システムらしい濃い面になります。',
    controls: [select('variant', ['plain', 'solid'], 'solid', '面の色'), size, bool('collapsed', 'アイコンだけに畳む')],
    props: [{ name: 'groups', type: 'SideNavGroup[]', description: 'title / items（id / label / icon / href / badge / disabled）（必須）' }, ...valueProps('string'), { name: 'header / footer', type: 'ReactNode', description: '上下に置くもの' }],
    render: (props, lib) => <lib.SideNav {...props} groups={navGroups} defaultValue="inbox" header="文書管理システム" footer="総務部 佐藤 花子" />,
    code: (changed, { variant }) => jsx('SideNav', { variant, defaultValue: 'inbox', groups: raw("[\n    { items: [{ id: 'home', label: 'ホーム' }, { id: 'inbox', label: '承認待ち', badge: 5 }] },\n  ]"), ...omit(changed, 'variant') }),
  },
  {
    id: 'page-header', name: 'PageHeader', jp: 'ページの見出し', category: DATA,
    summary: '画面のいちばん上の題名と操作です。',
    controls: [select('variant', ['plain', 'rule', 'band'], 'band', '飾り'), size, text('eyebrow', '総務部', '題名の上の小さな文字'), text('title', '備品購入の申請', '題名'), text('description', '10 万円以上の購入には、部長の決裁が必要です。', '補足')],
    props: [{ name: 'status / actions / navigation', type: 'ReactNode', description: '状態の印、右側の操作、上に置くパンくずリスト' }, { name: 'meta', type: '{ label, value }[]', description: '番号・日付などの短い情報' }],
    render: (props, lib) => (
      <div className="dx-wide">
        <lib.PageHeader {...props} title={props.title} headingLevel={3} status={<lib.Badge variant="warning">審査中</lib.Badge>} meta={[{ label: '申請番号', value: 'GA-2026-0412' }, { label: '起案日', value: '2026/04/01' }]} actions={<lib.Button size="sm">申請する</lib.Button>} />
      </div>
    ),
    code: (changed, all) => jsx('PageHeader', { variant: all.variant, eyebrow: all.eyebrow, title: all.title, ...omit(changed, 'variant', 'eyebrow', 'title'), actions: raw('<Button size="sm">申請する</Button>') }),
  },
  {
    id: 'stat', name: 'Stat', jp: '数値', category: DATA,
    summary: '1 つの数値を大きく示します。減るほど良い値では tone で色を変えます。',
    controls: [
      select('variant', ['outline', 'plain', 'band'], 'band', '囲み方'), size, text('label', '売上高', '項目名'), text('value', '1,284', '数値'), text('unit', '百万円', '単位'),
      text('change', '+12.4%', '前の期との差'), select('trend', ['up', 'down', 'flat'], 'up', '増減の向き'), text('note', '前年同期比', '補足'),
    ],
    props: [{ name: 'tone', type: "'positive' | 'negative' | 'neutral'", description: '良し悪しの色。省くと増加が緑' }, { name: 'icon / loading', type: 'ReactNode / boolean', description: 'アイコンと読み込み中の表示' }],
    render: (props, lib) => <div className="dx-narrow"><lib.Stat {...(props as { label: string; value: string })} /></div>,
    code: (_, all) => jsx('Stat', filled(all)),
    element: { file: 'tl-stat', html: (_, all) => html('tl-stat', { ...filled(all), style: 'width: 18rem' }) },
  },
  // ---------- グラフ
  {
    id: 'sparkline', name: 'Sparkline', jp: '小さな推移', category: CHARTS,
    summary: '数値の横に添える、軸のない小さなグラフです。増減の形だけを見せます。値を読んでほしいときは LineChart を使います。',
    controls: [
      select('variant', ['line', 'area', 'bar'], 'line', '線、塗り、棒'), size, num('color', 1, 1, 8, 'グラフの色の番号'),
      bool('fullWidth', '置いた場所の幅いっぱいに広げる'), text('unit', '万円', '値の単位。読み上げに使う'),
    ],
    props: [{ name: 'label / values', type: 'string / (number | null)[]', description: '何の値かと、古い順の値（必須）' }, { name: 'format', type: '(value: number) => string', description: '値の書き方' }],
    render: (props, lib) => <div className="dx-narrow"><lib.Sparkline {...props} label="売上の推移" values={TREND} /></div>,
    code: (changed) => jsx('Sparkline', { label: '売上の推移', values: raw(JSON.stringify(TREND)), unit: '万円', ...changed }),
    element: { file: 'tl-sparkline', html: (changed) => html('tl-sparkline', { label: '売上の推移', values: JSON.stringify(TREND), unit: '万円', ...changed }) },
  },
  {
    id: 'bar-chart', name: 'BarChart', jp: '棒グラフ', category: CHARTS,
    summary: '項目どうしの量を、棒の長さで比べます。縦軸は必ず 0 から始まります。名前が長いときは横向きにし、大きい順に並べます。',
    controls: [
      select('direction', ['vertical', 'horizontal'], 'vertical', '棒を伸ばす向き'), bool('stacked', '積み上げて、合計と内訳を見せる'),
      bool('showValues', '棒の先に値を書く（12 本まで）'), bool('patterns', '色に模様を重ねる。白黒の印刷に使う'), ...chartControls,
    ],
    props: chartProps,
    keys: CHART_KEYS,
    render: (props, lib) => {
      const [categories, series] = barData(props);
      return <div className="dx-wide"><lib.BarChart {...props} caption="売上" unit="万円" categoryLabel={props.direction === 'horizontal' ? '商品' : '月'} categories={categories} series={series} /></div>;
    },
    code: (changed, all) => jsx('BarChart', { caption: '売上', unit: '万円', categoryLabel: all.direction === 'horizontal' ? '商品' : '月', ...chartCode(...barData(all)), ...changed }),
    element: { file: 'tl-bar-chart', html: (changed, all) => html('tl-bar-chart', { caption: '売上', unit: '万円', categoryLabel: all.direction === 'horizontal' ? '商品' : '月', ...chartHtml(...barData(all)), ...changed }) },
  },
  {
    id: 'line-chart', name: 'LineChart', jp: '折れ線グラフ', category: CHARTS,
    summary: '時間に沿った変化を、線の傾きで見せます。系列は色だけでなく、線の種類と名前でも見分けられます。',
    controls: [bool('zero', '縦軸を 0 から始める'), ...chartControls],
    props: chartProps,
    keys: CHART_KEYS,
    render: (props, lib) => <div className="dx-wide"><lib.LineChart {...props} caption="売上の推移" unit="万円" categoryLabel="月" categories={MONTHS} series={SALES} reference={{ label: '店舗の目標', value: 130 }} /></div>,
    code: (changed) => jsx('LineChart', { caption: '売上の推移', unit: '万円', categoryLabel: '月', ...chartCode(MONTHS, SALES), reference: raw("{ label: '店舗の目標', value: 130 }"), ...changed }),
    element: { file: 'tl-line-chart', html: (changed) => html('tl-line-chart', { caption: '売上の推移', unit: '万円', categoryLabel: '月', ...chartHtml(MONTHS, SALES), reference: '{"label":"店舗の目標","value":130}', ...changed }) },
  },
  // ---------- 対話
  {
    id: 'chat-log', name: 'ChatLog', jp: '会話の枠', category: CHAT,
    summary: '会話を古い順に並べます。下端を見ている間だけ新しい内容に付いていき、上を読んでいるときや文字を選んでいるときは動かしません。',
    controls: [text('label', '会話', '会話の名前。読み上げに使う'), text('announcement', '', '読み上げだけで伝える今の状況。「回答が届きました」など')],
    props: [
      { name: 'followKey', type: 'string | number', description: '変わると、いちばん新しい所へ動く。Web Components 版は scrollToLatest()' },
      { name: 'maxHeight', type: 'string', description: '高さの上限。省くと、置いた場所の高さに合わせる' },
    ],
    render: (props, lib) => <ChatLogDemo lib={lib} props={props} />,
    code: (changed) => jsx('ChatLog', { maxHeight: '16rem', ...changed }, `<ChatMessage from="user" name="あなた">${QUESTION}</ChatMessage>\n<ChatMessage from="assistant" name="案内">\n  ${REPLY}\n</ChatMessage>`),
    imports: ['ChatMessage'],
    element: { file: 'tl-chat-log', html: (changed) => html('tl-chat-log', { maxHeight: '16rem', ...changed }, `<tl-chat-message from="user" name="あなた">${QUESTION}</tl-chat-message>\n<tl-chat-message name="案内">${REPLY}</tl-chat-message>`) },
  },
  {
    id: 'chat-message', name: 'ChatMessage', jp: '発言', category: CHAT,
    summary: '会話の中の 1 つの発言です。Markdown などは変換してから、中に置いた Prose に渡します。',
    controls: [
      select('from', ['assistant', 'user'], 'assistant', 'だれの発言か。user は画面を使っている人'), select('status', ['done', 'streaming', 'stopped', 'failed'], 'done', '届いている途中、止めた、作れなかった'),
      size, text('name', '案内', '発言した人や機能の名前'), bool('hideName', '名前を見た目から隠し、読み上げだけに残す'),
    ],
    props: [
      { name: 'avatar / label / time', type: 'ReactNode', description: '名前の横に添えるもの' }, { name: 'actions', type: 'ReactNode', description: 'コピーなどの操作。届いている途中は出ない' },
      { name: 'statusText', type: 'ReactNode', description: '状態の文。省くと既定の文' },
    ],
    render: (props, lib) => (
      <div className="dx-wide">
        <lib.ChatMessage {...props} from={props.from} name={props.name} time="10:24" actions={<lib.Button size="sm" variant="ghost">コピーする</lib.Button>}>{REPLY}{' '}</lib.ChatMessage>
      </div>
    ),
    code: (changed, all) => jsx('ChatMessage', { from: all.from, name: all.name, time: '10:24', ...changed }, REPLY),
    element: { file: 'tl-chat-message', html: (changed, all) => html('tl-chat-message', { from: all.from, name: all.name, time: '10:24', ...changed }, `${REPLY}<tl-button slot="actions" size="sm" variant="ghost">コピーする</tl-button>`) },
  },
  {
    id: 'chat-composer', name: 'ChatComposer', jp: '送信欄', category: CHAT,
    summary: '会話の送信欄です。日本語の変換を確定する Enter では送信しません。指で操作する端末では、Enter は改行になります。',
    controls: [
      size, bool('busy', '回答を作っている間。送信の代わりに「止める」が出る'), select('submitKey', ['enter', 'mod-enter'], 'enter', '送信するキー'),
      text('accept', '.pdf,image/*', '受け付けるファイル。空にすると、添付できない'), text('placeholder', '質問を入力', '入力の例'), text('note', 'AI の回答は誤ることがあります。', '欄の下の注意書き'), disabled,
    ],
    props: [
      { name: 'onSend', type: '(message: { text, files }) => void', description: '送信したとき（必須）' }, { name: 'onStop', type: '() => void', description: '「止める」を押したとき' },
      { name: 'value / files', type: 'string / File[]', description: '入力中の内容（省くと部品が持つ）' }, { name: 'tools', type: 'ReactNode', description: '添付ボタンの横に置く操作' },
    ],
    keys: [['Enter', '送信する（submitKey が mod-enter なら改行）'], ['Shift + Enter', '改行する'], ['Ctrl / ⌘ + Enter', '送信する']],
    render: (props, lib) => <div className="dx-wide"><lib.ChatComposer {...props} onSend={() => {}} onStop={() => {}} /></div>,
    code: (_, all) => jsx('ChatComposer', { ...filled(all), ...(all.size === 'md' && { size: undefined }), ...(all.submitKey === 'enter' && { submitKey: undefined }), ...(all.busy && { onStop: raw('stop') }), onSend: raw('({ text, files }) => send(text, files)') }),
    element: { file: 'tl-chat-composer', html: (_, all) => html('tl-chat-composer', { ...filled(all), ...(all.size === 'md' && { size: undefined }), ...(all.submitKey === 'enter' && { submitKey: undefined }) }) },
  },
  {
    id: 'ai-label', name: 'AiLabel', jp: 'AI の印', category: CHAT,
    summary: 'AI が作った内容に付けます。押すと、何をもとに作ったかと、注意することを読めます。人が書き直したら「AI の案に戻す」に変えられます。',
    controls: [size, text('label', 'AI が作成', '印の文字'), bool('edited', '人が書き直した')].map((control) => (control.prop === 'size' ? { ...control, value: 'sm' } as Control : control)),
    props: [{ name: 'children', type: 'ReactNode', description: '根拠と注意（必須）' }, { name: 'onRevert', type: '() => void', description: '「AI の案に戻す」を押したとき' }],
    render: (props, lib) => <lib.AiLabel {...props} onRevert={() => {}}>{AI_NOTE}</lib.AiLabel>,
    code: (changed) => jsx('AiLabel', { ...changed, ...(changed.edited && { onRevert: raw('revert') }) }, AI_NOTE),
    element: { file: 'tl-ai-label', html: (changed) => html('tl-ai-label', changed, AI_NOTE) },
  },
  // ---------- 帳票・書類
  {
    id: 'description-list', name: 'DescriptionList', jp: '項目と内容', category: DOCUMENTS,
    summary: '項目名と内容の組です。申請内容の確認や会社概要に使います。',
    controls: [select('variant', ['table', 'ruled', 'plain'], 'table', '罫線'), size, bool('twoColumns', '2 組ずつ横に並べる（columns={2}）', true)],
    props: [{ name: 'items', type: 'DescriptionItem[]', description: 'term / description / wide（必須）' }],
    render: ({ twoColumns, ...props }, lib) => (
      <div className="dx-wide">
        <lib.DescriptionList {...props} columns={twoColumns ? 2 : 1} items={[
          { term: '申請番号', description: 'GA-2026-0412' }, { term: '起案日', description: '令和 8 年 4 月 1 日' },
          { term: '所属', description: '営業第一部' }, { term: '起案者', description: '佐藤 花子' },
          { term: '件名', description: '業務用パソコンの更新について', wide: true },
        ]} />
      </div>
    ),
    code: (changed, { twoColumns }) => jsx('DescriptionList', { ...(twoColumns ? { columns: 2 } : {}), items: raw("[\n    { term: '申請番号', description: 'GA-2026-0412' },\n    { term: '件名', description: 'パソコンの更新', wide: true },\n  ]"), ...omit(changed, 'twoColumns') }),
  },
  {
    id: 'ledger-table', name: 'LedgerTable', jp: '明細表', category: DOCUMENTS,
    summary: '見積書や会計の明細のような、罫線のある表です。小計や合計の行を置けます。',
    controls: [select('variant', ['grid', 'ruled', 'striped'], 'grid', '罫線'), size, text('caption', '見積明細', '表の題名'), text('unit', '単位：円', '右上の注記'), bool('numbered', '行番号の列', true), num('minRows', 5, 0, 8, '足りない分を空の行で埋める')],
    props: [
      { name: 'columns', type: 'LedgerColumn<Row>[]', description: 'id / header / cell / align / width（必須）' },
      { name: 'rows / rowKey', type: 'Row[] / (row) => string', description: '行のデータと、行を見分けるキー（必須）' },
      { name: 'totals', type: '{ label, value, strong }[]', description: '小計・消費税・合計など' },
    ],
    render: (props, lib) => <div className="dx-wide"><lib.LedgerTable {...props} caption={props.caption} columns={lineColumns} rows={lines} rowKey={(row) => row.name} totals={lineTotals} /></div>,
    code: (changed, { caption, unit, numbered }) => `const columns: LedgerColumn<Line>[] = [
  { id: 'name', header: '品名', cell: (row) => row.name },
  { id: 'amount', header: '金額', align: 'number', cell: (row) => row.amount.toLocaleString() },
];

${jsx('LedgerTable', { caption, unit, numbered, columns: raw('columns'), rows: raw('lines'), rowKey: raw('(row) => row.name'), totals: raw("[{ label: '合計', value: '2,584,560', strong: true }]"), ...omit(changed, 'caption', 'unit', 'numbered') })}`,
    imports: ["import { LedgerTable, type LedgerColumn } from './trellislet/components/LedgerTable';"],
  },
  {
    id: 'approval-stamps', name: 'ApprovalStamps', jp: '押印欄', category: DOCUMENTS,
    summary: '稟議書などの承認欄です。実際の印影ではなく、承認の状態を示す飾りです。',
    controls: [select('variant', ['date', 'seal', 'text'], 'date', '日付印・認印・文字'), size, text('heading', '承認', '左端の縦書きの見出し')],
    props: [{ name: 'slots', type: 'ApprovalSlot[]', description: 'id / role / name / date / status（必須）' }],
    render: (props, lib) => <lib.ApprovalStamps {...props} slots={approvals} />,
    code: (changed, { heading }) => jsx('ApprovalStamps', { heading, slots: raw("[\n    { id: 'director', role: '部長' },\n    { id: 'staff', role: '担当', name: '佐藤', date: '26.4.1' },\n  ]"), ...omit(changed, 'heading') }),
  },
  {
    id: 'clause-list', name: 'ClauseList', jp: '条文', category: DOCUMENTS,
    summary: '規約や契約書の条文です。条・項・号の番号が自動で付きます。',
    controls: [select('numbering', ['article', 'decimal'], 'article', '番号の書き方'), size, num('start', 1, 1, 20, '最初の条の番号')],
    props: [{ name: 'clauses', type: 'Clause[]', description: 'id / title / body / paragraphs（必須）' }],
    render: (props, lib) => <div className="dx-wide"><lib.ClauseList {...props} clauses={clauses} /></div>,
    code: (changed) => jsx('ClauseList', { clauses: raw("[\n    {\n      id: 'account',\n      title: '利用登録',\n      paragraphs: [{ text: '登録を申請します。' }, { text: '次の場合は認めません。', items: ['誤りがある場合'] }],\n    },\n  ]"), ...changed }),
  },
  {
    id: 'document-sheet', name: 'DocumentSheet', jp: '書類の紙面', category: DOCUMENTS,
    summary: '見積書・申請書・通知文などの紙面です。印刷すると枠と影が消えます。',
    controls: [select('variant', ['letter', 'form', 'plain'], 'letter', '紙面の形'), size, text('title', '御見積書', '題名'), text('reference', '見積番号 Q-2026-018', '右上の番号や日付'), text('recipient', '株式会社みどり商事 御中', '宛先'), text('watermark', '', '薄く重ねる文字（「写し」など）')],
    props: [{ name: 'sender / aside / footer', type: 'ReactNode', description: '差出人、題名の右の押印欄、下端の注記' }],
    render: (props, lib) => (
      <div className="dx-wide">
        <lib.DocumentSheet {...props} title={props.title} headingLevel={3} sender={<>あおば電機株式会社<br />営業第一部</>} footer="有効期限：発行日から 30 日">
          <p className="dx-flush">下記のとおり、お見積もり申し上げます。</p>
        </lib.DocumentSheet>
      </div>
    ),
    code: (changed, { title, reference, recipient }) => jsx('DocumentSheet', { title, reference, recipient, footer: '有効期限：発行日から 30 日', ...omit(changed, 'title', 'reference', 'recipient') }, '<p>下記のとおり、お見積もり申し上げます。</p>'),
  },
];
