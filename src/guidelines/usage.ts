/** 部品の使い分け。キーは React 版の名前。 */
export interface Usage {
  use: string;
  /** 使わないほうがよい場面と、代わりの部品。 */
  avoid?: string;
}

const u = (use: string, avoid?: string): Usage => ({ use, ...(avoid && { avoid }) });

export const USAGE: Readonly<Record<string, Usage>> = {
  // 操作
  Button: u('保存や送信など、操作を実行する', 'ページの移動 → Link'),
  IconButton: u('場所が狭く、アイコンだけで意味が通じる操作', '意味が分かれそうな操作 → 文字のある Button'),
  ButtonGroup: u('同じ対象への、同格の操作を並べる', '1 つを選ぶ → SegmentedControl'),
  Menu: u('まれに使う操作や、4 つ以上の操作をまとめる', '値を選ぶ → Select'),
  Link: u('ページや場所への移動', '保存や削除などの操作 → Button'),
  CommandPalette: u('慣れた人が、キーボードで操作を探して実行する', '唯一の操作手段にすること'),
  // 入力
  TextInput: u('1 行の短い文字', '数値 → NumberInput、日付 → DatePicker、長い文 → Textarea'),
  Textarea: u('改行を含む文章', '1 行で済む値 → TextInput'),
  NumberInput: u('金額や数量など、計算に使う数値', '電話番号や郵便番号 → TextInput'),
  Select: u('5〜15 個ほどの候補から 1 つを選ぶ', '4 個以下 → RadioGroup、多い候補 → Combobox'),
  Combobox: u('多くの候補から、文字で絞り込んで 1 つを選ぶ', '候補が少ない → Select'),
  RadioGroup: u('2〜4 個の候補を見比べて 1 つを選ぶ', '候補が多い → Select、複数を選ぶ → Checkbox'),
  SegmentedControl: u('表示の形式など、2〜4 個をその場で切り替える', '内容の面を切り替える → Tabs'),
  Checkbox: u('複数を選ぶ、または保存時に反映される同意や設定', 'すぐに反映される設定 → Switch'),
  Switch: u('押した瞬間に反映されるオンとオフ', '保存ボタンで確定する項目 → Checkbox'),
  Slider: u('音量など、おおよその値を感覚で選ぶ', '正確な数値 → NumberInput'),
  TagInput: u('宛先やキーワードを、自由に複数入れる', '決まった候補から選ぶ → Checkbox'),
  DatePicker: u('日付を 1 つ入れる', '開始日と終了日の組 → DateRangePicker'),
  DateRangePicker: u('集計や休暇など、開始日から終了日までの期間を入れる', '日付が 1 つ → DatePicker'),
  TimeInput: u('勤怠や予約などの時刻を入れる', '「30 分間」のような長さ → NumberInput'),
  Calendar: u('空き状況など、日付を見比べながら選ぶ', '狭い入力欄 → DatePicker'),
  FileUpload: u('ファイルを受け取る'),
  PinInput: u('届いた確認コードを入れる', 'パスワード → TextInput'),
  FormSection: u('長いフォームを、意味のまとまりで区切る'),
  // 重ねて出す面
  Modal: u('今の作業を止めて、短い入力や判断を求める', '元の画面を見ながらの作業 → Drawer、結果の通知 → Toast'),
  Drawer: u('元の画面を見ながら、絞り込みや編集をする', '必ず答えてほしい確認 → ConfirmDialog'),
  ConfirmDialog: u('削除など、取り消せない操作の直前に確かめる', '取り消せる操作 → 確認せず Toast で知らせる'),
  Popover: u('ボタンのそばに、説明や短い入力を出す', '操作の一覧 → Menu、長い入力 → Drawer'),
  Tooltip: u('アイコンの名前など、なくても困らない短い補足', '必要な説明や操作 → 本文か Popover'),
  // 知らせる
  Toast: u('操作の結果を、作業を止めずに知らせる', '対処が必要なエラー → Alert、欄の誤り → 入力欄の error'),
  Alert: u('その場所に関わる状況と対処を、消えずに伝える', '画面全体へのお知らせ → Banner'),
  ErrorSummary: u('送信したときに 2 か所以上の誤りがあるとき、上部にまとめて各欄へのリンクを並べる', '誤りが 1 か所だけ → その欄へフォーカスを移す、通信の失敗など欄に関わらないもの → Alert'),
  Banner: u('メンテナンスなど、すべての画面に関わるお知らせ', '一部の内容への注意 → Alert'),
  EmptyState: u('一覧が空のときに、理由と次の操作を示す'),
  Spinner: u('短く、終わる時期が分からない待ち', '画面の形が分かる → Skeleton、進み具合が分かる → ProgressBar'),
  Skeleton: u('これから出る内容の形を、先に見せる', '1 秒もかからない読み込み → 何も出さない'),
  ProgressBar: u('進み具合が分かる処理', '手続きの段階 → Stepper'),
  // 見せる
  Badge: u('状態や件数を短く示す', '外せる条件や分類 → Tag'),
  Tag: u('分類や、外せる絞り込み条件'),
  Avatar: u('人物を示す'),
  Card: u('ひとまとまりの情報と操作を囲む', 'カードの中にカードを入れること'),
  Stat: u('大事な数値を 1 つずつ大きく示す', '多くの数値の比較 → DataTable'),
  DataTable: u('多くの行を、並べ替えや検索をしながら比べる', '金額の明細 → LedgerTable'),
  LedgerTable: u('見積や請求の、合計のある明細', '並べ替えや検索が要る → DataTable'),
  Sparkline: u('数値の横で、増減の形だけを見せる', '値や時期を読み取ってほしいとき → LineChart'),
  BarChart: u('項目どうしの量を比べる。積み上げて内訳を見せる', '時間に沿った変化で、点が多いとき → LineChart、1 つの値 → Stat'),
  LineChart: u('時間に沿った変化や、傾向の違いを見せる', '順番のない項目の比較 → BarChart、正確な値を引く → DataTable'),
  DescriptionList: u('1 件の内容を、項目名と値の組で示す', '複数件の比較 → DataTable'),
  Timeline: u('履歴など、出来事を時間の順に示す', 'これから進む手順 → Stepper'),
  TreeView: u('フォルダーなど、階層のある一覧'),
  Accordion: u('一部の人だけが読む内容をたたんでおく', '全員に必要な内容 → たたまず本文に置く'),
  Divider: u('まとまりの境目を示す', '余白だけで区切りが分かる場所'),
  Kbd: u('キーボードのキーを示す'),
  // 移動
  Tabs: u('同じ対象の内容を、同じ場所で切り替える', '順番のある手続き → Stepper、別のページ → SideNav'),
  Breadcrumb: u('3 階層以上の画面で、今の場所を示す'),
  Pagination: u('長い一覧をページで分ける'),
  Stepper: u('順番のある手続きの、今の段階を示す', '自由に行き来する内容 → Tabs'),
  SideNav: u('主な画面への案内を、いつも同じ場所に置く'),
  PageHeader: u('画面の題名と、画面全体への操作'),
  // 並びと余白
  Container: u('画面の一番外で、最大の幅と余白を決める', 'カードなど、画面の中のまとまり → Stack'),
  Stack: u('入力欄や段落など、縦に並べるものの間隔をそろえる', 'FormSection や Card の中身のように、部品が間隔を決めている所'),
  Inline: u('ボタンや短い項目を横に並べ、入りきらなければ折り返す', '1 つの対象への同格の操作 → ButtonGroup'),
  Grid: u('同じ重さのカードや数値を、幅に合わせた列に並べる', '行と列に意味がある情報 → DataTable'),
  // 対話
  ChatLog: u('会話を並べ、新しい内容に付いていく枠', '出来事の記録 → Timeline'),
  ChatMessage: u('会話の中の 1 つの発言。届いている途中、止めた、作れなかったも示す'),
  ChatComposer: u('会話の送信欄。止める操作と添付を備える', 'フォームの中の長い文章 → Textarea'),
  AiLabel: u('AI が作った内容に付け、根拠と注意を示す', '人が作った内容や、AI と関係のない分類 → Badge'),
  // 文字と書類
  Heading: u('見出し'),
  Text: u('見出し以外の文字。大きさ・色・太さを選ぶ', '記事などの長い HTML → Prose'),
  Prose: u('Markdown などから作った文章を、まとめて整える'),
  DocumentSheet: u('見積書や申請書など、印刷する紙面'),
  ApprovalStamps: u('稟議書などの承認欄'),
  ClauseList: u('規約や契約書の条文'),
};

