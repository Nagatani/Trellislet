# WCAG 2.2 の達成基準と、受け持ち

<!-- `npm run generate` で生成。直接編集しない。元は src/guidelines/criteria.ts と、各規則の ref・also -->

レベル A と AA のすべての達成基準について、だれが受け持つかを示します。

**検査に通り、部品を正しく使っていても、WCAG や JIS X 8341-3 への準拠は保証しません。検査で見つかるのは、問題の一部だけです。** 表に規則や部品の説明があっても、その達成基準のすべてを満たすという意味ではありません。

- **部品**：部品が受け持つこと。決められた使い方をしたときに限ります
- **コードの検査**：`letforge check`（`trellislet check`）の規則
- **画面の検査**：校正パネルの規則
- **人の確認**：自分の画面で確かめること。[チェックリスト](#チェックリストとして使う)として書き出せます

| 達成基準 | レベル | 部品 | コードの検査 | 画面の検査 | 人の確認 |
| --- | --- | --- | --- | --- | --- |
| [1.1.1 非テキストコンテンツ](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html) | A | アイコンは読み上げから外し、文字かラベルで伝える | `img-alt` |  | 画像とグラフの alt が、画像の役割を伝えている。飾りの画像は `alt=""` にしている |
| [1.2.1 音声だけ及び映像だけ (収録済み)](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html) | A |  |  |  | 音声だけ・映像だけの内容に、同じことが分かる文章がある |
| [1.2.2 キャプション (収録済み)](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html) | A |  |  |  | 音の付いた動画に、字幕がある |
| [1.2.3 音声解説、又はメディアに対する代替 (収録済み)](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-or-media-alternative-prerecorded.html) | A |  |  |  | 動画の中で、見ないと分からないことを、音声か文章でも伝えている |
| [1.2.4 キャプション (ライブ)](https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html) | AA |  |  |  | 生放送の音声に、字幕がある |
| [1.2.5 音声解説 (収録済み)](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html) | AA |  |  |  | 動画の中で、見ないと分からないことを、音声で説明している |
| [1.3.1 情報及び関係性](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) | A | ラベル・説明・エラーを欄と結び付け、見出し・一覧・表の構造を付ける | `field-label` | `heading-order` | 見出しに見えるものが、見出しになっている。表の見出しとセルが結び付いている |
| [1.3.2 意味をなすシーケンス](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) | A |  |  |  | 読み上げの順番で、意味が通る。CSS で並びを入れ替えていない |
| [1.3.3 感覚による特性](https://www.w3.org/WAI/WCAG22/Understanding/sensory-characteristics.html) | A |  |  |  | 「右の」「丸い」「赤い」だけで、場所や物を指していない |
| [1.3.4 向き (orientation)](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html) | AA | 画面の向きによって、使えなくなる部品はない |  |  | 縦向きでも横向きでも使える |
| [1.3.5 入力目的の特定](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html) | AA | TextInput は `autoComplete`（Web Components では `autocomplete`）を受け取る |  |  | 本人の氏名・住所・電話番号・メールなどの欄に、合った `autocomplete` を付けている |
| [1.4.1 色の用途](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | A | エラーや状態に、アイコンか文字を添える |  |  | グラフ、必須の印、文中のリンクなどを、色だけで区別していない |
| [1.4.2 音声の制御](https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html) | A |  |  |  | 3 秒を超えて自動で鳴る音を、止められる |
| [1.4.3 コントラスト (最低限)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | AA | 8 テーマの明暗すべてで、文字と背景の組を 4.5:1 以上にする | `token-contrast` | `text-contrast` | 画像やグラデーションの上の文字が読める |
| [1.4.4 テキストのサイズ変更](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) | AA | 文字の大きさを `rem` で決める | `page-zoom` |  | 200% に拡大しても、文字が切れたり重なったりしない |
| [1.4.5 文字画像](https://www.w3.org/WAI/WCAG22/Understanding/images-of-text.html) | AA |  |  |  | ロゴなどを除き、文字を画像にしていない |
| [1.4.10 リフロー](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) | AA | 表は、表の中だけが横に動く |  | `page-overflow` | 幅 320px（1280px の画面を 400% に拡大）で、横に動かさずに読める |
| [1.4.11 非テキストのコントラスト](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | AA | 入力欄の枠、選んだ印、フォーカスの枠を 3:1 以上にする | `token-contrast` |  | 自作したアイコンとグラフが、背景と 3:1 以上ある |
| [1.4.12 テキストの間隔](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) | AA |  |  |  | 行間 1.5 倍、段落の間 2 倍、字間 0.12em、単語の間 0.16em に広げても、内容が切れない |
| [1.4.13 ホバー時又はフォーカス時のコンテンツ](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) | AA | Tooltip は Esc で消せ、ポインタを載せても消えない |  |  | 自作した吹き出しも、消せて、中にポインタを移せる |
| [2.1.1 キーボード](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) | A | どの部品も、キーボードだけで操作できる | `click-target` |  | はじめから終わりまで、キーボードだけで用が済む |
| [2.1.2 キーボードトラップなし](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html) | A | Modal と Drawer は Esc で閉じ、元の場所へ戻る |  |  | 埋め込んだ地図や動画からも、キーボードで抜けられる |
| [2.1.4 文字キーによるショートカット](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) | A | CommandPalette は、⌘ か Ctrl と組み合わせて開く |  |  | 1 文字だけのショートカットを、止めるか変えられる |
| [2.2.1 期限調節可能](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) | A | Toast は、ポインタやフォーカスがある間は消えない。`duration` を 0 にすると残る |  |  | 時間切れになる前に知らせ、延ばせる。大事な知らせを、消える通知だけで伝えていない |
| [2.2.2 一時停止・停止・非表示](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) | A | 動きを減らす設定では、動きを止めるか減らす |  |  | 自動で動き続けるものや更新され続けるものを、止められる |
| [2.3.1 3 回の閃光、又は閾値以下](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) | A |  |  |  | 動画や動きに、1 秒に 3 回を超える点滅がない |
| [2.4.1 ブロックのバイパス](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html) | A |  |  |  | 繰り返し出るメニューを飛ばして、本文へ移れる（見出しや `<main>`、本文へのリンク） |
| [2.4.2 ページタイトル](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) | A |  |  |  | `<title>` から、どのページか分かる。画面を切り替えたときも変わる |
| [2.4.3 フォーカス順序](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) | A | 開いた面へフォーカスを移し、閉じたら元へ戻す | `tab-order` |  | Tab で移る順番が、読む順番と合っている |
| [2.4.4 リンクの目的 (文脈内)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html) | A |  | `link-text` |  | リンクの文字か前後の文から、行き先が分かる |
| [2.4.5 複数の経路](https://www.w3.org/WAI/WCAG22/Understanding/multiple-ways.html) | AA |  |  |  | メニューのほかに、検索や一覧などからもページへ行ける（手続きの途中の画面を除く） |
| [2.4.6 見出し及びラベル](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) | AA |  |  |  | 見出しとラベルから、内容が分かる |
| [2.4.7 フォーカスの可視化](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) | AA | どの部品にも、フォーカスの枠が出る | `focus-removed` |  | 自作した部品にも、フォーカスの枠が見える |
| [2.4.11 隠されないフォーカス (最低限)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) | AA |  |  |  | 固定したヘッダーや通知で、フォーカスのある部品が完全に隠れない |
| [2.5.1 ポインタジェスチャ](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html) | A |  |  |  | 2 本指や、なぞる操作を、1 回押すだけの操作でもできる |
| [2.5.2 ポインタキャンセル](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) | A | ボタンは、離したときに働く |  |  | 自作した部品が、押した瞬間に実行しない |
| [2.5.3 ラベルを含む名前 (name)](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) | A |  |  |  | `aria-label` を付けたとき、見えている文字を含めている |
| [2.5.4 動きによる起動](https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html) | A | 端末を振る・傾ける操作を使わない |  |  | 振る・傾ける操作を使うなら、ボタンでもでき、止められる |
| [2.5.7 ドラッグ動作](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | AA | Slider は押した位置へ動き、FileUpload はボタンでも選べる |  |  | 並べ替えなど、引きずる操作を、押すだけでもできる |
| [2.5.8 ターゲットのサイズ (最低限)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | AA | 押せる範囲を 24px 四方以上にする |  | `target-size` | 自作した部品も、24px 四方以上か、十分に離れている |
| [3.1.1 ページの言語](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html) | A |  | `page-lang` |  | ページの主な言語と、`<html lang>` が合っている |
| [3.1.2 一部分の言語](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) | AA |  |  |  | 外国語の文や引用に、`lang` を付けている |
| [3.2.1 フォーカス時](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html) | A | フォーカスしただけで、画面が移ったり送信したりしない |  |  | 自作した処理でも、フォーカスだけで画面を変えていない |
| [3.2.2 入力時](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) | A | 選んだだけで、送信したり画面を移ったりしない |  |  | 選んだだけで画面が変わるなら、先に知らせている |
| [3.2.3 一貫したナビゲーション](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html) | AA |  |  |  | メニューの並び順が、どのページでも同じ |
| [3.2.4 一貫した識別性](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html) | AA | 同じ役割に、同じ部品とアイコンを使える |  |  | 同じ働きのものを、どのページでも同じ言葉とアイコンで示している |
| [3.2.6 一貫したヘルプ](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html) | A |  |  |  | 問い合わせ先やヘルプが、どのページでも同じ順番の場所にある |
| [3.3.1 エラーの特定](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) | A | `error` を渡すと、欄と結び付けて文字で示す。ErrorSummary が誤りをまとめる | `error-text` |  | 誤りのある欄がどれで、何が悪いか、文字で分かる |
| [3.3.2 ラベル又は指示](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) | A | 入力の部品は `label` と `description` を持つ | `field-label` |  | 必須の欄と書き方を、入力する前に伝えている |
| [3.3.3 エラーの修正提案](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html) | AA |  | `error-text` |  | エラーの文に、どう直すかが書いてある |
| [3.3.4 誤り防止 (法的・金融・データ)](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) | AA | ConfirmDialog で、実行の前に確かめられる |  |  | 契約・支払い・データの削除は、取り消せるか、確認の画面がある |
| [3.3.7 冗長な入力項目](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) | A |  |  |  | 同じ手続きの中で、一度入れたことを再び入力させていない |
| [3.3.8 アクセシブルな認証 (最低限)](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) | AA | TextInput と PinInput は、貼り付けとパスワード管理ソフトの入力を妨げない |  |  | パズルや暗記を、ログインの唯一の方法にしていない |
| [4.1.2 名前 (name)・役割 (role)・値 (value)](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) | A | どの部品も、名前・役割・状態を読み上げに伝える | `icon-button-label`、`field-label`、`click-target` | `control-name` | 自作した部品の名前・役割・状態が、読み上げで分かる |
| [4.1.3 ステータスメッセージ](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) | AA | Toast・Alert・Spinner などは、フォーカスを移さずに読み上げられる |  |  | 検索の件数や保存の結果が、読み上げでも分かる |

## チェックリストとして使う

```sh
letforge guide --checklist > accessibility.md
```

## JIS X 8341-3 との関係

- 現行の JIS X 8341-3:2016 は、WCAG 2.0 と同じ内容です。表のうち、2.1 と 2.2 で加わった項目は含みません。
- WAIC は、WCAG 2.2 と同じ内容になった ISO/IEC 40500:2025 に合わせた[改正を検討しています](https://waic.jp/news/20260608/)。2027 年 1 月 3 日に調べた範囲では、改正版の公示は確認できていません。
- 達成基準の名前は、[WAIC の日本語訳](https://waic.jp/translations/WCAG22/)に合わせています。
