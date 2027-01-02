# Trellislet

外部の UI ライブラリや CSS フレームワークに頼らない UI 部品集です。必要なファイルだけを自分のプロジェクトにコピーして使います。

- **73 種の部品**を、React（2 形式）と Web Components の **3 つの形式すべて**で使える。見積書や稟議書を組める帳票の部品も含む
- どの形式でも同じ見た目
- **8 テーマ × ライト / ダーク**を属性だけで切り替え
- 部品が使うアイコンを、**6 種のセット**からまとめて切り替え
- **文字の大きさを 4 段階**で切り替え。行間、字間、見出しの飾りもトークンで決まる
- ランタイム依存なし（React 版が必要とするのは React 19 だけ）

**ショーケース：https://nagatani.github.io/Trellislet/**

設計の考え方は [DESIGN.md](DESIGN.md) にあります。

## 手元でショーケースを開く

Node.js 24.15 以上が必要です。

```sh
npm install
npm run dev
```

各部品のページで props を変えながら見た目とコードを確認し、必要なファイルをコピーするか ZIP で書き出せます。

## 形式の選び方

| 形式 | 向いている場合 | 置き場所 |
| --- | --- | --- |
| **React + CSS Modules** | Vite などの React プロジェクト。迷ったらこれ | `src/components/` |
| **React + `@layer`** | 自分の CSS で頻繁に上書きしたい | `src/react-layer/` |
| **Web Components** | React 以外、または素の HTML | `src/web-components/` |

## 別プロジェクトへの導入