/** 迷いやすい部品の組。説明は USAGE にあるので、ここでは問いと並びだけを決める。よく使う順に並べる。 */
export const CHOICES: ReadonlyArray<{ id: string; question: string; hint: string; components: readonly string[] }> = [
  { id: 'one', question: '1 つを選んでもらう', hint: '候補の数で決めます。少なければ、開かなくても見比べられる部品を選びます。', components: ['RadioGroup', 'SegmentedControl', 'Select', 'Combobox'] },
  { id: 'toggle', question: 'オンとオフを切り替えてもらう', hint: 'いつ反映されるかで決めます。', components: ['Switch', 'Checkbox'] },
  { id: 'action', question: '操作や移動の入口を置く', hint: '何かが変わるならボタン、場所が変わるならリンクです。', components: ['Button', 'IconButton', 'Menu', 'Link'] },
  { id: 'notify', question: '結果や状況を知らせる', hint: '消えても困らないか、画面のどこまで関わるかで決めます。', components: ['Toast', 'Alert', 'Banner', 'EmptyState'] },
  { id: 'overlay', question: '画面の上に重ねて出す', hint: '今の作業を止める必要があるかで決めます。止めるほど、使う回数を減らします。', components: ['Tooltip', 'Popover', 'Drawer', 'Modal', 'ConfirmDialog'] },
  { id: 'wait', question: '待ってもらう', hint: '進み具合と、出てくる内容の形が分かるかで決めます。', components: ['Spinner', 'Skeleton', 'ProgressBar'] },
  { id: 'switch', question: '内容を切り替える、順に進める', hint: '順番があるか、別の画面かで決めます。', components: ['Tabs', 'Stepper', 'SideNav', 'Accordion'] },
  { id: 'data', question: '情報を並べて見せる', hint: '1 件か複数件か、何のために見るかで決めます。', components: ['DataTable', 'LedgerTable', 'DescriptionList', 'Stat', 'Timeline'] },
  { id: 'chart', question: '数値の大きさや変化を見せる', hint: '何を読み取ってほしいかで決めます。1 つの値なら数値のまま見せます。グラフは、比べるか、変化を見るときに使います。', components: ['Stat', 'Sparkline', 'BarChart', 'LineChart', 'DataTable'] },
  { id: 'layout', question: '並べて、間隔をそろえる', hint: '縦か横か、列をそろえるかで決めます。間隔は、関連の強いものほど小さくします。', components: ['Stack', 'Inline', 'Grid', 'Container'] },
  { id: 'label', question: '状態や分類を添える', hint: '利用者が外せるかで決めます。', components: ['Badge', 'Tag'] },
];

/** Web Components 版で名前が違うもの。 */
const TAGS: Readonly<Record<string, string>> = { TextInput: 'tl-input', ProgressBar: 'tl-progress', IconButton: 'tl-button' };

/** `TextInput` → `tl-input` */
export const tagName = (component: string): string =>
  TAGS[component] ?? `tl-${component.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`;
