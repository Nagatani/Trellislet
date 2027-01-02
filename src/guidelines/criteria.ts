/**
 * WCAG 2.2 の達成基準と、部品と利用者の受け持ち。名前は WAIC の日本語訳（2026-06-08 更新）に合わせる。
 * 検査の受け持ちは、規則の `ref` と `also` から求める（`checklist.ts`）。
 */
export interface Criterion {
  id: string;
  level: 'A' | 'AA' | 'AAA';
  title: string;
  /** W3C の解説のページ。 */
  page: string;
  /** 部品が受け持つこと。 */
  part?: string;
  /** 人が確かめること。 */
  you?: string;
}

/** A と AA のすべてと、規則の根拠に使う AAA。 */
export const CRITERIA: readonly Criterion[] = [
  { id: '1.1.1', level: 'A', title: '非テキストコンテンツ', page: 'non-text-content', part: 'アイコンは読み上げから外し、文字かラベルで伝える', you: '画像とグラフの alt が、画像の役割を伝えている。飾りの画像は `alt=""` にしている' },
  { id: '1.2.1', level: 'A', title: '音声だけ及び映像だけ (収録済み)', page: 'audio-only-and-video-only-prerecorded', you: '音声だけ・映像だけの内容に、同じことが分かる文章がある' },
  { id: '1.2.2', level: 'A', title: 'キャプション (収録済み)', page: 'captions-prerecorded', you: '音の付いた動画に、字幕がある' },
  { id: '1.2.3', level: 'A', title: '音声解説、又はメディアに対する代替 (収録済み)', page: 'audio-description-or-media-alternative-prerecorded', you: '動画の中で、見ないと分からないことを、音声か文章でも伝えている' },
  { id: '1.2.4', level: 'AA', title: 'キャプション (ライブ)', page: 'captions-live', you: '生放送の音声に、字幕がある' },
  { id: '1.2.5', level: 'AA', title: '音声解説 (収録済み)', page: 'audio-description-prerecorded', you: '動画の中で、見ないと分からないことを、音声で説明している' },
  { id: '1.3.1', level: 'A', title: '情報及び関係性', page: 'info-and-relationships', part: 'ラベル・説明・エラーを欄と結び付け、見出し・一覧・表の構造を付ける', you: '見出しに見えるものが、見出しになっている。表の見出しとセルが結び付いている' },
  { id: '1.3.2', level: 'A', title: '意味をなすシーケンス', page: 'meaningful-sequence', you: '読み上げの順番で、意味が通る。CSS で並びを入れ替えていない' },
  { id: '1.3.3', level: 'A', title: '感覚による特性', page: 'sensory-characteristics', you: '「右の」「丸い」「赤い」だけで、場所や物を指していない' },
  { id: '1.3.4', level: 'AA', title: '向き (orientation)', page: 'orientation', part: '画面の向きによって、使えなくなる部品はない', you: '縦向きでも横向きでも使える' },
  { id: '1.3.5', level: 'AA', title: '入力目的の特定', page: 'identify-input-purpose', part: 'TextInput は `autoComplete`（Web Components では `autocomplete`）を受け取る', you: '本人の氏名・住所・電話番号・メールなどの欄に、合った `autocomplete` を付けている' },
  { id: '1.4.1', level: 'A', title: '色の用途', page: 'use-of-color', part: 'エラーや状態に、アイコンか文字を添える', you: 'グラフ、必須の印、文中のリンクなどを、色だけで区別していない' },
  { id: '1.4.2', level: 'A', title: '音声の制御', page: 'audio-control', you: '3 秒を超えて自動で鳴る音を、止められる' },
  { id: '1.4.3', level: 'AA', title: 'コントラスト (最低限)', page: 'contrast-minimum', part: '8 テーマの明暗すべてで、文字と背景の組を 4.5:1 以上にする', you: '画像やグラデーションの上の文字が読める' },
  { id: '1.4.4', level: 'AA', title: 'テキストのサイズ変更', page: 'resize-text', part: '文字の大きさを `rem` で決める', you: '200% に拡大しても、文字が切れたり重なったりしない' },
  { id: '1.4.5', level: 'AA', title: '文字画像', page: 'images-of-text', you: 'ロゴなどを除き、文字を画像にしていない' },
  { id: '1.4.10', level: 'AA', title: 'リフロー', page: 'reflow', part: '表は、表の中だけが横に動く', you: '幅 320px（1280px の画面を 400% に拡大）で、横に動かさずに読める' },
  { id: '1.4.11', level: 'AA', title: '非テキストのコントラスト', page: 'non-text-contrast', part: '入力欄の枠、選んだ印、フォーカスの枠を 3:1 以上にする', you: '自作したアイコンとグラフが、背景と 3:1 以上ある' },
  { id: '1.4.12', level: 'AA', title: 'テキストの間隔', page: 'text-spacing', you: '行間 1.5 倍、段落の間 2 倍、字間 0.12em、単語の間 0.16em に広げても、内容が切れない' },
  { id: '1.4.13', level: 'AA', title: 'ホバー時又はフォーカス時のコンテンツ', page: 'content-on-hover-or-focus', part: 'Tooltip は Esc で消せ、ポインタを載せても消えない', you: '自作した吹き出しも、消せて、中にポインタを移せる' },
  { id: '2.1.1', level: 'A', title: 'キーボード', page: 'keyboard', part: 'どの部品も、キーボードだけで操作できる', you: 'はじめから終わりまで、キーボードだけで用が済む' },
  { id: '2.1.2', level: 'A', title: 'キーボードトラップなし', page: 'no-keyboard-trap', part: 'Modal と Drawer は Esc で閉じ、元の場所へ戻る', you: '埋め込んだ地図や動画からも、キーボードで抜けられる' },
  { id: '2.1.4', level: 'A', title: '文字キーによるショートカット', page: 'character-key-shortcuts', part: 'CommandPalette は、⌘ か Ctrl と組み合わせて開く', you: '1 文字だけのショートカットを、止めるか変えられる' },
  { id: '2.2.1', level: 'A', title: '期限調節可能', page: 'timing-adjustable', part: 'Toast は、ポインタやフォーカスがある間は消えない。`duration` を 0 にすると残る', you: '時間切れになる前に知らせ、延ばせる。大事な知らせを、消える通知だけで伝えていない' },
  { id: '2.2.2', level: 'A', title: '一時停止・停止・非表示', page: 'pause-stop-hide', part: '動きを減らす設定では、動きを止めるか減らす', you: '自動で動き続けるものや更新され続けるものを、止められる' },
  { id: '2.3.1', level: 'A', title: '3 回の閃光、又は閾値以下', page: 'three-flashes-or-below-threshold', you: '動画や動きに、1 秒に 3 回を超える点滅がない' },
  { id: '2.4.1', level: 'A', title: 'ブロックのバイパス', page: 'bypass-blocks', you: '繰り返し出るメニューを飛ばして、本文へ移れる（見出しや `<main>`、本文へのリンク）' },
  { id: '2.4.2', level: 'A', title: 'ページタイトル', page: 'page-titled', you: '`<title>` から、どのページか分かる。画面を切り替えたときも変わる' },
  { id: '2.4.3', level: 'A', title: 'フォーカス順序', page: 'focus-order', part: '開いた面へフォーカスを移し、閉じたら元へ戻す', you: 'Tab で移る順番が、読む順番と合っている' },
  { id: '2.4.4', level: 'A', title: 'リンクの目的 (文脈内)', page: 'link-purpose-in-context', you: 'リンクの文字か前後の文から、行き先が分かる' },
  { id: '2.4.5', level: 'AA', title: '複数の経路', page: 'multiple-ways', you: 'メニューのほかに、検索や一覧などからもページへ行ける（手続きの途中の画面を除く）' },
  { id: '2.4.6', level: 'AA', title: '見出し及びラベル', page: 'headings-and-labels', you: '見出しとラベルから、内容が分かる' },
  { id: '2.4.7', level: 'AA', title: 'フォーカスの可視化', page: 'focus-visible', part: 'どの部品にも、フォーカスの枠が出る', you: '自作した部品にも、フォーカスの枠が見える' },
  { id: '2.4.11', level: 'AA', title: '隠されないフォーカス (最低限)', page: 'focus-not-obscured-minimum', you: '固定したヘッダーや通知で、フォーカスのある部品が完全に隠れない' },
  { id: '2.5.1', level: 'A', title: 'ポインタジェスチャ', page: 'pointer-gestures', you: '2 本指や、なぞる操作を、1 回押すだけの操作でもできる' },
  { id: '2.5.2', level: 'A', title: 'ポインタキャンセル', page: 'pointer-cancellation', part: 'ボタンは、離したときに働く', you: '自作した部品が、押した瞬間に実行しない' },
  { id: '2.5.3', level: 'A', title: 'ラベルを含む名前 (name)', page: 'label-in-name', you: '`aria-label` を付けたとき、見えている文字を含めている' },
  { id: '2.5.4', level: 'A', title: '動きによる起動', page: 'motion-actuation', part: '端末を振る・傾ける操作を使わない', you: '振る・傾ける操作を使うなら、ボタンでもでき、止められる' },
  { id: '2.5.7', level: 'AA', title: 'ドラッグ動作', page: 'dragging-movements', part: 'Slider は押した位置へ動き、FileUpload はボタンでも選べる', you: '並べ替えなど、引きずる操作を、押すだけでもできる' },
  { id: '2.5.8', level: 'AA', title: 'ターゲットのサイズ (最低限)', page: 'target-size-minimum', part: '押せる範囲を 24px 四方以上にする', you: '自作した部品も、24px 四方以上か、十分に離れている' },
  { id: '3.1.1', level: 'A', title: 'ページの言語', page: 'language-of-page', you: 'ページの主な言語と、`<html lang>` が合っている' },
  { id: '3.1.2', level: 'AA', title: '一部分の言語', page: 'language-of-parts', you: '外国語の文や引用に、`lang` を付けている' },
  { id: '3.2.1', level: 'A', title: 'フォーカス時', page: 'on-focus', part: 'フォーカスしただけで、画面が移ったり送信したりしない', you: '自作した処理でも、フォーカスだけで画面を変えていない' },
  { id: '3.2.2', level: 'A', title: '入力時', page: 'on-input', part: '選んだだけで、送信したり画面を移ったりしない', you: '選んだだけで画面が変わるなら、先に知らせている' },
  { id: '3.2.3', level: 'AA', title: '一貫したナビゲーション', page: 'consistent-navigation', you: 'メニューの並び順が、どのページでも同じ' },
  { id: '3.2.4', level: 'AA', title: '一貫した識別性', page: 'consistent-identification', part: '同じ役割に、同じ部品とアイコンを使える', you: '同じ働きのものを、どのページでも同じ言葉とアイコンで示している' },
  { id: '3.2.6', level: 'A', title: '一貫したヘルプ', page: 'consistent-help', you: '問い合わせ先やヘルプが、どのページでも同じ順番の場所にある' },
  { id: '3.3.1', level: 'A', title: 'エラーの特定', page: 'error-identification', part: '`error` を渡すと、欄と結び付けて文字で示す。ErrorSummary が誤りをまとめる', you: '誤りのある欄がどれで、何が悪いか、文字で分かる' },
  { id: '3.3.2', level: 'A', title: 'ラベル又は指示', page: 'labels-or-instructions', part: '入力の部品は `label` と `description` を持つ', you: '必須の欄と書き方を、入力する前に伝えている' },
  { id: '3.3.3', level: 'AA', title: 'エラーの修正提案', page: 'error-suggestion', you: 'エラーの文に、どう直すかが書いてある' },
  { id: '3.3.4', level: 'AA', title: '誤り防止 (法的・金融・データ)', page: 'error-prevention-legal-financial-data', part: 'ConfirmDialog で、実行の前に確かめられる', you: '契約・支払い・データの削除は、取り消せるか、確認の画面がある' },
  { id: '3.3.7', level: 'A', title: '冗長な入力項目', page: 'redundant-entry', you: '同じ手続きの中で、一度入れたことを再び入力させていない' },
  { id: '3.3.8', level: 'AA', title: 'アクセシブルな認証 (最低限)', page: 'accessible-authentication-minimum', part: 'TextInput と PinInput は、貼り付けとパスワード管理ソフトの入力を妨げない', you: 'パズルや暗記を、ログインの唯一の方法にしていない' },
  { id: '4.1.2', level: 'A', title: '名前 (name)・役割 (role)・値 (value)', page: 'name-role-value', part: 'どの部品も、名前・役割・状態を読み上げに伝える', you: '自作した部品の名前・役割・状態が、読み上げで分かる' },
  { id: '4.1.3', level: 'AA', title: 'ステータスメッセージ', page: 'status-messages', part: 'Toast・Alert・Spinner などは、フォーカスを移さずに読み上げられる', you: '検索の件数や保存の結果が、読み上げでも分かる' },
  { id: '2.3.3', level: 'AAA', title: 'インタラクションによるアニメーション', page: 'animation-from-interactions' },
];

export const criterionUrl = ({ page }: Criterion) => `https://www.w3.org/WAI/WCAG22/Understanding/${page}.html`;
