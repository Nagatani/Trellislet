/** コードを書く人と AI に渡す、守り方の指示書（Markdown）。 */
import { TEMPLATES } from '../templates/catalog.ts';
import { PATTERNS } from '../templates/patterns.ts';
import { PRINCIPLES, RULES } from './rules.ts';
import { MATURITY_LABELS, maturityOf } from './status.ts';
import { tagName, USAGE } from './usage.ts';
import { TERMS, WRITING, type TermList } from './writing.ts';

export interface GuideOptions {
  /** 導入済みの部品（React 版の名前）。 */
  installed: readonly string[];
  elements: boolean;
  /** 部品を読み込む場所。例: `src/letforge` */
  dir: string;
  theme: string;
  /** 検査するコマンド。 */
  checkCommand: string;
  /** 部品を足すコマンド。末尾に部品の名前を付ける。 */
  addCommand: string;
  /** 利用者が決めた言葉。 */
  terms?: TermList;
}

const TOKENS = [
  ['背景', '`--tl-bg`（ページ） `--tl-surface`（カードなど） `--tl-surface-raised`（浮く面） `--tl-surface-sunken`（くぼみ）'],
  ['文字', '`--tl-text` `--tl-text-muted`（補足）'],
  ['線', '`--tl-border`（飾りの区切り） `--tl-border-strong`（入力欄など、見えないと困る輪郭）'],
  ['意味のある色', '`accent` `success` `warning` `danger` `info` ごとに、塗り `--tl-accent`、塗りの上の文字 `--tl-on-accent`、薄い背景 `--tl-accent-soft`、背景の上の文字 `--tl-accent-text`'],
  ['グラフの色', '系列は `--tl-chart-1`〜`8` を番号の順に（9 つ目からは「その他」にまとめる）、量の段階は `--tl-chart-seq-1`〜`5`、正負は `--tl-chart-div-1`〜`5`（3 が中間）。良し悪しを表すときだけ、意味のある色を使う'],
  ['余白', '`--tl-space-1`〜`6`（4・8・12・16・24・32px）'],
  ['部品の高さ', '`--tl-control-sm` / `md` / `lg`（30・36・44px。タッチ向けでは 48px 以上）'],
  ['押せる範囲', '`--tl-target`（通常 24px、`data-density="touch"` で 48px）'],
  ['文字の大きさ', '`--tl-text-2xs`〜`--tl-text-4xl`、文章は `--tl-text-body`'],
  ['角丸と影', '`--tl-radius-sm` / `md` / `lg` / `full`、`--tl-shadow-sm` / `md` / `lg`'],
  ['フォーカス', '`outline: var(--tl-focus-width) solid var(--tl-focus)`'],
  ['動き', '`--tl-duration` `--tl-duration-fast` `--tl-ease`'],
];

export function renderGuide({ installed, elements, dir, theme, checkCommand, addCommand, terms = {} }: GuideOptions): string {
  const write = (name: string) => (elements ? `\`<${tagName(name)}${name === 'IconButton' ? ' icon-only' : ''}>\`` : `\`${name}\``);
  /** 安定していないものにだけ、印を付ける。 */
  const mark = (name: string) => {
    const maturity = maturityOf(name);
    return maturity === 'stable' ? '' : `（${MATURITY_LABELS[maturity]}）`;
  };
  const rules = Object.values(RULES);
  const list = (level: 'error' | 'warn') => rules.filter((rule) => rule.level === level).map(({ todo }) => `- ${todo}`);
  const names = Object.keys(USAGE);
  const others = names.filter((name) => !installed.includes(name) && maturityOf(name) !== 'deprecated');
  return [
    '## 画面を作るときの規則（Letforge / Trellislet）',
    '',
    `UI の部品は \`${dir}\` にある${elements ? ' Web Components（`tl-*`）' : '。そこから import する'}。最初のテーマは \`${theme}\`。`,
    '画面のコードを書いたり直したりしたら、終える前に次を実行し、「必須」の指摘をなくす。',
    '',
    '```sh',
    checkCommand,
    '```',
    '',
    '### 必ず守る',
    '',
    ...list('error'),
    '',
    '### できるだけ守る',
    '',
    ...list('warn'),
    '',
    '### 組み立て方',
    '',
    ...PRINCIPLES.map((text) => `- ${text}`),
    '',
    '### 画面の言葉',
    '',
    ...WRITING.map(({ title, rule, good, avoid }) => `- ${title}：${rule}例「${good}」。避ける例「${avoid}」`),
    `- 言葉の使い分け：${TERMS.map(({ use, when }) => `「${use}」は${when}`).join('。')}。`,
    ...Object.entries(terms).map(([use, avoid]) => `- 「${use}」を使う。${avoid.map((word) => `「${word}」`).join('')}とは書かない。`),
    '',
    // ひな形は React 版だけにある
    ...(elements
      ? []
      : [
          '### 画面のひな形',
          '',
          `新しい画面は、近いものから始める。\`${addCommand} --templates <名前>\` で置き、見本のデータと処理を置き換える。`,
          '',
          ...TEMPLATES.filter(({ kind }) => kind === 'screen').map(({ name, label, summary }) => `- \`${name}\`（${label}）：${summary}`),
          '',
        ]),
    '### 個人や法人の情報の尋ね方',
    '',
    '全角と半角、ハイフンや空白の違いを誤りにしない。受け取ってから直す。欄には、合った `autocomplete` を付ける。',
    ...(elements ? [] : [`次の型は \`${addCommand} --templates <名前>\` で置ける。`]),
    '',
    ...PATTERNS.map(({ name, avoid }) => {
      const { label, summary } = TEMPLATES.find((item) => item.name === name)!;
      return `- ${elements ? label : `\`${name}\`（${label}）`}：${summary}避ける例：${avoid.join('。')}。`;
    }),
    '',
    '### トークン',
    '',
    '| 用途 | 名前 |',
    '| --- | --- |',
    ...TOKENS.map(([use, tokens]) => `| ${use} | ${tokens} |`),
    '',
    '### 部品の選び方',
    '',
    ...(elements ? ['この文書の `Button` のような名前は、`<tl-button>` のような要素を指す。', ''] : []),
    ...(installed.length > 0
      ? [
          '| 部品 | 使う場面 | 使わない場面 → 代わり |',
          '| --- | --- | --- |',
          ...names.filter((name) => installed.includes(name)).map((name) => `| ${write(name)}${mark(name)} | ${USAGE[name]!.use} | ${USAGE[name]!.avoid ?? ''} |`),
        ]
      : ['まだ部品を入れていない。']),
    ...(others.length > 0
      ? [
          '',
          `次の部品はまだ入れていない。自作する前に \`${addCommand} <名前>\` で足す。`,
          '',
          ...others.map((name) => `- ${write(name)}${mark(name)}：${USAGE[name]!.use}`),
        ]
      : []),
    '',
  ].join('\n');
}
