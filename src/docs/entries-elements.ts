import { omit, type Entry, type Values } from './lib/entry';
import { escapeHtml, html, json, type Attributes, raw } from './lib/markup';

/**
 * 配列のデータを持つ部品の、Web Components 版の例。
 * データは属性に JSON で書く。同じ名前のプロパティに配列を代入してもよい。
 */

const departments = [
  ['general', '総務部', 'そうむぶ'], ['accounting', '経理部', 'けいりぶ'], ['sales1', '営業第一部', 'えいぎょう'],
  ['sales2', '営業第二部', 'えいぎょう'], ['legal', '法務部', 'ほうむぶ'],
];
const tree = [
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
const members = [
  ['佐藤 花子', '管理者', 42, '2023-04-01'], ['鈴木 一郎', '編集者', 17, '2024-01-15'], ['Ada Lovelace', '編集者', 98, '2022-11-30'],
  ['高橋 健', '閲覧者', 3, '2025-06-10'], ['田中 美咲', '編集者', 56, '2023-09-22'], ['Alan Turing', '管理者', 71, '2022-08-08'],
  ['伊藤 翼', '閲覧者', 0, '2025-12-01'], ['渡辺 直美', '編集者', 28, '2024-07-19'],
].map(([name, role, tasks, joined], index) => ({ id: index + 1, name, role, tasks, joined }));

const svg = (slot: string, path: string) =>
  `<svg slot="${slot}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${path}" /></svg>`;
const NAV_ICONS = [
  svg('icon-home', 'M4 11 12 4l8 7v9H4zM10 20v-5h4v5'),
  svg('icon-inbox', 'M6.5 5h11L21 13v6H3v-6L6.5 5ZM3 13h5l1.5 2.5h5L16 13h5'),
  svg('icon-settings', 'M4 7h9M19 7h1M4 17h1M11 17h9M13.5 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M5.5 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0'),
].join('\n');

/** 既定が true の props は、Web Components では「付けると無効になる」属性になる。 */
const off = (changed: Attributes, names: Record<string, string>): Attributes => ({
  ...omit(changed, ...Object.keys(names)),
  ...Object.fromEntries(Object.entries(names).map(([prop, attribute]) => [attribute, changed[prop] === false])),
});
const heading = ({ title }: Values, changed: Attributes): Attributes => ({ heading: title, ...omit(changed, 'title') });
const scriptString = (text: string) => `'${text.replace(/[\\']/g, '\\$&')}'`;

export const ELEMENTS: Record<string, NonNullable<Entry['element']>> = {
  tag: {
    file: 'tl-tag',
    html: (changed, { removable }) => html('tl-tag', { ...omit(changed, 'removable'), removable }, 'デザイン'),
  },
  textarea: {
    file: 'tl-textarea',
    html: (changed, { label, maxLength }) =>
      html('tl-textarea', { label, name: 'bio', placeholder: '改行すると高さが伸びます', maxlength: maxLength, ...off(omit(changed, 'label', 'maxLength'), { autoResize: 'fixed' }) }),
  },
  select: {
    file: 'tl-select',
    html: (changed, { label }) =>
      html('tl-select', { label, name: 'language', ...omit(changed, 'label') }, `<option value="ja">日本語</option>
<option value="en">English</option>
<option value="fr">Français</option>
<option value="ko" disabled>한국어</option>`),
  },
  'radio-group': {
    file: 'tl-radio-group',
    html: (changed, { label }) =>
      html('tl-radio-group', { label, name: 'plan', value: 'team', ...omit(changed, 'label') }, `<option value="free" data-description="個人での試用">フリー</option>
<option value="team" data-description="10 人まで">チーム</option>
<option value="org" data-description="人数の上限なし">組織</option>`),
  },
  drawer: {
    file: 'tl-drawer',
    html: (changed, all) => `<tl-button variant="outline" onclick="document.querySelector('#filter').show()">
  ドロワーを開く
</tl-button>

${html('tl-drawer', { id: 'filter', ...heading(all, changed) }, `<tl-checkbox>完了したものを含める</tl-checkbox>
<tl-button slot="footer" data-tl-close>適用する</tl-button>`)}`,
  },
  toast: {
    file: 'tl-toast',
    html: ({ position, size }, { title, description, variant }) => `<tl-button variant="outline" onclick="document.querySelector('tl-toast').toast({
  title: ${escapeHtml(scriptString(title))},
  description: ${escapeHtml(scriptString(description))},
  variant: '${variant}',
  action: { label: '元に戻す' },
})">
  通知を出す
</tl-button>

${html('tl-toast', { position, size })}`,
  },
  'data-table': {
    file: 'tl-data-table',
    html: (changed, { searchable, pageSize, selection, columnVisibility }) =>
      html('tl-data-table', {
        caption: 'メンバー', searchable, pageSize, ...omit(changed, 'searchable', 'pageSize', 'selection', 'columnVisibility'),
        columnPicker: columnVisibility, selectable: selection, ...(selection && { selected: raw('[2, 3]') }),
        columns: json([
          { key: 'name', header: '名前', sortable: true },
          { key: 'role', header: '権限', sortable: true },
          { key: 'tasks', header: 'タスク', sortable: true, align: 'end' },
          { key: 'joined', header: '参加日', sortable: true, nowrap: true },
        ]),
        rows: json(members),
      }, selection ? '<tl-button slot="actions" size="sm" variant="outline">書き出す</tl-button>' : undefined),
  },
  pagination: {
    file: 'tl-pagination',
    html: (changed, { pageCount }) => html('tl-pagination', { page: 1, pageCount, ...omit(changed, 'pageCount') }),
  },
  'command-palette': {
    file: 'tl-command-palette',
    html: (changed) => `<tl-button variant="outline" onclick="document.querySelector('tl-command-palette').show()">
  コマンドを検索
</tl-button>

<!-- このサイトが ⌘K を使っているため、例では no-hotkey を付けている -->
${html('tl-command-palette', {
  noHotkey: true, ...changed,
  commands: json([
    { id: 'new', label: '新しいファイル', group: 'ファイル', hint: 'N', keywords: 'new' },
    { id: 'trash', label: 'ごみ箱を開く', group: 'ファイル', keywords: 'trash' },
    { id: 'settings', label: '設定を開く', group: '移動', hint: ',', keywords: 'settings' },
  ]),
})}`,
  },
  'button-group': {
    file: 'tl-button-group',
    html: (changed) =>
      html('tl-button-group', { label: '書類の操作', ...off(changed, { attached: 'spaced' }) }, `<tl-button variant="outline">編集</tl-button>
<tl-button variant="outline">複製</tl-button>
<tl-button variant="outline">印刷</tl-button>`),
  },
  menu: {
    file: 'tl-menu',
    html: (changed, { label }) =>
      html('tl-menu', {
        label, ...omit(changed, 'label'),
        items: json([
          { id: 'copy', label: '複製', hint: '⌘D' },
          { id: 'download', label: 'PDF で保存' },
          { id: 'share', label: '共有（権限がありません）', disabled: true },
          { id: 'delete', label: '削除', danger: true, separated: true },
        ]),
      }),
  },
  link: {
    file: 'tl-link',
    html: (changed, { children }) => html('tl-link', { href: '#/components/link', ...omit(changed, 'children') }, escapeHtml(children)),
  },
  'number-input': {
    file: 'tl-number-input',
    html: (changed, { label, unit, step }) =>
      html('tl-number-input', {
        label, name: 'amount', value: 148000, min: 0, step, unit,
        ...off(omit(changed, 'label', 'unit', 'step'), { stepper: 'noStepper', grouping: 'noGrouping' }),
      }),
  },
  combobox: {
    file: 'tl-combobox',
    html: (changed, { label, placeholder }) =>
      html(
        'tl-combobox',
        { label, name: 'department', placeholder, ...omit(changed, 'label', 'placeholder') },
        departments.map(([value, name, keywords]) => `<option value="${value}" data-keywords="${keywords}">${name}</option>`).join('\n'),
      ),
  },
  'tag-input': {
    file: 'tl-tag-input',
    html: (changed, { label, max }) =>
      html('tl-tag-input', { label, name: 'keyword', max, value: json(['契約', '更新']), ...omit(changed, 'label', 'max') }),
  },
  calendar: { file: 'tl-calendar', html: (changed) => html('tl-calendar', { value: '2026-04-15', ...changed }) },
  'date-picker': {
    file: 'tl-date-picker',
    html: (changed, { label, era }) =>
      html('tl-date-picker', { label, name: 'date', value: '2026-04-01', era, ...omit(changed, 'label', 'era') }),
  },
  stack: { file: 'tl-stack', html: (changed) => html('tl-stack', changed, '<tl-card size="sm">下書き</tl-card>\n<tl-card size="sm">確認中</tl-card>\n<tl-card size="sm">承認済み</tl-card>') },
  inline: {
    file: 'tl-inline',
    html: (changed) => html('tl-inline', changed, '<tl-button>申請する</tl-button>\n<tl-button variant="outline">入力に戻る</tl-button>\n<tl-text>提出の締め切りは 4 月 30 日です。</tl-text>'),
  },
  grid: {
    file: 'tl-grid',
    html: (changed) => html('tl-grid', { column: 'sm', ...changed }, '<tl-stat label="売上" value="1,284,000" unit="円"></tl-stat>\n<tl-stat label="注文" value="312" unit="件"></tl-stat>\n<tl-stat label="返品" value="4" unit="件"></tl-stat>'),
  },
  container: {
    file: 'tl-container',
    html: (changed) => html('tl-container', { size: 'sm', ...changed }, '<tl-page-header heading="設定" heading-level="2"></tl-page-header>\n<tl-card>通知の設定</tl-card>\n<tl-card>アカウント</tl-card>'),
  },
  'date-range-picker': {
    file: 'tl-date-range-picker',
    html: (changed, { label }) =>
      html('tl-date-range-picker', {
        label, start: '2026-04-06', end: '2026-04-17', startName: 'from', endName: 'to', presets: '["this-month", "last-month", "this-fiscal-year"]', ...omit(changed, 'label'),
      }),
  },
  'time-input': {
    file: 'tl-time-input',
    html: (changed, { label, step }) => html('tl-time-input', { label, name: 'start', value: '09:00', step, ...omit(changed, 'label', 'step') }),
  },
  'file-upload': {
    file: 'tl-file-upload',
    html: (changed, { label, description, accept, multiple }) =>
      html('tl-file-upload', {
        label, description, name: 'files', accept, multiple, maxSize: 5242880, ...omit(changed, 'label', 'description', 'accept', 'multiple'),
      }),
  },
  'pin-input': {
    file: 'tl-pin-input',
    html: (changed, { label }) => html('tl-pin-input', { label, name: 'code', ...omit(changed, 'label') }),
  },
  'segmented-control': {
    file: 'tl-segmented-control',
    html: (changed) =>
      html('tl-segmented-control', { label: '期間', value: 'month', ...changed }, `<option value="month">月次</option>
<option value="quarter">四半期</option>
<option value="year">年次</option>`),
  },
  'error-summary': {
    file: 'tl-error-summary',
    html: (changed) => `<div class="dx-wide dx-stack">
${html('tl-error-summary', { errors: raw('{"title":"件名を入力してください","kind":"種類を選んでください"}'), ...changed })}
<tl-input id="title" label="件名" error="件名を入力してください"></tl-input>
<tl-radio-group id="kind" label="種類" orientation="horizontal" error="種類を選んでください">
  <option value="備品">備品</option>
  <option value="交通費">交通費</option>
</tl-radio-group>
<div><tl-button>送信する</tl-button></div>
</div>`,
  },
  'form-section': {
    file: 'tl-form-section',
    html: (changed, all) =>
      html('tl-form-section', {
        ...heading(all, changed), number: all.number, description: all.description, requirement: all.requirement,
      }, `<tl-input label="氏名" name="name" value="佐藤 花子"></tl-input>
<tl-input label="社員番号" name="code" placeholder="A-00000"></tl-input>`),
  },
  'confirm-dialog': {
    file: 'tl-confirm-dialog',
    html: (changed, all) => `<tl-button variant="${all.variant === 'danger' ? 'danger' : 'primary'}" onclick="document.querySelector('#withdraw').show()">
  ${escapeHtml(all.confirmLabel)}
</tl-button>

${html('tl-confirm-dialog', {
  id: 'withdraw', ...heading(all, changed), variant: all.variant, description: all.description, confirmLabel: all.confirmLabel,
})}`,
  },
  popover: {
    file: 'tl-popover',
    html: (changed, all) =>
      html('tl-popover', { label: all.label, ...heading(all, omit(changed, 'label')) }, `<div style="display: grid; gap: var(--tl-space-3)">
  <tl-checkbox checked>承認待ち</tl-checkbox>
  <tl-checkbox>差戻し</tl-checkbox>
  <tl-button size="sm" data-tl-close>適用</tl-button>
</div>`),
  },
  breadcrumb: {
    file: 'tl-breadcrumb',
    html: (changed, { maxItems }) =>
      html('tl-breadcrumb', {
        maxItems, ...omit(changed, 'maxItems'),
        items: json(['ホーム', '文書管理', '社内規程', '総務', '旅費規程'].map((label) => ({ label, href: '#/components/breadcrumb' }))),
      }),
  },
  timeline: {
    file: 'tl-timeline',
    html: (changed) =>
      html('tl-timeline', {
        ...changed,
        items: json([
          { time: '4 月 3 日 14:20', title: '経理部が差し戻し', description: '見積書の添付が不足しています。', tone: 'danger' },
          { time: '4 月 2 日 10:05', title: '営業部長が承認', tone: 'success' },
          { time: '4 月 1 日 9:30', title: '佐藤 花子が起案', description: '業務用パソコンの更新について', tone: 'accent' },
        ]),
      }),
  },
  'tree-view': {
    file: 'tl-tree-view',
    html: (changed) =>
      html('tl-tree-view', {
        label: '文書', value: 'expense', ...off(changed, { icons: 'noIcons', guides: 'noGuides' }), expanded: json(['rules', 'forms']), nodes: json(tree),
      }),
  },
  'side-nav': {
    file: 'tl-side-nav',
    html: (changed, { variant }) =>
      html('tl-side-nav', {
        variant, value: 'inbox', ...omit(changed, 'variant'),
        groups: json([
          { items: [{ id: 'home', label: 'ホーム' }, { id: 'inbox', label: '承認待ち', badge: 5 }] },
          { title: '管理', items: [{ id: 'settings', label: '設定' }] },
        ]),
      }, `<span slot="header">文書管理システム</span>\n${NAV_ICONS}\n<span slot="footer">総務部 佐藤 花子</span>`),
  },
  'page-header': {
    file: 'tl-page-header',
    html: (changed, all) =>
      html('tl-page-header', {
        ...heading(all, changed), variant: all.variant, eyebrow: all.eyebrow, description: all.description, headingLevel: 3,
        meta: json([{ label: '申請番号', value: 'GA-2026-0412' }, { label: '起案日', value: '2026/04/01' }]),
      }, `<tl-badge slot="status" variant="warning">審査中</tl-badge>
<tl-button slot="actions" size="sm">申請する</tl-button>`),
  },
  'description-list': {
    file: 'tl-description-list',
    html: (changed, { twoColumns }) =>
      html('tl-description-list', {
        columns: twoColumns ? 2 : undefined, ...omit(changed, 'twoColumns'),
        items: json([
          { term: '申請番号', description: 'GA-2026-0412' },
          { term: '起案日', description: '令和 8 年 4 月 1 日' },
          { term: '所属', description: '営業第一部' },
          { term: '起案者', description: '佐藤 花子' },
          { term: '件名', description: '業務用パソコンの更新について', wide: true },
        ]),
      }),
  },
  'ledger-table': {
    file: 'tl-ledger-table',
    html: (changed, { caption, unit, numbered, minRows }) =>
      html('tl-ledger-table', {
        caption, unit, numbered, minRows, ...omit(changed, 'caption', 'unit', 'numbered', 'minRows'),
        columns: json([
          { id: 'name', header: '品名', width: '13em' },
          { id: 'quantity', header: '数量', align: 'number' },
          { id: 'price', header: '単価', align: 'number' },
          { id: 'amount', header: '金額', align: 'number' },
        ]),
        rows: json([
          { name: 'ノートパソコン 14 型', quantity: 12, price: 148000, amount: 1776000 },
          { name: '外付けディスプレイ', quantity: 12, price: 32800, amount: 393600 },
          { name: '初期設定作業', quantity: 1, price: 180000, amount: 180000 },
        ]),
        totals: json([
          { label: '小計', value: 2349600 },
          { label: '消費税（10%）', value: 234960 },
          { label: '合計', value: 2584560, strong: true },
        ]),
      }),
  },
  'approval-stamps': {
    file: 'tl-approval-stamps',
    html: (changed, { heading: title }) =>
      html('tl-approval-stamps', {
        heading: title, ...omit(changed, 'heading'),
        slots: json([
          { role: '社長' },
          { role: '部長', name: '高橋', date: '26.4.2' },
          { role: '課長', name: '鈴木', date: '26.4.1' },
          { role: '担当', name: '佐藤', date: '26.4.1' },
        ]),
      }),
  },
  'clause-list': {
    file: 'tl-clause-list',
    html: (changed) =>
      html('tl-clause-list', {
        ...changed,
        clauses: json([
          { title: '目的', body: 'この規約は、本サービスの利用条件を定めるものです。' },
          {
            title: '利用登録', paragraphs: [
              { text: '利用を希望する者は、当社の定める方法で登録を申請します。' },
              { text: '当社は、次のいずれかに当たる場合、登録を認めないことがあります。', items: ['申請の内容に誤りがある場合', '過去に規約へ違反したことがある場合'] },
            ],
          },
        ]),
      }),
  },
  'document-sheet': {
    file: 'tl-document-sheet',
    html: (changed, all) =>
      html('tl-document-sheet', { ...heading(all, changed), reference: all.reference, recipient: all.recipient, headingLevel: 3 }, `<span slot="sender">あおば電機株式会社<br />営業第一部</span>
<p style="margin: 0">下記のとおり、お見積もり申し上げます。</p>
<span slot="footer">有効期限：発行日から 30 日</span>`),
  },
};
