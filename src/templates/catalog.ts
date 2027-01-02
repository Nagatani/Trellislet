/** ひな形の目録。`name` は `letforge add --templates` で指定する名前。 */
export interface Template {
  name: string;
  /** このフォルダのファイル名（拡張子なし）。部品の名前と同じ。 */
  file: string;
  /** 画面の全体か、入力欄の組か。 */
  kind: 'screen' | 'fields';
  label: string;
  summary: string;
}

export const TEMPLATES: readonly Template[] = [
  { name: 'login', file: 'LoginScreen', kind: 'screen', label: 'ログイン', summary: '入力の誤りは欄の下に、ログインの失敗はフォームの上に示します。' },
  { name: 'list', file: 'ListScreen', kind: 'screen', label: '一覧', summary: '検索・絞り込み・並べ替えのある表です。外した行は、通知から元に戻せます。' },
  { name: 'detail', file: 'DetailScreen', kind: 'screen', label: '詳細', summary: '1 件の内容と経過を示します。取り消せない削除は、実行の前に確かめます。' },
  { name: 'form', file: 'FormScreen', kind: 'screen', label: '入力と確認', summary: '入力、確認、完了の順に進みます。誤りがあれば、最初の欄へ移ります。' },
  { name: 'settings', file: 'SettingsScreen', kind: 'screen', label: '設定', summary: '保存ボタンで確定する項目と、すぐに反映される項目を分けています。' },
  { name: 'dashboard', file: 'DashboardScreen', kind: 'screen', label: 'ダッシュボード', summary: '大事な数値を先に、対応が要るものを次に、推移と内訳を最後に置きます。' },
  { name: 'chat', file: 'ChatScreen', kind: 'screen', label: 'AI との対話', summary: '回答が少しずつ届きます。途中で止める、失敗したら作り直す、という流れを備えます。' },
  { name: 'review', file: 'ReviewScreen', kind: 'screen', label: '入力内容の確認', summary: 'まとまりごとに直せます。まだ終わっていないことと、押すと何が起きるかを示します。' },
  { name: 'done', file: 'DoneScreen', kind: 'screen', label: '完了', summary: '受付番号、控え、このあとの流れ、問い合わせ先を示します。' },
  { name: 'not-found', file: 'NotFoundScreen', kind: 'screen', label: '見つからない', summary: '番号や専門の言葉を使わずに、次に探す方法を示します。' },
  { name: 'paused', file: 'PausedScreen', kind: 'screen', label: '一時停止中', summary: 'いつ再開するかと、入力の途中だった内容がどうなるかを示します。' },
  { name: 'name-fields', file: 'NameFields', kind: 'fields', label: '氏名とふりがな', summary: 'ひらがなでもカタカナでも受け取ります。' },
  { name: 'address-fields', file: 'AddressFields', kind: 'fields', label: '住所', summary: '郵便番号から住所を探す処理を渡せます。見つからなくても、手で入力して進めます。' },
  { name: 'phone-field', file: 'PhoneField', kind: 'fields', label: '電話番号', summary: '1 つの欄で、どの区切り方でも受け取ります。' },
  { name: 'email-field', file: 'EmailField', kind: 'fields', label: 'メールアドレス', summary: '全角の文字と前後の空白を、読み取るときに直します。' },
  { name: 'birth-date-field', file: 'BirthDateField', kind: 'fields', label: '生年月日', summary: '西暦でも和暦でも受け取り、読み取った日付をその場で見せます。' },
  { name: 'company-fields', file: 'CompanyFields', kind: 'fields', label: '法人名と法人番号', summary: '法人番号の打ち間違いを、検査用の数字で見分けます。' },
  { name: 'bank-account-fields', file: 'BankAccountFields', kind: 'fields', label: '振込先の口座', summary: '口座番号の先頭の 0 を残し、名義のカナをそろえます。' },
  { name: 'consent-fields', file: 'ConsentFields', kind: 'fields', label: '同意', summary: '必要な同意と、断れるお知らせを分けて尋ねます。' },
];