入れ方の選び方と、コマンドで入れるときの注意事項は [使い方](docs/usage.md) にまとめています。あとから更新するつもりなら、[Letforge の CLI](docs/usage.md#letforge-の-cli-で入れる) をお勧めします。

### 1. ファイルを書き出す

どの形式も、フォルダ構成を保ったまま `trellislet/` に置きます。方法は 2 つあります。

**ショーケースから**：部品のページで形式を選び、「ZIP で書き出す」を押して、展開した `trellislet/` を `src/` に置きます。

**コマンドから**：

```sh
# Button と Modal を CSS Modules 版で
npm run export -- button modal --format modules --out ../my-app/src/trellislet

# すべてを @layer 版で
npm run export -- --format layer --out ../my-app/src/trellislet

# Web Components 版（TypeScript のまま）
npm run export -- button modal --format elements --out ../my-app/src/trellislet
```

依存しているファイルも一緒に書き出されます。コピー先で編集したファイルは上書きしません（上書きするには `--force`）。

### 2-A. React + CSS Modules

```tsx
// main.tsx：トークンはアプリ全体で一度だけ読み込む
import './trellislet/theme/tokens.css';

// 使う場所
import { Button } from './trellislet/components/Button';

<Button variant="primary" onClick={save}>保存する</Button>
```

- Vite なら追加の設定は要りません。TypeScript では `vite/client` の型を有効にしてください（Vite のひな型では設定済み）。
- `tsconfig.json` の `lib` は `ES2022` 以上にします。

### 2-B. React + 素の CSS（`@layer`）

```tsx
import './trellislet/theme/tokens.css';
import { Button } from './trellislet/react-layer/Button';

<Button className="wide">保存する</Button>
```

クラス名は `tl-button`、`tl-button__icon` の形です。すべて `@layer trellislet` に入っているので、レイヤーの外に書いた CSS が詳細度に関係なく勝ちます。

```css
.wide { min-width: 12rem; }                       /* 個別に */
.tl-button { text-transform: uppercase; }         /* まとめて */
```

リセット CSS もレイヤーに入れてください。レイヤーの外にあると、部品のスタイルまで打ち消します。

```css
@layer reset, trellislet;   /* 後ろほど強い。CSS の先頭に書く */
@import './reset.css' layer(reset);
```

### 2-C. Web Components

読み込むと要素が登録されます。

```ts
import './trellislet/theme/tokens.css';
import './trellislet/web-components/tl-button';
import './trellislet/web-components/tl-switch';
```

```html
<tl-button variant="primary">保存する</tl-button>
<tl-switch name="notify" checked>通知を受け取る</tl-switch>
```

属性は kebab-case（`full-width`）、プロパティは camelCase（`fullWidth`）です。真偽値の属性は、付いていれば真になります。操作は `tl-change` などのイベントで届き、値は `event.detail` に入ります。入力系の要素は `<form>` と `FormData` にそのまま載ります。

一覧や表のデータは、属性に JSON で書くか、同じ名前のプロパティに配列を代入します。`tl-select`、`tl-combobox`、`tl-radio-group`、`tl-segmented-control` の選択肢は `<option>` でも書けます。

```html
<tl-select label="言語" name="lang">
  <option value="ja">日本語</option>
  <option value="en">English</option>
</tl-select>
<tl-timeline items='[{"time":"4 月 2 日","title":"部長が承認","tone":"success"}]'></tl-timeline>
<tl-data-table id="members" caption="メンバー"></tl-data-table>
```

```ts
// 件数の多いデータや、関数を含む列はプロパティで渡す。中身を書き換えたら代入し直す
Object.assign(document.querySelector('#members'), { columns, rows });
```

React 版で既定が `true` の props は、付けると止まる属性になります（`stepper={false}` → `no-stepper`）。見出しの `title` は `heading` です。属性・スロット・イベントは、各 `tl-*.ts` の冒頭にまとめています。

<details>
<summary><strong>素の HTML（ビルドなし）</strong></summary>

`--js` を付けると、ブラウザがそのまま読める JavaScript で書き出します。

```sh
npm run export -- --format elements --js --out ../my-site/trellislet
```

```html
<link rel="stylesheet" href="trellislet/theme/tokens.css">
<script type="module" src="trellislet/web-components/index.js"></script>

<tl-button onclick="document.querySelector('#confirm').show()">開く</tl-button>
<tl-modal id="confirm" heading="確認">
  続けますか？
  <tl-button slot="footer" data-tl-close>閉じる</tl-button>
</tl-modal>
```

ES モジュールなので、`file://` ではなく HTTP サーバー経由で開いてください。

</details>

<details>
<summary><strong>Vue</strong></summary>

```ts
// vite.config.ts
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('tl-') } } })
```

```vue
<tl-switch :checked="on" @tl-change="on = $event.detail.checked">通知</tl-switch>
```

</details>

<details>
<summary><strong>Svelte 5</strong></summary>

```svelte
<tl-switch checked={on} ontl-change={(event) => (on = event.detail.checked)}>通知</tl-switch>
```

</details>

<details>
<summary><strong>React 19</strong></summary>

```tsx
<tl-switch checked={on} ontl-change={(event) => setOn(event.detail.checked)}>通知</tl-switch>
```

TypeScript では、使う要素の型を一度宣言します。

```ts
// trellislet.d.ts
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { TlSwitch } from './trellislet/web-components/tl-switch';

type TlProps<T extends HTMLElement, Props extends keyof T> = DetailedHTMLProps<HTMLAttributes<T>, T> &
  Partial<Pick<T, Props>> & { 'ontl-change'?: (event: CustomEvent) => void };

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tl-switch': TlProps<TlSwitch, 'checked' | 'name' | 'size' | 'loading' | 'disabled'>;
    }
  }
}
```

</details>

### モノレポから参照する

npm / pnpm の workspaces や git submodule として置いた場合は、コピーせずにパッケージ名で読み込めます。TypeScript のまま公開しているので、Vite などのバンドラーが必要です。

```ts
import 'trellislet/tokens.css';
import { Button } from 'trellislet/react/Button'; // すべてなら 'trellislet/react'
import { Modal } from 'trellislet/react-layer/Modal';
import 'trellislet/web-components/tl-switch';
```

## テーマ

```html
<html data-theme="soft" data-mode="dark">
```

| 属性 | 値 |
| --- | --- |
| `data-theme` | `minimal`（既定）、`soft`、`brutal`、`formal`（紺と罫線。業務システム向け）、`classic`（明朝体と生成り。書類や規約向け）、`cyber`（直角とネオン）、`wa`（和紙と松葉色。和風の店や催し向け）、`showa`（丸ゴシックと太枠。昭和レトロ） |
| `data-mode` | `light`（既定）、`dark` |

`html` 以外の要素に付けると、その内側だけに適用されます。その場合は 2 つの属性を同じ要素に付けてください。

OS の設定に合わせるには、次のようにします。

```js
const dark = matchMedia('(prefers-color-scheme: dark)');
const apply = () => (document.documentElement.dataset.mode = dark.matches ? 'dark' : 'light');
dark.addEventListener('change', apply);
apply();
```

色や形はトークンで変えられます。詳細度を 0 にしてあるので、`:root` に書くだけで反映されます。

```css
:root {
  --tl-accent: #6d28d9;
  --tl-accent-hover: #5b21b6;
  --tl-on-accent: #ffffff;
  --tl-radius-md: 10px;
}
```

`:root` への指定は全テーマと両モードに効きます。片方だけ変えるときは `[data-mode='dark']` のように絞ってください。

### 動き

Modal・Drawer・ConfirmDialog・CommandPalette・Toast・Menu・Popover・Tooltip と、Select などの候補の一覧は、テーマに合った動きで出入りします。設定は要りません。

| テーマ | 出るとき | 消えるとき |
| --- | --- | --- |
| Minimal | 少しだけ持ち上がる | 少しだけ沈む |
| Soft | ふくらんで、行きすぎてから落ち着く | 一度ふくらんで縮む |
| Brutal | こま送りで置かれる | こま送りで落ちる |
| Formal | ほとんど動かず、静かに現れる | その場で薄くなる |
| Classic | 紙を置くように、手前から収まる | 手前へ離れる |
| Cyber | 光って横に伸びた像が結ばれる | 横に伸びて消える |
| Wa | 霞が晴れるように現れる | 霞んで消える |
| Showa | ブラウン管のように縦に開く | 横一線になって消える |

色や形と別の動きにするには `data-motion` を付けます。値は `data-theme` と同じ名前か、動きを止める `none` です。

```html
<html data-theme="formal" data-motion="soft">
```

細かく変えるときは、トークンを上書きします。登場は `--tl-enter-*` の状態から元の姿へ、退場は元の姿から `--tl-exit-*` の状態へ動きます。

```css
:root {
  --tl-enter-duration: 260ms; /* 長さ */
  --tl-enter-ease: cubic-bezier(0.34, 1.56, 0.64, 1); /* 緩急 */
  --tl-enter-distance: 20px; /* 動く距離 */
  --tl-enter-scale: 0.9; /* 大きさ */
  --tl-enter-filter: none; /* blur() など */
  --tl-slide-ease: ease-out; /* Drawer の緩急。行きすぎると端にすき間が見える */
}
```

長さを直接書いたときは、動きを減らす設定で止まらなくなります。`calc(var(--tl-duration) * 1.3)` のように書けば、その設定で 0 になります。

Web Components 版の Modal・Drawer・CommandPalette が消えるときの動きは、CSS の `overlay` に対応したブラウザ（Chrome や Edge など）だけで見られます。ほかのブラウザでは、すぐに閉じます。

## 寸法と状態

| トークン | 内容 |
| --- | --- |
| `--tl-space-1`〜`--tl-space-6` | 余白（4・8・12・16・24・32px） |
| `--tl-control-sm` / `md` / `lg` | 部品の高さ（30・36・44px） |
| `--tl-control-pad-sm` / `md` / `lg` | 入力欄の左右の余白（8・10・14px） |
| `--tl-disabled-opacity` | 使えない部品の濃さ（0.5） |
| `--tl-target` | 押せる範囲の最小（24px、タッチ向けは 48px） |

### タッチ向けの寸法

`data-density` で、部品の押せる範囲をまとめて広げられます。どの要素にも付けられます。

```html
<html data-density="auto">
```

| 値 | 内容 |
| --- | --- |
| `normal` | 既定。24px 以上（WCAG 2.2 AA） |
| `touch` | 48px 以上（Apple の 44pt と Google の 48dp を満たす） |
| `auto` | 指で操作する端末だけ `touch` にする |

`touch` では `sm`・`md`・`lg` の高さがほぼ同じになり、文字と余白の大きさだけが変わります。カレンダーは、置いた場所が狭いと、横に収まるように日付の幅だけが縮みます。文章の中のリンクは変わりません。

## 見やすさの設定

### 高コントラスト

`data-contrast` で、テーマの形と色味を保ったまま、文字と線を濃くできます。`data-theme` と同じ要素に付けます。

```html
<html data-theme="soft" data-contrast="auto">
```

| 値 | 内容 |
| --- | --- |
| `normal` | 既定。文字は 4.5:1、枠と塗りは 3:1 以上 |
| `more` | 文字は 7:1、枠と塗りは 4.5:1 以上 |
| `auto` | OS の「コントラストを上げる」が有効なときだけ `more` にする |

自分で上書きした色は、`more` でもそのままです。`:root[data-contrast='more']` で、濃い色も決めてください。

### 強制カラー

Windows の「コントラスト テーマ」では、背景の色が OS の色に置き換わります。選択中・オン・現在地・量は、OS の強調色と線で示します。

### 色の見え方の違い

成功・警告・危険・情報の色は、見え方によっては区別できない組があります（たとえば 2 型の色覚では、警告と危険が近い色になります）。そのため部品では、色のほかに必ず形か文字を添えています。自分で組む画面でも、色だけで意味を伝えないでください。

## グラフ

`Sparkline`・`BarChart`・`LineChart` は、外部のライブラリを使わずに描きます。拡大や複数の軸などが要る複雑なグラフは作りません。専用のライブラリに、次の色を渡してください。

| 見せたいもの | 使うもの |
| --- | --- |
| 1 つの値 | `Stat`。増減の形を添えるなら `Sparkline` |
| 項目どうしの量の差 | `BarChart`。名前が長いときは `direction="horizontal"` にし、大きい順に並べる |
| 合計と内訳 | `BarChart` の `stacked`。内訳は 4 つくらいまで |
| 時間に沿った変化 | `LineChart`。線は 4 本くらいまで。多いときはグラフを分ける |
| 正確な値 | `DataTable` |

```tsx
<LineChart caption="売上の推移" unit="万円" categoryLabel="月" categories={['4月', '5月', '6月']}
  series={[{ name: '店舗', values: [120, 98, 134] }, { name: '通販', values: [64, null, 70] }]}
  reference={{ label: '店舗の目標', value: 130 }} />
```

- 系列は、色のほかに線の種類・名前・「表で見る」の表でも分かります。棒グラフを白黒で印刷するときは `patterns` を付けます。強制カラーモードでは自動で付きます。
- 指すか、フォーカスして矢印キーを押すと、その位置の値が出ます。
- 絞り込みで系列の数が変わるときは、`series` の `color`（1〜8）を決めておきます。残った系列の色が変わると、別のものに見えるからです。
- 単位の違う 2 つの値は、1 つのグラフに重ねず、グラフを分けます。

| トークン | 内容 |
| --- | --- |
| `--tl-chart-1`〜`8` | 系列の色。番号の順に使う |
| `--tl-chart-seq-1`〜`5` | 量の段階。1 が少ない |
| `--tl-chart-div-1`〜`5` | 正負。1・2 が負、3 が中間、4・5 が正 |

どの色も、全テーマの明暗で背景と 3:1 以上の差があります。系列の色は、隣り合う番号と 1〜4 番どうしなら、赤・緑・青のどれかを感じにくい見え方でも区別できます。点の散らばる図のように、どの色も隣り合うグラフでは 4 番までにしてください。高コントラストの設定（`data-contrast`）では変わりません。

Chart.js などには、計算後の値を渡します。

```ts
const style = getComputedStyle(document.documentElement);
const colors = [1, 2, 3, 4].map((n) => style.getPropertyValue(`--tl-chart-${n}`).trim());
```

テーマや明暗を切り替えたときは、読み直して描き直してください。

## タイポグラフィ

```html
<html data-theme="soft" data-text-size="lg">
```

`data-text-size` は `sm`、`md`（既定）、`lg`、`xl` です。文字と一緒に、ボタンや入力欄の高さも変わります。`html` 以外の要素にも付けられます。単位は rem なので、ブラウザの文字サイズの設定にも従います。

素の HTML（`body`、`h1`〜`h6`、`code` など）にも既定の書体と大きさを付けるには、`base.css` を部品より先に読み込みます。任意です。いちばん弱いレイヤーにあるので、自分の CSS で上書きできます。

```ts
import './trellislet/theme/tokens.css';
import './trellislet/theme/base.css';
```

| トークン | 内容 |
| --- | --- |
| `--tl-text-scale` | 全体の倍率 |
| `--tl-text-2xs`〜`--tl-text-4xl` | 文字の大きさ。部品の中の文字は `md`（14px）が基準 |
| `--tl-text-body` | 本文の大きさ。既定は `lg`（16px） |
| `--tl-leading-none` / `tight` / `snug` / `normal` / `relaxed` / `loose` | 行間（1〜1.8） |
| `--tl-weight-regular` / `medium` / `bold` | 太さ |
| `--tl-font` / `--tl-font-heading` / `--tl-font-mono` | 書体 |
| `--tl-heading-tracking` | 見出しの字間 |
| `--tl-heading-bar` / `line` / `pad-start` / `pad-end` | 見出しの飾り `theme` の、左の線、下の線、それぞれの余白 |
| `--tl-marker` | マーカーの色 |

部品は 3 つあります。

```tsx
<Heading level={2} decoration="theme" eyebrow="お知らせ">夏季休業について</Heading>
<Text>締め切りは<Text as="span" decoration="marker">4 月 30 日</Text>です。</Text>
<Prose>{/* 記事や規約など、素の HTML をまとめて整える */}</Prose>
```

```html
<tl-heading level="2" decoration="theme" eyebrow="お知らせ">夏季休業について</tl-heading>
<tl-text>締め切りは<tl-text inline decoration="marker">4 月 30 日</tl-text>です。</tl-text>
<tl-prose><h2>見出し</h2><p>本文</p></tl-prose>
```

`Prose` の中身は要素名の強さで指定しているので、部品やクラスの指定が勝ちます。

### 和文の組み方

`Prose`・`Heading`・`Text`・`EmptyState`・`PageHeader` では、漢字・かなと英数字の間を少し空けます。見出しと空の状態の文は、文節で改行します。コード、入力欄、表、`tabular` の数値には空きを入れません。対応していないブラウザでは、どちらも効かず、これまでの表示になります。

止めるときは、トークンを上書きします。

```css
:root {
  --tl-autospace: no-autospace; /* 空きを入れない */
  --tl-phrase-break: normal; /* 文節で改行しない */
}
```

## アイコン

部品の中の ×、チェック、矢印、状態の印などは、まとめて差し替えられます。[Glyphlet](https://github.com/Nagatani/Glyphlet) の 6 セット（`modern`、`organic`、`retro`、`cyberpunk`、`wa`、`showa`）から、部品が使う分を同梱しています。

```tsx
import { IconSetProvider } from './trellislet/components/IconSetProvider';
import { retroIcons } from './trellislet/components/icon-sets/retro';

<IconSetProvider icons={retroIcons}>
  <App />
</IconSetProvider>
```

`icons` には、名前と SVG 部品の対応（`{ close: MyClose }`）も渡せます。省いた名前は標準のアイコンのままです。形式ごとに Provider が別なので、`@layer` 版では `react-layer/` から読み込みます。

Web Components では一度呼びます。表示中の要素も切り替わり、`setIcons({})` で元に戻ります。

```ts
import { setIcons } from './trellislet/web-components/tl-base';
import { retroIcons } from './trellislet/web-components/icon-sets/retro';

setIcons(retroIcons);
```

## 言葉と書式

部品の既定の言葉（「閉じる」「選択してください」など）と、日付・数の書式は日本語です。英語にも、まとめて切り替えられます。

```tsx
import { en, LocaleProvider } from './trellislet/components/LocaleProvider';

<LocaleProvider locale={en}>
  <App />
</LocaleProvider>
```

Web Components では一度呼びます。表示中の要素も切り替わり、`setLocale(ja)` で日本語に戻ります（`ja` は `lib/locale` にあります）。

```ts
import { en } from './trellislet/web-components/lib/en';
import { setLocale } from './trellislet/web-components/tl-base';

setLocale(en);
```

- ほかの言語は、`{ lang: 'de-DE', phrases: { 閉じる: 'Schließen' } }` のように渡します。`phrases` のキーは日本語の既定の言葉で、一覧は `lib/en.ts` にあります。訳のない言葉は日本語のまま出ます。
- `label` などの props で渡した文字は、そのまま使います。ただし、日本語の既定とまったく同じ文字を渡したときは、訳に置き換わります。
- 日付の欄に表示する `2026/04/01` の並びは、どの言語でも変わりません。読み取れる書き方も同じです。
- 画面のひな形と、ガイドラインの検査の文は日本語です。
- 右から左へ書く言語には、正式には対応していません。枠や位置の指定は論理プロパティにしてありますが、Switch や Tabs の動きは左から右のままです。

## ガイドラインの検査

`src/guidelines/` に、部品を使って画面を作るときの規則 22 種と、73 種の部品の使い分けをまとめています。`check()` は、利用側のコードが規則に沿っているかを調べます。部品を使うだけなら不要です。

```ts
import { check, renderGuide } from 'trellislet/guidelines';

const findings = check({
  files: [{ path: 'src/app.css', text: '.a { padding: 8px; }' }],
  tokens: { path: 'tokens.css', text: tokensCss },
});
// [{ rule: 'raw-space', level: 'warn', line: 1, column: 6, message: '…', hint: '同じ大きさは var(--tl-space-2) です。' }]
```

- **必須**（`error`）：ラベルのない入力欄、消されたフォーカスの枠、足りないコントラスト、存在しない `--tl-*` など。根拠は主に WCAG 2.2 です。
- **推奨**（`warn`）：色・余白・文字の大きさ・角丸・動きの長さの直書きや、`<button>` などの直接の使用、「OK」だけのボタン、「エラーが発生しました」だけの文。
- 例外は、直前の行に `letforge-ignore <規則>: <理由>` とコメントすると外せます。`letforge-ignore-file` はファイル全体に効きます。
- `renderGuide()` は、同じ規則と使い分けを、AI や人に渡す Markdown にします。

### 画面の言葉

`src/guidelines/writing.ts` に、ボタン・確認・エラー・空の状態・通知などの書き方（`WRITING`）と、「削除」「外す」「取り消す」のような似た言葉の使い分け（`TERMS`）があります。[使い分けガイド](https://nagatani.github.io/Trellislet/#/guide)と、`renderGuide()` の指示書に載ります。

検査するのは、確実に分かるものだけです。

- `button-text`：「はい」「OK」だけのボタン
- `error-text`：「不正な値です」「エラーが発生しました」だけの文
- `term`：「ログイン」と「サインイン」のような、同じ意味の言葉の混在。`check({ terms: { 会員: ['ユーザー'] } })` で、自分の言葉も足せます

### 画面の校正パネル

表示しないと分からないことは、開発中の画面に校正パネルを出して確かめます。

```ts
if (import.meta.env.DEV) {
  void import('trellislet/guidelines/inspector').then(({ startInspector }) => startInspector());
}
```

- 調べるもの：押せる範囲、文字と背景のコントラスト、部品の名前、見出しの階層、主なボタンの数、横へのはみ出し。Shadow DOM の中も見ます。
- 押せる範囲の基準は、WCAG（24px）・Apple（44pt）・Google（48dp）から選べます。WCAG に足りないものは「必須」、選んだ基準にだけ足りないものは「推奨」です。
- 結果を押すと、その場所を囲んで示します。画面が変わると自動で調べ直します。
- 例外は、要素かその外側に `data-letforge-ignore="<規則>: <理由>"` を付けます。
- テストで使うときは、`inspect({ guideline: 'google' })` が結果の配列を返します（配置を計算する実際のブラウザが必要です）。

このサイトでは、⌘K / Ctrl+K から「この画面を校正する」を選ぶと試せます。

コマンドで使うには [Letforge の CLI](https://github.com/Nagatani/Letforge/blob/main/packages/cli/README.md#デザインの規則を確かめる) を使います。

## 成熟度と廃止

部品には成熟度があり、試験中と廃止予定のものは、ショーケースと指示書に印が付きます（`src/guidelines/status.ts`）。

| 成熟度 | 意味 |
| --- | --- |
| 試験中 | 使えるが、props や見た目を予告なしに変えることがある |
| 安定 | 3 形式があり、操作のテストとアクセシビリティの自動検査を通っている。変えるときは先に予告する |
| 廃止予定 | 代わりがある。次のメジャー版でなくなる |

廃止予定の部品・props・トークンを使っていると、[ガイドラインの検査](#ガイドラインの検査)が代わりを示します。名前を替えるだけで済むものは、`letforge check --fix` で直せます。

## 部品の選び方と画面のひな形

[使い分けガイド](https://nagatani.github.io/Trellislet/#/guide)では、「1 つを選んでもらう」「結果を知らせる」のような、したいことから部品を選べます。実物を並べて見比べられます。

[画面のひな形](https://nagatani.github.io/Trellislet/#/templates/list)は、よくある 11 の画面を部品だけで組んだものです（React 版だけ）。

| 名前 | 画面 | 内容 |
| --- | --- | --- |
| `login` | ログイン | 入力の誤りと、ログインの失敗を分けて示す |
| `list` | 一覧 | 検索・絞り込み・並べ替え。外した行を元に戻せる |
| `detail` | 詳細 | 1 件の内容と経過。取り消せない削除は確かめる |
| `form` | 入力と確認 | 入力、確認、完了の順に進む |
| `settings` | 設定 | 保存で確定する項目と、すぐに反映される項目を分ける |
| `dashboard` | ダッシュボード | 数値、対応が要ること、推移、内訳の順に置く |
| `chat` | AI との対話 | 回答が少しずつ届く。途中で止める、失敗したら作り直す |
| `review` | 入力内容の確認 | まとまりごとに直せる。まだ終わっていないことを示す |
| `done` | 完了 | 受付番号、このあとの流れ、問い合わせ先を示す |
| `not-found` | 見つからない | 番号や専門の言葉を使わず、次に探す方法を示す |
| `paused` | 一時停止中 | いつ再開するかと、途中だった内容の扱いを示す |

どの画面も、読み込み中・空・失敗のうち起こりうる状態まで作ってあります。`src/templates/` のファイルをコピーするか、[Letforge の CLI](https://github.com/Nagatani/Letforge/blob/main/packages/cli/README.md#画面のひな形から始める) で置けます。見本のデータと処理は、props で差し替えられます。

### 入力欄の型

氏名や住所などの尋ね方は、入力欄の組にしてあります。それぞれのページに、理由・受け取る書き方・避ける例・参考にした資料があります。

| 名前 | 尋ねること | 特徴 |
| --- | --- | --- |
| `name-fields` | 氏名とふりがな | ひらがなでもカタカナでも受け取る |
| `address-fields` | 住所 | 郵便番号から探す処理を、関数で渡せる |
| `phone-field` | 電話番号 | 1 つの欄で、どの区切り方でも受け取る |
| `email-field` | メールアドレス | 全角の文字と前後の空白を直す |
| `birth-date-field` | 生年月日 | 西暦でも和暦でも受け取る |
| `company-fields` | 法人名と法人番号 | 番号の打ち間違いを見分ける |
| `bank-account-fields` | 振込先の口座 | 先頭の 0 を残し、名義のカナをそろえる |
| `consent-fields` | 同意 | 必要な同意と、断れるお知らせを分ける |

- 全角と半角、ハイフンや空白の違いは誤りにしません。読み取りは `src/templates/formats.ts` にまとめてあり、部品に依存しないので、Web Components 版やサーバーでも使えます。
- 欄の文字は、打っている間に書き換えません。送る前に `normalizeAddress` などでそろえます。
- 欄には、ブラウザの自動入力のための `autocomplete` を付けてあります。振込先とふりがなは `off` です。
- 住所などの内容を、外部へ送る処理は含みません。

## 収録部品

すべて 3 つの形式で使えます。Web Components の要素名は `tl-date-picker` のように kebab-case です。名前が違うものだけ、かっこ内に示します。

| 分類 | 部品 |
| --- | --- |
| 基本・アクション | Button、IconButton（`<tl-button icon-only>`）、Badge、Tag、Avatar、ButtonGroup、Menu、Link、Kbd、Divider、IconSetProvider（`setIcons()`）、LocaleProvider（`setLocale()`） |
| 並びと余白 | Stack（縦）、Inline（横）、Grid（格子）、Container（画面の外枠） |
| 文字 | Heading（見出し）、Text（本文・強調）、Prose（文章） |
| フォーム | TextInput（`<tl-input>`）、Textarea、Select、Checkbox、Switch、RadioGroup、Slider、NumberInput、Combobox、TagInput、Calendar、DatePicker、DateRangePicker、TimeInput、FileUpload、PinInput、SegmentedControl、FormSection、ErrorSummary |
| フィードバック | Modal、Drawer、Toast、Tooltip、Alert、Skeleton、ProgressBar（`<tl-progress>`）、Banner、ConfirmDialog、Popover、EmptyState、Spinner |
| ナビゲーション・データ | Tabs、Accordion、Card、DataTable、Pagination、CommandPalette、Breadcrumb、Stepper、Timeline、TreeView、SideNav、PageHeader、Stat |
| グラフ | Sparkline（軸のない小さな線）、BarChart（棒）、LineChart（折れ線） |
| 対話 | ChatLog（会話の枠）、ChatMessage（発言）、ChatComposer（送信欄）、AiLabel（AI が作った内容の印） |
| 帳票・書類 | DescriptionList、LedgerTable（明細表）、ApprovalStamps（押印欄）、ClauseList（条文）、DocumentSheet（紙面） |

対応ブラウザは、Popover API、`:has()`、`@layer` が使える現行の Chrome、Edge、Firefox、Safari です。

## 開発

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 生成してからショーケースを起動 |
| `npm run generate` | `src/components/` から残り 2 形式の CSS と TSX を作り直す |
| `npm test` | ユニットテスト（操作、変換、コントラスト比、依存の有無） |
| `npm run test:visual` | 部品の見た目を、`main` から分かれた所と実際の Chrome で描き比べる。`-- --only button,card` で絞れる |
| `npm run test:a11y` | 全部品を実際の Chrome で開き、axe でアクセシビリティを調べる（[確かめ方](docs/accessibility-check.md)） |
| `npm run typecheck` | 型検査 |
| `npm run build` | 生成物の鮮度確認、型検査、ビルド |

`icon-sets/` は `node scripts/import-icons.ts <Glyphlet の場所>` で取り込み直せます。

**編集するのは `src/components/` と、`src/web-components/` の生成区間の外だけです。** `src/react-layer/` と `src/web-components/lib/` の `date`・`position`・`values` は生成物なので直接編集しません。

部品を足す手順：

1. `src/components/` に `Name.tsx` と `Name.module.css` を作る。最上位のクラスは `.root`、状態は `data-*` 属性で表す
2. `src/components/index.ts` に加える
3. `src/docs/registry.tsx` か `src/docs/entries-more.tsx` にページの定義を加える
4. `src/web-components/tl-name.ts` に Web Components 版を書き、`index.ts` に加える。CSS は `// #region styles: Name` の区間に生成される
5. `src/docs/entries-elements.ts` か、ページの定義の `element` に例を加える
6. `npm run generate && npm test`（Web Components 版の書き忘れも検査する）

PR では、部品の見た目の変化も検査します。意図した変更なら、CI の「見た目の検査」に付く画像を確かめ、PR に「見た目の変更」ラベルを付けてください（[仕組み](DESIGN.md#見た目の検査)）。

`main` に入った変更は、テストとビルドを通ると GitHub Pages に自動で公開されます。

## ライセンス

[MIT](LICENSE)
