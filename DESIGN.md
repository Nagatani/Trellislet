# Trellislet 設計書

外部の UI ライブラリや CSS フレームワークを使わず、別プロジェクトへファイルをコピーするだけで動く UI コンポーネント集。この文書は実装前に決めた方針と、変更時に守る約束をまとめたものです。

## 1. 依存方針

| 区分 | 中身 |
| --- | --- |
| `dependencies` | **置かない**（`tests/project.test.ts` が検査） |
| `peerDependencies` | `react` / `react-dom` 19 以上。React 版を使う場合だけ必要 |
| `devDependencies` | Vite、TypeScript、React、Vitest、jsdom、playwright-core（ブラウザでの検査）、axe-core（アクセシビリティの検査）と型定義のみ |

クラス名の結合、フォーカストラップ、浮動要素の配置、アイコン、構文ハイライト、ZIP 生成、テスト用の描画ヘルパーは自前で書く。

## 2. 3 形式のアーキテクチャ

見た目の原本は CSS Modules 版の `*.module.css` ひとつだけ。残りの 2 形式は `npm run generate` がそこから作る。

```
src/components/Button.tsx + Button.module.css   ← 手で編集する原本
        │
        ├─ generate ─→ src/react-layer/Button.tsx + Button.css    （全体が生成物）
        │                .root → .tl-button / .label → .tl-button__label
        │                全ルールを @layer trellislet { } で囲む
        │
        └─ generate ─→ src/web-components/tl-button.ts            （CSS の region だけ生成）
                         挙動は手書き。同じクラス名を Shadow DOM 内で使う
```

生成物はコミットする。GitHub 上からもコピーでき、型検査とショーケースでの実描画の対象にもなるため。原本との差分は `npm run generate:check` が検出し、`build` と CI で必ず走る。

### 変換を単純に保つための約束

- 各 CSS の最上位クラスは `.root`。複数の根を持つ場合は意味のある名前を付ける。
- 状態と variant は**クラスではなく `data-*` / `aria-*` 属性**で表す（`.root[data-variant='primary']`）。動的なクラス参照 `styles[x]` は使わない。
- `composes` と `:global` は使わない。`@keyframes` は最初から `tl-` を付けて書く。
- 未定義クラスの参照や未使用クラスがあれば、生成スクリプトがエラーにする。
- 利用側にリセット CSS がある前提にしない。`box-sizing`、`margin`、`font` は各コンポーネントが自分で指定する。

### Web Components

- 基底クラス `TlElement`（`tl-base.ts`）が、属性とプロパティの相互反映、スタイル適用、イベント発火を受け持つ。
- イベントは `tl-` 接頭辞の `CustomEvent`（`bubbles` / `composed`）。例：`tl-change`、`tl-close`。
- 入力系は `ElementInternals` でフォームに参加し、`<form>` と `FormData` にそのまま載る。
- React の部品にはすべて対になる要素を用意する（`tests/project.test.ts` が検査）。
- 配列などのデータは `static data` に宣言する。属性の JSON と、プロパティへの代入のどちらでも渡せる。
- 中身がデータで決まる要素は `lib/render.ts` の `h()` と `patch()` で描く。差分だけを書き換え、フォーカスと入力途中の文字を保つ。文字は HTML として解釈しない。
- 画面を覆うものは `lib/dialog.ts`（ネイティブの `<dialog>`）、そばに浮かせるものは `lib/floating.ts`（Popover API）を使う。
- 日付・座標・数値の計算は React 版と同じファイルを使い、`npm run generate` が `web-components/lib/` に写す。
- `HTMLElement` が無い環境（SSR）でも import だけなら失敗しない。

## 3. デザイントークン

すべて `src/theme/tokens.css` の `--tl-*`。セレクタは `:where()` で詳細度 0 にし、利用側の `:root { --tl-accent: … }` が常に勝つようにする。

