/** 画面の言葉の書き方。検査・指示書・ショーケースの、共通の元になる。 */
export interface WritingGuide {
  id: string;
  title: string;
  rule: string;
  good: string;
  avoid: string;
}

export const WRITING: readonly WritingGuide[] = [
  { id: 'button', title: 'ボタン', rule: '押すと何が起きるかを、動詞で書く。画面の題名やメニューと同じ言葉にする。', good: '変更を保存', avoid: 'OK' },
  { id: 'confirm', title: '確認', rule: '何をするかを題名で尋ね、失われるものと、元に戻せるかを説明に書く。実行するボタンは題名と同じ動詞にする。', good: '注文 A-102 を削除しますか（ボタンは「削除する」）', avoid: '本当によろしいですか（ボタンは「はい」）' },
  { id: 'field-error', title: '入力の誤り', rule: 'どう直せばよいかを書く。正しい形があるときは例を見せ、入力した人を責めない。', good: '金額を 1 円以上で入力してください', avoid: '不正な値です' },
  { id: 'failure', title: '処理の失敗', rule: '何ができなかったか、入力した内容は残っているか、次に何をすればよいかを書く。', good: '保存できませんでした。入力した内容は残っています。もう一度お試しください。', avoid: 'エラーが発生しました' },
  { id: 'empty', title: '空の状態', rule: 'まだないのか、条件に合わないのかを分けて書き、次にできることを示す。', good: 'メンバーはまだいません。「メンバーを招待」から加えられます。', avoid: 'データがありません' },
  { id: 'notice', title: '通知', rule: '終わったことを、何をどうしたかで書く。「成功しました」は付けない。', good: 'プロフィールを保存しました', avoid: '処理が成功しました' },
  { id: 'loading', title: '読み込み中', rule: '長く待つときは、何を待っているかを書く。分かるなら、かかる時間や進み具合も示す。', good: '請求書を作成しています', avoid: 'しばらくお待ちください' },
  { id: 'date', title: '日付と時刻', rule: '年を省くのは、今年と分かるときだけにする。表では桁のそろう形、文章では「年月日」を使う。', good: '2026-01-08（表）、2026 年 1 月 8 日（文章）', avoid: '26/1/8' },
  { id: 'number', title: '数', rule: '3 桁ごとに区切り、単位を付ける。0 件のときも「0 件」と書く。', good: '12,800 円', avoid: '12800' },
];

export interface Term {
  use: string;
  /** どんな操作や物を指すか。 */
  when: string;
  /** 同じ意味では使わない言葉。 */
  avoid?: readonly string[];
}

/** 似た言葉の使い分け。文脈で決まるので、検査はしない。 */
export const TERMS: readonly Term[] = [
  { use: '削除', when: 'データをなくす。元に戻せないときは、そう書き添える', avoid: ['消す', '破棄（下書きを除く）'] },
  { use: '外す', when: '一覧や組から離す。データそのものは残る', avoid: ['削除'] },
  { use: '取り消す', when: '済んだことを、なかったことにする', avoid: ['キャンセル'] },
  { use: 'キャンセル', when: '始めた操作をやめて、元の画面に戻る', avoid: ['取り消す', '中止'] },
  { use: '閉じる', when: '表示を消すだけ。何も変わらない', avoid: ['キャンセル', 'OK'] },
  { use: '元に戻す', when: '直前の操作を打ち消す', avoid: ['取り消す', 'アンドゥ'] },
  { use: '保存', when: '入力した内容を残す', avoid: ['登録', '更新', '確定'] },
  { use: '作成', when: '新しいものをつくる', avoid: ['新規登録'] },
  { use: '追加', when: '今あるものに加える', avoid: ['作成'] },
  { use: '編集', when: '今ある内容を変える', avoid: ['修正', '変更'] },
  { use: '送信', when: '相手やサーバーへ渡す。取り消せないことが多い', avoid: ['OK'] },
];

/** 同じ意味の言葉。同じアプリに両方あるときだけ、少ないほうを知らせる（どちらに統一してもよい）。 */
export const SYNONYMS: ReadonlyArray<readonly [string, string]> = [
  ['ログイン', 'サインイン'],
  ['ログアウト', 'サインアウト'],
  ['ユーザー', 'ユーザ'],
  ['サーバー', 'サーバ'],
  ['フォルダー', 'フォルダ'],
];

/** 利用者が決めた言葉。使う言葉 → 使わない言葉。 */
export type TermList = Readonly<Record<string, readonly string[]>>;

/** 何が起きるか分からない、ボタンの文字。 */
export const VAGUE_BUTTON = /^(?:はい|いいえ|OK|ＯＫ|オーケー|Yes|No)[!！。.]?$/i;
/** 何が悪いかも、どう直すかも分からない文。 */
export const VAGUE_ERROR =
  /^(?:(?:予期せぬ|予期しない|不明な|入力)?エラー(?:が発生しました|が発生|です|があります)?|(?:入力(?:値|内容)?|値|形式)が(?:不正|無効|正しくありません)(?:です)?|(?:不正|無効)な(?:値|入力|形式)(?:です)?|失敗しました|error|invalid(?: value| input)?|an error occurred|something went wrong)[!！。.]?$/i;
