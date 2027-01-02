import { CRITERIA, criterionUrl } from './criteria.ts';

/**
 * 画面を作る人に守ってほしい規則。`check.ts` の検査と、`guide.ts` の指示書の両方の元になる。
 *
 * - error（必須）：読めない・操作できない人が出る、または指定が効かない。
 * - warn（推奨）：動くが、テーマの切り替えやほかの画面とのそろいが崩れる。
 */
export interface Rule {
  level: 'error' | 'warn';
  title: string;
  why: string;
  /** 指示書に載せる、守り方。 */
  todo: string;
  ref: { label: string; url: string; criterion?: string };
  /** `ref` のほかに関わる、WCAG の達成基準。 */
  also?: readonly string[];
}

export const wcag = (id: string) => {
  const criterion = CRITERIA.find((item) => item.id === id);
  if (!criterion) throw new Error(`達成基準がありません: ${id}`);
  return { label: `WCAG 2.2 ${id} ${criterion.title}`, url: criterionUrl(criterion), criterion: id };
};
const trellislet = (section: string) => ({
  label: `Trellislet「${section}」`,
  url: `https://github.com/Nagatani/Trellislet#${section}`,
});

export const RULES = {
  'icon-button-label': {
    level: 'error',
    title: 'アイコンだけのボタンに名前がない',
    why: '画面を見ない人には、何のボタンか伝わりません。',
    todo: 'アイコンだけのボタンには、`label`（Web Components では `aria-label`）で「削除」のような操作の名前を付ける。',
    ref: wcag('4.1.2'),
  },
  'field-label': {
    level: 'error',
    title: '入力欄にラベルがない',
    why: '入力例（placeholder）は打ち始めると消えるため、何の欄か分からなくなります。',
    todo: '入力欄には必ず `label` を付ける。`placeholder` をラベルの代わりにしない。',
    ref: wcag('3.3.2'),
    also: ['1.3.1', '4.1.2'],
  },
  'img-alt': {
    level: 'error',
    title: '画像に alt がない',
    why: '画像の内容が、画面を見ない人に伝わりません。',
    todo: '`<img>` には `alt` を付ける。飾りの画像は `alt=""` にする。',
    ref: wcag('1.1.1'),
  },
  'click-target': {
    level: 'error',
    title: '押せる要素がボタンやリンクではない',
    why: 'キーボードで操作できず、押せることも伝わりません。',
    todo: '`div` や `span` に押したときの処理を付けない。操作には Button、移動には Link を使う。',
    ref: wcag('2.1.1'),
    also: ['4.1.2'],
  },
  'focus-removed': {
    level: 'error',
    title: 'フォーカスの枠を消している',
    why: 'キーボードで操作する人が、今どこにいるか分からなくなります。',
    todo: '`outline: none` で枠を消さない。見た目を変えるなら `:focus-visible` で `--tl-focus-width` と `--tl-focus` の枠を付ける。',
    ref: wcag('2.4.7'),
  },
  'tab-order': {
    level: 'error',
    title: 'tabindex に 1 以上を指定している',
    why: 'Tab キーで移る順番が、見た目の順番とずれます。',
    todo: '`tabindex` は `0` か `-1` だけを使い、順番は要素の並びで決める。',
    ref: wcag('2.4.3'),
  },
  'token-contrast': {
    level: 'error',
    title: '上書きした色のコントラストが足りない',
    why: '視力の弱い人や、明るい場所で見る人が読めなくなります。',
    todo: '色のトークンを上書きするときは、明るい表示と暗い表示の両方で、文字は 4.5:1、枠や塗りは 3:1 以上にする。',
    ref: wcag('1.4.3'),
    also: ['1.4.11'],
  },
  'token-unknown': {
    level: 'error',
    title: '存在しないトークンを使っている',
    why: '指定が効かず、色や余白が抜け落ちます。',
    todo: '`--tl-*` は `theme/tokens.css` にあるものだけを使う。名前を推測で書かない。',
    ref: trellislet('テーマ'),
  },
  'page-lang': {
    level: 'error',
    title: 'ページの言語が指定されていない',
    why: '読み上げの発音や、漢字の字形が正しく選ばれません。',
    todo: '`<html lang="ja">` のように、ページの言語を書く。',
    ref: wcag('3.1.1'),
  },
  'page-zoom': {
    level: 'error',
    title: '画面の拡大を禁止している',
    why: '文字を大きくして読みたい人が、拡大できません。',
    todo: 'viewport に `user-scalable=no` や小さい `maximum-scale` を書かない。',
    ref: wcag('1.4.4'),
  },
  'link-text': {
    level: 'warn',
    title: 'リンクの文字から行き先が分からない',
    why: 'リンクだけを拾い読みしたとき、「こちら」が並んで区別できません。',
    todo: 'リンクの文字は「料金表を見る」のように、行き先が分かる言葉にする。「こちら」だけにしない。',
    ref: wcag('2.4.4'),
  },
  'button-text': {
    level: 'warn',
    title: 'ボタンの文字から、何が起きるか分からない',
    why: '文章を読まずに押す人が、結果を取り違えます。「はい」が何への返事か、ボタンだけでは分かりません。',
    todo: 'ボタンの文字は「はい」「OK」ではなく、「削除する」「変更を保存」のように、結果が分かる動詞にする。',
    ref: trellislet('画面の言葉'),
  },
  'error-text': {
    level: 'warn',
    title: 'エラーの文から、直し方が分からない',
    why: '「エラーが発生しました」だけでは、入力を直すのか、待てばよいのかが分かりません。',
    todo: 'エラーの文には、何が悪いかと、どう直すかを書く。「不正な値です」「エラーが発生しました」だけにしない。',
    ref: wcag('3.3.3'),
    also: ['3.3.1'],
  },
  term: {
    level: 'warn',
    title: '同じものを、違う言葉で呼んでいる',
    why: '言葉が違うと、別のものや別の操作だと受け取られます。',
    todo: '同じ操作や物は、どの画面でも同じ言葉で呼ぶ。「ログイン」と「サインイン」のような言い換えを混ぜない。',
    ref: trellislet('画面の言葉'),
  },
  'native-control': {
    level: 'warn',
    title: '用意された部品を使っていない',
    why: '高さ・余白・フォーカスの枠がほかの部品とそろわず、テーマを変えても見た目が変わりません。',
    todo: '`<button>` や `<input>` を直接書かず、下の表の部品を使う。',
    ref: trellislet('収録部品'),
  },
  'raw-color': {
    level: 'warn',
    title: '色を直接書いている',
    why: 'テーマや明暗を切り替えても変わらず、読めなくなることがあります。',
    todo: '色は役割の名前が付いたトークンで書く。`#fff` や `rgb()` を直接書かない。',
    ref: trellislet('テーマ'),
  },
  'raw-space': {
    level: 'warn',
    title: '余白の大きさを直接書いている',
    why: '画面ごとに間隔がばらつき、まとまりが読み取りにくくなります。',
    todo: '32px までの余白とすき間は `--tl-space-1`〜`--tl-space-6` から選ぶ。',
    ref: trellislet('寸法と状態'),
  },
  'raw-font-size': {
    level: 'warn',
    title: '文字の大きさを直接書いている',
    why: '文字の大きさの設定（data-text-size）を変えても、そこだけ大きくなりません。',
    todo: '文字の大きさは `--tl-text-*` から選ぶか、Heading と Text を使う。',
    ref: trellislet('タイポグラフィ'),
  },
  'raw-radius': {
    level: 'warn',
    title: '角丸を直接書いている',
    why: '角の形はテーマの性格なので、テーマを変えたときにそこだけ浮きます。',
    todo: '角丸は `--tl-radius-sm` / `md` / `lg` / `full` から選ぶ。',
    ref: trellislet('テーマ'),
  },
  'raw-duration': {
    level: 'warn',
    title: '動きの長さを直接書いている',
    why: 'OS の「視差効果を減らす」設定でも動き続け、酔いやすい人の負担になります。',
    todo: '動きの長さは `--tl-duration` か `--tl-duration-fast`（への倍率）で書く。動きを減らす設定で 0 になる。',
    ref: wcag('2.3.3'),
  },
  deprecated: {
    level: 'warn',
    title: '廃止予定の書き方を使っている',
    why: '次のメジャー版でなくなり、動かなくなります。',
    todo: '廃止予定の部品・props・トークンを使わない。`letforge check` が代わりを示す。',
    ref: trellislet('成熟度と廃止'),
  },
  'ignore-reason': {
    level: 'warn',
    title: '除外の書き方が正しくない',
    why: '理由がないと、あとから見た人が直してよいか判断できません。',
    todo: '規則を外すときは、直前の行に `letforge-ignore <規則>: <理由>` とコメントする。理由のない除外は効かない。',
    ref: trellislet('ガイドラインの検査'),
  },
} as const satisfies Record<string, Rule>;