| 系統 | 例 | 備考 |
| --- | --- | --- |
| 面と文字 | `--tl-bg` `--tl-surface` `--tl-surface-raised` `--tl-surface-sunken` `--tl-selected` `--tl-text` `--tl-text-muted` | |
| 線 | `--tl-border`（装飾） `--tl-border-strong`（入力欄の輪郭、3:1 以上） | |
| 意味色 | `accent` `success` `warning` `danger` `info` × 塗り / `on-*` / `*-soft` / `*-text` | 4 点で 1 組 |
| 形 | `--tl-radius-*` `--tl-border-width` `--tl-shadow-*` `--tl-press` | テーマの性格を決める |
| 寸法 | `--tl-control-sm/md/lg` `--tl-control-pad-sm/md/lg` `--tl-space-*` | テーマ間で共通 |
| 状態 | `--tl-disabled-opacity` | 使えない部品の濃さ。テーマ間で共通 |
| 文字 | `--tl-text-*` `--tl-leading-*` `--tl-weight-*` | 大きさと行間はテーマ間で共通 |
| 見出し | `--tl-font-heading` `--tl-heading-*` `--tl-marker` | テーマの性格を決める |
| 動き | `--tl-duration` `--tl-ease` | 動きを減らす設定では 0ms |
| 出入りの動き | `--tl-enter-*` `--tl-exit-*` `--tl-slide-ease` | テーマの性格を決める。`data-motion` で動きだけを選べる |

### テーマ

| テーマ | 形 | アクセント |
| --- | --- | --- |
| Minimal | 1px の罫線、小さな角丸、ほぼ影なし | 墨色 / 白 |
| Soft | 大きな角丸、拡散した影 | 深い青緑 |
| Brutal | 角なし、2px の枠、ずらした単色の影、押すと沈む | 朱色に黒文字 |
| Formal | ほぼ角なし、細い罫線、影は最小限 | 紺 |
| Classic | 明朝体、生成りの紙、細い罫線 | 臙脂（ダークは真鍮色） |
| Cyber | 直角、等幅の見出し、にじむ光 | マゼンタとシアン |
| Wa | 明朝体の見出し、小さな角丸、浮いた面は内側にもう 1 本の罫 | 松葉色（ダークは金） |
| Showa | 丸ゴシック、2px の焦げ茶の枠、下側に厚みのあるボタン | 煉瓦橙 |

コントラスト基準：本文と各 `on-*` は 4.5:1 以上、入力欄の輪郭、塗り、フォーカスリングは 3:1 以上。全テーマの明暗を `tests/contrast.test.ts` で計算する。

- 高コントラスト（`data-contrast="more"`）は 7:1 と 4.5:1。元の色から `high-contrast.ts` が計算し、`npm run generate` が `tokens.css` の区間に書く。元の色を変えたら作り直す。
- 強制カラーでは背景と影が消える。背景で状態を示す部品には、`@media (forced-colors: active)` で `Highlight` などの OS の色を当てる。
- 意味色は色覚の型によって近づくので、色だけで区別しない（計算は `color-vision.ts`）。Avatar の在席は、塗り・横線・輪でも区別する。


見出しは `--tl-font-heading` を使う。書体を変えるのは Classic・Wa（明朝体）、Cyber（等幅）、Showa（丸ゴシック）だけで、ほかは本文と同じ。

### 動き

- 出入りの動きは CSS だけで付ける。部品は共通のキーフレーム（不透明度・距離・大きさ・filter）を持ち、値はテーマのトークンから受け取る。部品の CSS に長さや距離を直接書かない。
- 長さは `--tl-duration` への倍率で書く。動きを減らす設定で 0ms になるのを、すべてのテーマで保つため。
- 登場は `backwards`、退場は `forwards`。終わったあとに `translate` や `filter` を残すと、中の `position: fixed` の基準が変わるため。
- 要素を外す時刻は `lib/motion.ts` の `exitTime()` で、実際に動いているアニメーションから求める。JS に長さの写しを持たない。
- 画面の端に付く Drawer は、行きすぎる緩急を使わない（`--tl-slide-ease`）。
- 小さく浮く面（Menu など）は、長さを 0.6 倍、距離を 0.35 倍にする。
- Web Components のダイアログは、閉じた瞬間に `close()` を呼んでフォーカスと背面の操作を返し、見た目だけを `display` と `overlay` の遷移で残す。

