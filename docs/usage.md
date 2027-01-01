# Trellislet の使い方

自分のプロジェクトに入れるときの選び方と、注意事項です。テーマやトークンの一覧は [README](../README.md) に、部品の選び方は[使い分けガイド](https://nagatani.github.io/Trellislet/#/guide)にあります。

## 入れ方を選ぶ

| 入れ方 | 向いている場合 | 更新 |
| --- | --- | --- |
| [Letforge の CLI](#letforge-の-cli-で入れる) | **迷ったらこれ。** あとから部品を足す、更新する、音やアイコンも使う | 編集したファイルだけを残して更新できる |
| [ショーケースの ZIP](https://nagatani.github.io/Trellislet/) | 部品を 1〜2 個だけ試す | 手で置き換える |
| [`npm run export`](#npm-run-export-で書き出す) | リポジトリが手元にある。ビルドなしの JavaScript が欲しい | 手で置き換える |

npm には公開していません。`npm install trellislet` は使わないでください。

形式の違いは、次で選びます。混ぜて使うと、同じ部品が 2 つ入り、アイコンの差し替えも別々になります。

| 形式 | 必要なもの | 自分の CSS での上書き |
| --- | --- | --- |
| React + CSS Modules | React 19、CSS Modules を扱えるビルド | トークンと `className`。Tailwind CSS v4 のクラスは負ける |
| React + `@layer` | React 19 | レイヤーの外の CSS が必ず勝つ |
| Web Components | ビルド。`--js` なら不要 | トークンだけ。中の要素には外の CSS が届かない |

## Letforge の CLI で入れる

以下の `letforge` は `npx <CLI の URL>` のことです。URL は [CLI の説明](https://github.com/Nagatani/Letforge/blob/main/packages/cli/README.md) にあります。

```sh
letforge add button modal text-input
letforge add button modal --format react-layer
letforge add button modal --format wc
```

このリポジトリからコピーした場合とは、次の点が違います。README の例を読むときは置き換えてください。

| | このリポジトリから | CLI |
| --- | --- | --- |
| 置き場所 | `src/trellislet/` | `src/letforge/` |
| 読み込み | `./trellislet/components/Button` | `./letforge`（Web Components は 1 回読み込めば、入れた要素がすべて登録される） |
| テーマの切り替え | `data-theme` などを自分で書く | `LetforgeProvider` と `useLetforge()`、Web Components は `letforge.setPreset()` |
| 部品の中のアイコン | `IconSetProvider`、`setIcons()` | `--with-icons` を付けると、テーマに合わせて切り替わる |

- **`<html>` の `data-theme`・`data-mode`・`data-text-size`・`data-motion` は、Letforge が書き換えます。** 自分で書いた値は、動き始めた時点で上書きされます。変えるときは `useLetforge()` の `setPreset()` と `update()` を使ってください。
- 書き出し先のファイルは、整形ツールの対象から外してください。整形すると「編集済み」とみなされ、更新されなくなります。
- `index.ts` は編集しないでください。あとから足した部品が読み込めなくなります。
- 更新は `letforge update`、取り外しは `letforge remove card` です。ファイルを直接消すと、次の `add` で元に戻ります。

`npx` のキャッシュ、更新の手順、Next.js や Tailwind CSS での設定は [CLI の注意事項](https://github.com/Nagatani/Letforge/blob/main/docs/cli.md) にまとめています。

## npm run export で書き出す

**このリポジトリの中で**実行します。Node.js 24.15 以上が必要です。

```sh
npm install
npm run export -- button modal --format modules --out ../my-app/src/trellislet
```

| 指定 | 内容 |
| --- | --- |
| 部品名 | `button` `TextInput` `tl-input` など。省くと全部品 |
| `--format` | `modules`（既定）、`layer`、`elements` |
| `--out` | 書き出し先。**Trellislet のフォルダからの相対パス** |
| `--js` | `elements` を、ビルドなしで読める JavaScript にする |
| `--force` | 既存のファイルを上書きする |

Letforge の CLI と名前が似ていますが、別のコマンドです。次の点に気を付けてください。

- **`--` を忘れない。** `npm run export button --out …` と書くと、指定の名前が npm に取られ、値だけが部品名とみなされてエラーになります。
- **`--out` を忘れると**、このリポジトリの `exports/<形式>` に書き出します。
- **形式の名前が違う。** CLI の `react-modules`・`react-layer`・`wc` は、こちらでは `modules`・`layer`・`elements` です。
- **`index.ts` は、全部品を書き出したときだけ入る。** 部品を選んだときは `./trellislet/components/Button` のように、1 つずつ読み込みます。
- **自分で編集したかどうかは見分けない。** 今の原本と少しでも違うファイルは「変更済み」として残し、終了コードが 1 になります。Trellislet を新しくすると、触っていないファイルも残るので、更新には `--force` が必要です。先にコミットし、`git diff` で自分の変更を書き戻してください。
- 試し書き（`--dry-run`）はありません。
- Web Components では名前が変わる部品があります。`text-input` は `input`、`progress-bar` は `progress`、`icon-button` は `button` です。

### ビルドなしで使う

```sh
npm run export -- button modal --format elements --js --out ../my-site/trellislet
```

- `<script type="module">` で読み込みます。`file://` では動かないので、HTTP サーバーを通して開いてください。
- 部品を選んだときは `index.js` がありません。使う要素のファイルを 1 つずつ読み込みます。

  ```html
  <link rel="stylesheet" href="trellislet/theme/tokens.css">
  <script type="module" src="trellislet/web-components/tl-button.js"></script>
  ```

- 書き出した `.js` は直接編集せず、元を直して書き出し直してください。

## 使うときの注意

### すべての形式

- **`theme/tokens.css` を、アプリで一度だけ読み込む。** 忘れると、色も余白も付きません。
- `data-theme` と `data-mode` を `html` 以外に付けるときは、2 つを同じ要素に付けます。
- 色を上書きするときは、明るい表示と暗い表示の両方で、文字が読めるか確かめます。`--tl-accent` を変えたら、上に載る `--tl-on-accent` も見直してください。
- 部品のファイルを編集する前に、props とトークンで足りないか確かめます。編集すると、更新のたびに書き戻すことになります。
- コピーした部品は、Prettier や ESLint の自動修正の対象から外します。

### React

- `tsconfig.json` の `lib` は `ES2022` 以上にします。`noPropertyAccessFromIndexSignature` を有効にしていると、部品のファイルで誤りになります。
- 太字やミュートのように、押すたびにオンとオフが切り替わるボタンは、`<IconButton pressed={muted} label="ミュート" … />` のように `pressed` で書きます。`primary` と `danger` には、オンの見た目が付きません。ラベルは、オンとオフで変えないでください。
- `Toast` は、`ToastProvider` の中で `useToast()` を使って出します。
- このリポジトリのファイルに `'use client'` は付いていません（Letforge の CLI は、Next.js などを見つけると付けます）。Next.js のサーバーコンポーネントでは、`'use client'` を書いた自分のファイルから名前を挙げて読み込み直します。

  ```tsx
  'use client';
  export { Button } from './trellislet/components/Button';
  export { Modal } from './trellislet/components/Modal';
  ```

- Tailwind CSS v4 のクラスで上書きするなら、`@layer` 版を使い、最初に読み込む CSS に順番を書きます。

  ```css
  @layer theme, base, trellislet, components, utilities;
  @import "tailwindcss";
  ```

### Web Components

- **真偽値の属性は、`disabled="false"` と書いても有効になります。** 無効にするには、属性ごと消します。
- `tl-button` の `pressed` だけは例外で、`pressed="true"` と `pressed="false"` を書き分けます。付けたボタンは自分で切り替わり、`tl-change` が起きます。属性ごと消すと、ふつうのボタンに戻ります。
- 配列や関数はプロパティで渡します。`array.push()` のように中身だけを変えても描き直しません。代入し直してください。
- 属性の JSON が壊れていると、既定値で表示し、コンソールに誤りを出します。
- イベントの値は `event.detail` に入ります。名前は `tl-change` のように `tl-` で始まります。
- 同じ名前の要素は、先に登録されたほうだけが使われます。1 ページに 2 つの版を読み込まないでください。
- サーバー側で読み込んでも誤りになりませんが、中身が描かれるのはブラウザで動き始めてからです。

## 困ったとき

| 症状 | 確かめること |
| --- | --- |
| 色や余白が付かない | `tokens.css` を読み込んだか |
| `.module.css` の型の誤り | `vite/client` などの型があるか |
| `@layer` 版の余白が消える | リセット CSS がレイヤーの外にないか（[README](../README.md#2-b-react--素の-csslayer)） |
| `className` が効かない | CSS Modules 版で、Tailwind などレイヤーの中のクラスを使っていないか |
| `<tl-button>` がただの文字になる | 要素のファイルを読み込んだか。Vue なら `isCustomElement` の設定 |
| Web Components の中の見た目が変わらない | 外の CSS は届かない。`--tl-*` を上書きする |
| 書き出しても新しくならない | 「変更済みのため残しました」と出ていないか。`--force` を付ける |
| 規則に沿っているか確かめたい | Letforge の CLI の `check` か、[校正パネル](../README.md#画面の校正パネル) |