export type RuleId = keyof typeof RULES;
export const RULE_IDS = Object.keys(RULES) as RuleId[];
export const isRuleId = (id: string): id is RuleId => Object.hasOwn(RULES, id);

/** 機械では判定できないので、指示書にだけ載せる考え方。 */
export const PRINCIPLES = [
  '1 つの画面やダイアログで、`primary` のボタンは 1 つにする。ほかは `secondary`、`outline`、`ghost` にする。',
  '取り消せない操作は `danger` のボタンにし、ConfirmDialog で確かめる。取り消せる操作では確認を挟まず、Toast で結果を知らせる。',
  '状態を色だけで伝えない。文字かアイコンを添える。',
  'エラーは、その欄の `error` に「何が悪いか」と「どう直すか」を書く。Toast だけで知らせない。',
  '送信したときに誤りが 1 か所なら、その欄へフォーカスを移す。2 か所以上なら ErrorSummary で上部にまとめ、そこへ移す。まとめと欄の文は、同じデータから出す。',
  '時間のかかる操作は `loading` を付ける。ボタンを消したり、黙って待たせたりしない。',
  '一覧が空のときは EmptyState で、理由と次にすることを示す。',
  '並びと間隔は、CSS を書く前に Stack・Inline・Grid・Container で決める。`gap` は、見出しと補足のような組に 1〜2、同じまとまりの項目に 3〜4、まとまりの間に 5〜6 を使う。',
  '見出しは階層の順に使う。大きさを変えたいだけなら、Heading の `level` は変えずに `size` を変える。',
  '同じ役割のものは、どの画面でも同じ部品・同じ言葉・同じ位置にする。',
  '押せる範囲は 24px 四方以上にする。スマートフォンでも使う画面は、`<html data-density="auto">` で、指で操作する端末だけ 48px 以上に広げる。',
  'はっきりした表示を求める人のために、`<html data-contrast="auto">` を付ける。OS の設定に合わせて、文字と線が濃くなる。',
];