### 文字

- 文字の大きさと、文字に合わせて伸びる寸法（部品の高さ、チェックボックスなど）は `--tl-text-scale` を掛ける。余白には掛けない。
- 倍率は `data-text-size` で選ぶ。CSS 変数は宣言した要素で計算が終わるので、大きさのトークンは `[data-text-size]` の付いた要素ごとに宣言し直す。
- 部品の CSS に、文字の大きさと行間の数値を直接書かない。アイコンなど周りの文字に対する比率は `em` で書いてよい。
- `base.css` は `@layer trellislet.base` に置く。親のレイヤーより必ず弱いので、読み込む順によらず部品に負ける。
- `Prose` は詳細度 (0,0,1) を基本にし、リセット CSS に勝ってクラスに負ける。Web Components 版は中身が利用者の HTML なので、置かれた文書のほうにスタイルを加える。

### 余白・枠・操作の手がかり

見た目が同じ役割のものは、同じ寸法で同じように反応させる。利用者が部品ごとに覚え直さなくて済むようにするため（`tests/consistency.test.ts` が検査）。

- **入力欄の左右の余白は `--tl-control-pad-*`**。縦に並べたとき、文字の始まりがそろう。高さは 1 行なら `--tl-control-*` に一致させる。
- **枠の内側は、どこを押しても反応させる**。余白は外枠ではなく `input` に持たせる（アイコンやボタンが付く側を除く）。
- **フォーカスの枠の位置は 3 通り**。単独の部品は外側へ `2px`、入力欄は枠に重ねて `-1px`、枠や一覧の内側にあるものは `calc(-1 * var(--tl-focus-width))`。例外は、詰まった格子の Calendar（`1px`）、矢じり形の Stepper（`-4px`）、余白のない Tabs のパネル（`4px`）。
- **選んでいる項目を、背景色だけで示さない**。面との差が 3:1 に届かないため、枠も付ける。候補の一覧（Select・Combobox・CommandPalette）は、Enter で決まる項目がいつも 1 つなので、マウスで選んだときも枠を出す。
- **入力欄の中のアイコンは `1.15em`**。右端の矢印やカレンダーは、縦に並べたとき中心がそろう。
- **使えない状態は `--tl-disabled-opacity`**。親が薄くなるときは、子の値を `1` に戻して二重に薄くしない。
- **押せる範囲は `--tl-target` 以上**（通常は 24px 四方）。`data-density` で 48px に変わるので、部品の CSS に 24px と直接書かない。通常時の見た目を変えずに増やすときは `(var(--tl-target) - 1.5rem)` を掛ける（通常は 0 になる）。入力欄は枠の内側だけが反応するので、`--tl-control-*` には枠の分も足してある。見た目を小さくしたいときは、疑似要素などで範囲だけを広げる。

### アイコンの差し替え

部品は `lib/icons.tsx` の名前付きアイコンだけを使う。React は Context、Web Components は `tl-base.ts` の `setIcons()` で名前ごとに差し替える。既定のアイコンは部品側に残し、セットは使う人だけが読み込む。Glyphlet への実行時の依存は作らず、必要な分を `scripts/import-icons.ts` で取り込む。

## 4. コンポーネント API の共通規則

- `size` は `sm | md | lg`（既定 `md`）。`variant` は用途ごとの列挙。
- 値を持つものは制御・非制御の両対応：`value` / `defaultValue` / `onValueChange`。
- ネイティブ属性はそのまま通す。`ref` は React 19 の通常の props として受ける。
- `loading` は `aria-busy` を付けて操作を止めるが、**フォーカスは奪わない**。`disabled` はネイティブ属性を使う。
- 既定の補助ラベル（「閉じる」など）は日本語で、props から差し替えられる。

