/** 画面のひな形の目録。`name` は `letforge add --templates` で指定する名前。 */
export interface Template {
  name: string;
  /** このフォルダのファイル名（拡張子なし）。部品の名前と同じ。 */
  file: string;
  label: string;
  summary: string;
}

export const TEMPLATES: readonly Template[] = [
  { name: 'login', file: 'LoginScreen', label: 'ログイン', summary: '入力の誤りは欄の下に、ログインの失敗はフォームの上に示します。' },
  { name: 'list', file: 'ListScreen', label: '一覧', summary: '検索・絞り込み・並べ替えのある表です。外した行は、通知から元に戻せます。' },
  { name: 'detail', file: 'DetailScreen', label: '詳細', summary: '1 件の内容と経過を示します。取り消せない削除は、実行の前に確かめます。' },
  { name: 'form', file: 'FormScreen', label: '入力と確認', summary: '入力、確認、完了の順に進みます。誤りがあれば、最初の欄へ移ります。' },
  { name: 'settings', file: 'SettingsScreen', label: '設定', summary: '保存ボタンで確定する項目と、すぐに反映される項目を分けています。' },
  { name: 'dashboard', file: 'DashboardScreen', label: 'ダッシュボード', summary: '大事な数値を先に、対応が要るものを次に、推移と内訳を最後に置きます。' },
  { name: 'chat', file: 'ChatScreen', label: 'AI との対話', summary: '回答が少しずつ届きます。途中で止める、失敗したら作り直す、という流れを備えます。' },
];