## 5. アクセシビリティ

WAI-ARIA Authoring Practices の型に従う。

| 部品 | 操作 |
| --- | --- |
| Modal / Drawer | Tab を内側で循環、Esc で最前面だけ閉じる、背面スクロール停止、閉じたら元の要素へフォーカスを返す |
| Select | ↑↓ Home End、文字入力で候補へ移動、Enter / Space で決定、Esc で取消 |
| Tabs | ← →（縦置きは ↑ ↓） Home End、無効タブは飛ばす |
| Tooltip | フォーカスでも表示、Esc で消える |
| DataTable | 見出し内のボタンで並べ替え、`aria-sort` を更新 |
| CommandPalette | ⌘K / Ctrl+K、↑↓ と Enter、フォーカスは入力欄に残す |

## 6. ガイドラインの検査

`src/guidelines/` は、部品を使う側に守ってほしい規則と、その検査。`tests/consistency.test.ts` が部品の内側を、こちらは部品の外側を受け持つ。

| ファイル | 役割 |
| --- | --- |
| `rules.ts` | 規則の名前・必須か推奨か・理由・守り方・根拠。検査と指示書の両方の元 |
| `usage.ts` | 部品ごとの、使う場面と使わない場面。迷いやすい部品の組（`CHOICES`） |
| `criteria.ts` `checklist.ts` | WCAG 2.2 の達成基準と、部品・検査・人の受け持ち。[対応表](docs/wcag.md)とチェックリストの元 |
| `contrast.ts` | 重ねて使う色の組と、コントラストの計算。`tests/contrast.test.ts` も使う |
| `check.ts` `css.ts` `markup.ts` | 検査。ファイルを読まず、文字列だけを受け取る |
| `fix.ts` | 指摘に付けた直し方を、文字列に当てはめる |
| `status.ts` | 部品の成熟度と、廃止予定のもの |
| `verification.ts` | スクリーンリーダーで確かめた記録 |
| `guide.ts` | AI と人に渡す指示書 |
| `examples.ts` | 部品ごとの見本・操作・props の説明。ショーケースの内容（`src/docs`）から `npm run generate` で作る |
| `high-contrast.ts` `color-vision.ts` | 高コントラストの色の計算と、色の見え方の違い |
| `inspect.ts` | 表示された画面の検査。ブラウザで動く |
| `inspector.ts` | その結果を示す校正パネル。開発中だけ使う |

- **必須は、使えない人が出るか、指定が効かないものだけ**。見た目の好みを必須にすると、除外が増えて検査そのものが信用されなくなる。
- **見逃しより誤検知を避ける**。構文木を作らないので、式や `{...props}` で決まるものは指摘しない。ほかのライブラリの同名の部品も、import を見て除く。
- 指摘には必ず直し方を添える。寸法は近いトークン、色は基準を満たす近い色まで示す。
- 自動で直すのは、結果が変わらないものだけ（`exact`）。近い値への置き換えは、利用者が頼んだときだけ行う。
- 廃止は、`status.ts` に予告を書く → 検査が代わりを示す → 次のメジャー版で外す、の順に進める。TypeScript の型には `@deprecated` も付ける。
- 新しい部品は「試験中」から始める。マイナー版を 1 つ以上はさみ、API を変えずに済んだら「安定」にする。
- 除外には理由を必ず書かせる。あとから見た人が、直してよいか判断できるようにするため。
- 実際に表示しないと分からないこと（押せる範囲、隣との近さ、実際の色、見出しの順）は `inspect.ts` が受け持つ。背景が画像のときなど、確かに計算できないものは見送る。
- 校正パネルは画面のテーマから切り離し、色も大きさも固定する。調べる対象の不具合で、結果まで読めなくならないようにするため。
- どちらの検査に通っても、WCAG などへの準拠を保証しない。
- ショーケース自身も、この検査を通す。

## 7. ショーケース

`src/docs/registry.tsx` に 1 部品 1 エントリを置き、Props エディタ、プレビュー、コード例をそこから作る。表示するソースは実ファイルを `?raw` で読むため、画面の表示と実体がずれない。必要ファイルの一覧は import 文をたどって求める（`src/docs/lib/files.ts`。書き出し CLI と共用）。

使い分けガイドと、部品のページの「使い分け」は `usage.ts` から作る。説明を書く場所は 1 つにし、指示書とずれないようにする。

### 画面のひな形

`src/templates/` に 1 画面 1 ファイルで置く。

- **置いた後は利用者のもの**。部品とは違い、更新で追いかけない。だから読んで書き換えやすいことを優先し、共通化は `useLoad.ts` にとどめ、並びと余白は Stack・Inline・Grid・Container で書く。
- 読み込み・保存・削除は props で受け取り、既定値を見本にする。ショーケースは props を変えるだけで、読み込み中・空・失敗を見せる。
- 失敗したときは、入力を残し、やり直す方法を示す。元に戻せる操作は通知から戻せるようにし、戻せない操作は ConfirmDialog で確かめる。
- ひな形も検査の対象。コードの検査は推奨まで、画面の検査は状態ごとに、指摘がないことをテストで確かめる（押せる範囲は実際のブラウザで確かめる）。
- React 版だけ。Web Components は状態の持ち方が導入先の仕組みで変わり、そのまま使えるひな形にならないため。

## 8. テスト

Vitest + jsdom。挙動（フォーカストラップ、キーボード操作、並べ替え、属性反映、イベント）、トークンのコントラスト、生成物の変換規則、依存ゼロの維持を対象にする。

### アクセシビリティの検査

`npm run test:a11y` は、見た目の検査と同じ場面を実際のブラウザで開き、axe で調べる。PR では CI が必ず走らせる。

- 名前や役割は代表のテーマで、色のコントラストは全テーマの明暗で調べる。使えない状態の色は、WCAG と同じく対象から外す。
- axe が判断できない箇所は、人が確かめて理由を `visual/a11y.ts` に書く。出なくなったのに残っていれば失敗する。
- 読み上げは人が確かめ、`src/guidelines/verification.ts` に記録する。記録のない部品は、ショーケースで「未確認」と表示する。手順は [docs/accessibility-check.md](docs/accessibility-check.md)。

### 見た目の検査

`npm run test:visual` は、比べる元のコミットと今の内容を実際のブラウザで描き、部品の状態ごとに 1 点ずつ比べる。PR では CI が必ず走らせる。

- **基準の画像は保存しない**。毎回、同じ環境で両方を描く。書体やブラウザの版の違いで失敗せず、リポジトリも太らない。
- 場面はショーケースの見本と Props から作る（`visual/`）。部品や props を足すと、検査も増える。押して開く部品は `visual/plan.ts` の `OPENERS` に足す。
- CSS Modules 版は全テーマ × 明暗、ほかの形式は代表のテーマだけを撮る。狭い画面、大きな文字とタッチ向けの寸法、開いた状態も撮る。
- 色の差は 1 段階でも違いとする。例外は、半透明の丸めで起きる「2 段階以内かつ 16 点以内」だけ（見本が増減して位置が動いたセルは、16 段階以内かつ 16 点以内）。揺れを抑えるために、時刻・動き・GPU での描画を止めている。許容する差を増やして揺れを隠さない。
- 3 つの形式が同じ見た目かも比べる。違ってよいものは、理由を付けて `visual/parity.ts` に書く。そろったのに残っていれば失敗する。
- 意図した変更は、画像を確かめてから PR に「見た目の変更」ラベルを付けて承認する。形式どうしの違いは、ラベルでは通らない。
- 見つけられないもの：依存パッケージの更新による変化（両方を新しい版で描くため）、操作の途中の動き、Chrome 以外での崩れ。
