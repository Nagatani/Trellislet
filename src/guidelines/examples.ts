// src/docs から `npm run generate` で生成。直接編集しない。
/** 部品ごとの見本と操作方法。キーは React 版の名前。 */
export interface Example {
  summary: string;
  /** React 版の見本。 */
  react: string;
  /** 見本で、その部品のほかに読み込むもの。 */
  imports?: string[];
  /** Web Components 版の見本。 */
  element?: string;
  /** 要素ではなく関数で同じことをするときの書き方。 */
  elementCode?: string;
  /** キーボードの操作。 */
  keys?: Array<[key: string, action: string]>;
  /** props の説明。 */
  props: Record<string, string>;
}

export const EXAMPLES: Readonly<Record<string, Example>> = {
  "Button": {
    "summary": "操作を実行します。処理中は loading で二重送信を防げます。",
    "react": "<Button onClick={save}>保存する</Button>",
    "element": "<tl-button>保存する</tl-button>",
    "keys": [
      [
        "Enter / Space",
        "実行する"
      ]
    ],
    "props": {
      "variant": "見た目と重要度",
      "size": "大きさ",
      "children": "ラベル",
      "fullWidth": "幅いっぱいに広げる",
      "loading": "処理中の表示にする",
      "disabled": "操作できない状態にする",
      "pressed": "オンとオフを切り替えるボタンの、今の状態。aria-pressed とオンの見た目が付く。省略時の variant は outline になる",
      "leadingIcon / trailingIcon": "ラベルの前後に置くアイコン",
      "type": "既定は button。フォームの誤送信を防ぐ"
    }
  },
  "IconButton": {
    "summary": "アイコンだけのボタンです。読み上げ用の label が必須です。",
    "react": "<IconButton label=\"通知を開く\" icon={<BellIcon />} />",
    "imports": [
      "import { BellIcon } from './trellislet/components/lib/icons';"
    ],
    "element": "<tl-button icon-only aria-label=\"通知を開く\" variant=\"ghost\">\n  <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n    <path d=\"M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7ZM10 20.5h4\" />\n  </svg>\n</tl-button>",
    "keys": [
      [
        "Enter / Space",
        "実行する"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "読み上げ用の名前（必須）",
      "pressed": "切り替えボタンのオンの状態（secondary・outline・ghost）",
      "loading": "処理中の表示にする",
      "disabled": "操作できない状態にする",
      "icon": "表示するアイコン（必須）"
    }
  },
  "Badge": {
    "summary": "状態や件数を短く示します。",
    "react": "<Badge>稼働中</Badge>",
    "element": "<tl-badge>稼働中</tl-badge>",
    "props": {
      "variant": "意味",
      "appearance": "塗り方",
      "size": "大きさ",
      "children": "文字",
      "dot": "先頭に点を付ける"
    }
  },
  "Tag": {
    "summary": "分類や絞り込み条件を示します。onRemove を渡すと削除できます。",
    "react": "<Tag onRemove={() => remove(tag)}>デザイン</Tag>",
    "element": "<tl-tag removable>デザイン</tl-tag>",
    "keys": [
      [
        "Tab",
        "削除ボタンへ移動する"
      ],
      [
        "Enter / Space",
        "削除する"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "removable": "削除ボタンを付ける（実際の props は onRemove）",
      "disabled": "操作できない状態にする",
      "onRemove": "渡すと削除ボタンが付く",
      "icon": "先頭のアイコン"
    }
  },
  "Avatar": {
    "summary": "人物を画像かイニシャルで示します。画像が読めないときはイニシャルに切り替わります。",
    "react": "<Avatar name=\"佐藤 花子\" />",
    "element": "<tl-avatar name=\"佐藤 花子\"></tl-avatar>",
    "props": {
      "name": "名前。イニシャルと読み上げに使う",
      "src": "画像の URL",
      "variant": "形",
      "size": "大きさ",
      "status": "在席状況"
    }
  },
  "TextInput": {
    "summary": "ラベル・説明・エラーが結び付いた 1 行の入力欄です。",
    "react": "<TextInput\n  type=\"email\"\n  label=\"メールアドレス\"\n  description=\"通知の送り先になります\"\n  placeholder=\"name@example.com\"\n  clearable\n  onValueChange={setEmail}\n/>",
    "element": "<tl-input\n  name=\"email\"\n  type=\"email\"\n  label=\"メールアドレス\"\n  description=\"通知の送り先になります\"\n  placeholder=\"name@example.com\"\n  clearable\n></tl-input>",
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "placeholder": "入力例",
      "clearable": "消去ボタンを付ける",
      "loading": "処理中の表示にする",
      "leadingIcon": "左端のアイコン",
      "onValueChange": "値が変わったときに呼ばれる"
    }
  },
  "Textarea": {
    "summary": "入力に合わせて高さが伸びる入力欄です。maxRows を超えると内側でスクロールします。",
    "react": "<Textarea label=\"自己紹介\" maxLength={200} />",
    "element": "<tl-textarea\n  label=\"自己紹介\"\n  name=\"bio\"\n  placeholder=\"改行すると高さが伸びます\"\n  maxlength=\"200\"\n></tl-textarea>",
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "autoResize": "内容に合わせて高さを変える",
      "minRows": "最小の行数",
      "maxRows": "最大の行数",
      "showCount": "文字数を表示する",
      "maxLength": "最大の文字数"
    }
  },
  "Select": {
    "summary": "キーボードと文字入力で選べるドロップダウンです。候補は最前面に表示され、親要素に切り取られません。",
    "react": "const languages = [\n  { value: 'ja', label: '日本語' },\n  { value: 'en', label: 'English' },\n  { value: 'ko', label: '한국어', disabled: true },\n];\n\n<Select label=\"言語\" options={languages} onValueChange={setLanguage} />",
    "element": "<tl-select label=\"言語\" name=\"language\">\n  <option value=\"ja\">日本語</option>\n  <option value=\"en\">English</option>\n  <option value=\"fr\">Français</option>\n  <option value=\"ko\" disabled>한국어</option>\n</tl-select>",
    "keys": [
      [
        "↑ / ↓ / Enter / Space",
        "候補を開く、移動する、決定する"
      ],
      [
        "Home / End",
        "先頭・末尾の候補へ"
      ],
      [
        "文字キー",
        "その文字で始まる候補へ"
      ],
      [
        "Esc",
        "値を変えずに閉じる"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "placeholder": "未選択のときの文字",
      "loading": "処理中の表示にする",
      "options": "value / label / description / icon / disabled",
      "value / defaultValue": "選択中の値（制御・非制御）",
      "onValueChange": "選択が変わったときに呼ばれる",
      "name": "渡すとフォームに値を載せる"
    }
  },
  "Checkbox": {
    "summary": "複数の項目を個別に選びます。一部だけ選択された状態も表せます。",
    "react": "<Checkbox label=\"利用規約に同意する\" onCheckedChange={setAgreed} />",
    "element": "<tl-checkbox name=\"agree\">利用規約に同意する</tl-checkbox>",
    "keys": [
      [
        "Space",
        "切り替える"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "ラベル",
      "description": "補足の説明",
      "error": "エラー文",
      "defaultChecked": "最初からオンにする",
      "indeterminate": "一部選択の状態にする",
      "disabled": "操作できない状態にする",
      "onCheckedChange": "切り替わったときに呼ばれる"
    }
  },
  "Switch": {
    "summary": "設定のオンとオフをその場で切り替えます。",
    "react": "<Switch label=\"メールで通知する\" defaultChecked onCheckedChange={setNotify} />",
    "element": "<tl-switch name=\"notify\" checked>メールで通知する</tl-switch>",
    "keys": [
      [
        "Space",
        "切り替える"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "ラベル",
      "description": "補足の説明",
      "loading": "処理中の表示にする",
      "disabled": "操作できない状態にする",
      "checked / defaultChecked": "状態（制御・非制御）",
      "onCheckedChange": "切り替わったときに呼ばれる"
    }
  },
  "RadioGroup": {
    "summary": "少数の候補からひとつを選びます。候補が多いときは Select を使います。",
    "react": "const plans = [\n  { value: 'free', label: 'フリー', description: '個人での試用' },\n  { value: 'team', label: 'チーム', description: '10 人まで' },\n];\n\n<RadioGroup label=\"プラン\" options={plans} defaultValue=\"team\" />",
    "element": "<tl-radio-group label=\"プラン\" name=\"plan\" value=\"team\">\n  <option value=\"free\" data-description=\"個人での試用\">フリー</option>\n  <option value=\"team\" data-description=\"10 人まで\">チーム</option>\n  <option value=\"org\" data-description=\"人数の上限なし\">組織</option>\n</tl-radio-group>",
    "keys": [
      [
        "↑ ↓ ← →",
        "選択を移動する"
      ],
      [
        "Tab",
        "グループを抜ける"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "orientation": "並べる向き",
      "label": "見出し",
      "description": "補足の説明",
      "error": "エラー文",
      "disabled": "操作できない状態にする",
      "options": "value / label / description / disabled",
      "onValueChange": "選択が変わったときに呼ばれる"
    }
  },
  "Slider": {
    "summary": "おおよその数値を範囲から選びます。",
    "react": "<Slider\n  label=\"音量\"\n  defaultValue={70}\n  resetValue={50}\n  formatValue={(value) => `${value}%`}\n/>",
    "element": "<tl-slider name=\"volume\" label=\"音量\" value=\"70\" reset-value=\"50\" unit=\"%\"></tl-slider>",
    "keys": [
      [
        "← → ↑ ↓",
        "1 刻みずつ動かす"
      ],
      [
        "Page Up / Page Down",
        "大きく動かす"
      ],
      [
        "Home / End",
        "最小・最大にする"
      ],
      [
        "ダブルクリック",
        "基準値に戻す（resetValue があるとき）"
      ]
    ],
    "props": {
      "variant": "塗りの色",
      "size": "大きさ",
      "label": "ラベル",
      "min": "最小値",
      "max": "最大値",
      "step": "刻み",
      "disabled": "操作できない状態にする",
      "resetValue": "基準にする値。この値に戻すボタンが付く",
      "resetLabel": "戻すボタンの読み上げ用の名前。既定は「基準値に戻す」",
      "formatValue": "表示と読み上げの書式",
      "onValueChange": "値が変わったときに呼ばれる"
    }
  },
  "Modal": {
    "summary": "画面を覆って確認や入力を求めます。取り消せない操作には alert を使います。",
    "react": "const [open, setOpen] = useState(false);\n\n<Modal\n  open={open}\n  onClose={() => setOpen(false)}\n  title=\"プロジェクトを削除しますか？\"\n  description=\"この操作は元に戻せません。\"\n  footer={<Button variant=\"danger\" onClick={remove}>削除する</Button>}\n/>",
    "element": "<tl-button variant=\"outline\" onclick=\"document.querySelector('#confirm').show()\">\n  モーダルを開く\n</tl-button>\n\n<tl-modal id=\"confirm\" heading=\"プロジェクトを削除しますか？\" description=\"この操作は元に戻せません。\">\n  <tl-button slot=\"footer\" variant=\"outline\" data-tl-close>キャンセル</tl-button>\n  <tl-button slot=\"footer\" variant=\"danger\" data-tl-close>削除する</tl-button>\n</tl-modal>",
    "keys": [
      [
        "Tab / Shift + Tab",
        "内側の要素だけを循環する"
      ],
      [
        "Esc",
        "閉じて、開く前の要素にフォーカスを戻す"
      ]
    ],
    "props": {
      "variant": "alert は背面クリックで閉じない",
      "size": "大きさ",
      "title": "見出し",
      "description": "補足の説明",
      "open / onClose": "開閉の状態と、閉じる要求の受け口（必須）",
      "footer": "下端に固定される操作",
      "initialFocusRef": "開いたときにフォーカスする要素",
      "closeOnOverlayClick / closeOnEscape": "閉じ方の制限"
    }
  },
  "Drawer": {
    "summary": "画面の端から出る補助的な面です。元の画面を見ながら絞り込みや編集ができます。",
    "react": "const [open, setOpen] = useState(false);\n\n<Drawer open={open} onClose={() => setOpen(false)} title=\"絞り込み\">\n  <Checkbox label=\"完了したものを含める\" />\n</Drawer>",
    "element": "<tl-button variant=\"outline\" onclick=\"document.querySelector('#filter').show()\">\n  ドロワーを開く\n</tl-button>\n\n<tl-drawer id=\"filter\" heading=\"絞り込み\">\n  <tl-checkbox>完了したものを含める</tl-checkbox>\n  <tl-button slot=\"footer\" data-tl-close>適用する</tl-button>\n</tl-drawer>",
    "keys": [
      [
        "Tab / Shift + Tab",
        "内側の要素だけを循環する"
      ],
      [
        "Esc",
        "閉じて、開く前の要素にフォーカスを戻す"
      ]
    ],
    "props": {
      "side": "出てくる向き",
      "size": "大きさ",
      "title": "見出し",
      "description": "補足の説明",
      "open / onClose": "開閉の状態と、閉じる要求の受け口（必須）",
      "footer": "下端に固定される操作"
    }
  },
  "Toast": {
    "summary": "操作の結果を画面の隅に積み重ねて知らせます。ポインタを乗せている間は消えません。",
    "react": "// アプリの根元で一度だけ囲む\n<ToastProvider><App /></ToastProvider>\n\n// 使う側\nconst { toast } = useToast();\n\ntoast({\n  title: \"下書きを削除しました\",\n  description: \"30 日間はごみ箱に残ります。\",\n  variant: 'neutral',\n  action: { label: '元に戻す', onClick: undo },\n});",
    "imports": [
      "import { ToastProvider, useToast } from './trellislet/components/Toast';"
    ],
    "element": "<tl-button variant=\"outline\" onclick=\"document.querySelector('tl-toast').toast({\n  title: '下書きを削除しました',\n  description: '30 日間はごみ箱に残ります。',\n  variant: 'neutral',\n  action: { label: '元に戻す' },\n})\">\n  通知を出す\n</tl-button>\n\n<tl-toast></tl-toast>",
    "keys": [
      [
        "Tab",
        "通知の中の操作へ移動する"
      ],
      [
        "Esc",
        "フォーカス中の通知を閉じる"
      ]
    ],
    "props": {
      "variant": "意味",
      "title": "見出し",
      "description": "補足の説明",
      "position": "出す場所（ToastProvider）",
      "size": "大きさ（ToastProvider）",
      "toast(options)": "通知を出して id を返す。同じ id で呼ぶと置き換わる",
      "dismiss(id)": "通知を消す",
      "duration": "消えるまでのミリ秒。0 で自動では消えない",
      "action": "「元に戻す」などの操作",
      "icon": "アイコンの差し替え。省略時は variant に応じたもの",
      "loading": "進行中の表示。自動では消えない",
      "onClose": "閉じるボタン（button）、Esc（escape）、時間切れ（timeout）で消えるときに呼ばれる",
      "limit": "同時に表示する件数（ToastProvider）"
    }
  },
  "Tooltip": {
    "summary": "ポインタを乗せたときや、キーボードでフォーカスしたときに短い補足を出します。",
    "react": "<Tooltip content=\"30 日後に完全に削除されます\">\n  <Button variant=\"outline\">ごみ箱へ移動</Button>\n</Tooltip>",
    "element": "<tl-tooltip content=\"30 日後に完全に削除されます\">\n  <tl-button variant=\"outline\">ごみ箱へ移動</tl-button>\n</tl-tooltip>",
    "keys": [
      [
        "Tab",
        "フォーカスすると表示する"
      ],
      [
        "Esc",
        "フォーカスを保ったまま消す"
      ]
    ],
    "props": {
      "placement": "出す向き。入らなければ反転する",
      "variant": "見た目",
      "size": "大きさ",
      "content": "補足の文",
      "delay": "表示するまでのミリ秒",
      "disabled": "操作できない状態にする",
      "children": "フォーカスできる要素をひとつ（必須）"
    }
  },
  "Alert": {
    "summary": "ページの中で、状況や対処を伝えます。",
    "react": "<Alert title=\"メンテナンスのお知らせ\" onClose={dismiss}>\n  1 月 10 日 2:00〜4:00 は保存ができません。\n</Alert>",
    "element": "<tl-alert heading=\"メンテナンスのお知らせ\" closable>\n  1 月 10 日 2:00〜4:00 は保存ができません。\n</tl-alert>",
    "props": {
      "variant": "意味",
      "appearance": "塗り方",
      "size": "大きさ",
      "title": "見出し",
      "body": "本文（children）",
      "closable": "閉じるボタンを付ける（React では onClose）",
      "action": "右端に置く操作",
      "onClose": "渡すと閉じるボタンが付く"
    }
  },
  "Skeleton": {
    "summary": "読み込み中に、これから出る内容の形を示します。",
    "react": "<Skeleton lines={3} />",
    "element": "<tl-skeleton lines=\"3\"></tl-skeleton>",
    "props": {
      "variant": "形",
      "size": "大きさ",
      "lines": "行数（text のとき）",
      "width / height": "寸法を直接指定する"
    }
  },
  "ProgressBar": {
    "summary": "処理の進み具合を示します。value を省くと、終わりの分からない表示になります。",
    "react": "<ProgressBar label=\"アップロード\" value={64} showValue />",
    "element": "<tl-progress label=\"アップロード\" value=\"64\" show-value></tl-progress>",
    "props": {
      "variant": "色",
      "size": "大きさ",
      "label": "ラベル",
      "value": "現在の値",
      "indeterminate": "終わりが分からない状態（実際は value を省く）",
      "showValue": "割合を表示する",
      "max": "最大値。既定は 100",
      "formatValue": "表示と読み上げの書式"
    }
  },
  "Tabs": {
    "summary": "同じ場所に置いた内容を切り替えます。選択中の印が滑らかに動きます。",
    "react": "const items = [\n  { value: 'profile', label: 'プロフィール', content: <Profile /> },\n  { value: 'security', label: 'セキュリティ', content: <Security /> },\n  { value: 'audit', label: '監査ログ', disabled: true },\n];\n\n<Tabs label=\"アカウント\" items={items} />",
    "element": "<tl-tabs label=\"アカウント\">\n  <tl-tab-panel value=\"profile\" label=\"プロフィール\">表示名と自己紹介を編集します。</tl-tab-panel>\n  <tl-tab-panel value=\"security\" label=\"セキュリティ\">\n    パスワードと 2 段階認証を管理します。\n  </tl-tab-panel>\n  <tl-tab-panel value=\"billing\" label=\"請求\">支払い方法と領収書を確認します。</tl-tab-panel>\n  <tl-tab-panel value=\"audit\" label=\"監査ログ\" disabled></tl-tab-panel>\n</tl-tabs>",
    "keys": [
      [
        "← / →",
        "前後のタブへ（縦置きでは ↑ / ↓）"
      ],
      [
        "Home / End",
        "先頭・末尾のタブへ"
      ],
      [
        "Tab",
        "パネルへ移動する"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "orientation": "並べる向き",
      "label": "タブ全体の読み上げ名",
      "items": "value / label / icon / disabled / content",
      "value / defaultValue": "選択中のタブ（制御・非制御）",
      "onValueChange": "切り替わったときに呼ばれる"
    }
  },
  "Accordion": {
    "summary": "見出しを押して中身を開閉します。",
    "react": "const items = [\n  { value: 'shipping', title: '送料はかかりますか', content: '全国一律 500 円です。' },\n  { value: 'return', title: '返品できますか', content: '到着から 14 日以内なら可能です。' },\n];\n\n<Accordion items={items} defaultValue={['shipping']} />",
    "element": "<tl-accordion>\n  <tl-accordion-item value=\"shipping\" heading=\"送料はかかりますか\" open>\n    全国一律 500 円です。5,000 円以上の注文では無料になります。\n  </tl-accordion-item>\n  <tl-accordion-item value=\"return\" heading=\"返品できますか\">\n    到着から 14 日以内なら、未使用の商品を返品できます。\n  </tl-accordion-item>\n  <tl-accordion-item value=\"gift\" heading=\"ギフト包装はありますか\">\n    注文画面で「ギフト包装」を選んでください。\n  </tl-accordion-item>\n</tl-accordion>",
    "keys": [
      [
        "Enter / Space",
        "開閉する"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "multiple": "複数を同時に開けるようにする",
      "items": "value / title / content / disabled",
      "value / defaultValue": "開いている項目（制御・非制御）",
      "headingLevel": "見出しの階層。ページの構造に合わせる"
    }
  },
  "Card": {
    "summary": "ひとまとまりの情報と操作を囲みます。",
    "react": "<Card\n  title=\"今月の利用量\"\n  description=\"12 月 1 日からの合計\"\n  footer={<Button size=\"sm\" variant=\"outline\">明細を見る</Button>}\n>\n  上限の 64% を使いました。\n</Card>",
    "element": "<tl-card heading=\"今月の利用量\" description=\"12 月 1 日からの合計\">\n  上限の 64% を使いました。\n  <tl-button slot=\"footer\" size=\"sm\" variant=\"outline\">明細を見る</tl-button>\n</tl-card>",
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "title": "見出し",
      "description": "補足の説明",
      "loading": "処理中の表示にする",
      "action": "見出しの右側に置く操作",
      "footer": "下端に置く操作や補足",
      "headingLevel": "見出しの階層"
    }
  },
  "DataTable": {
    "summary": "並べ替え・検索・ページ分けを備えた表です。",
    "react": "const columns: DataTableColumn<Member>[] = [\n  { key: 'name', header: '名前', sortable: true },\n  { key: 'tasks', header: 'タスク', sortable: true, align: 'end' },\n];\n\n<DataTable\n  caption=\"メンバー\"\n  columns={columns}\n  rows={members}\n  rowKey={(row) => row.id}\n  searchable\n  pageSize={5}\n/>",
    "imports": [
      "import { DataTable, type DataTableColumn } from './trellislet/components/DataTable';"
    ],
    "element": "<tl-data-table\n  caption=\"メンバー\"\n  searchable\n  page-size=\"5\"\n  columns='[\n    {\"key\":\"name\",\"header\":\"名前\",\"sortable\":true},\n    {\"key\":\"role\",\"header\":\"権限\",\"sortable\":true},\n    {\"key\":\"tasks\",\"header\":\"タスク\",\"sortable\":true,\"align\":\"end\"},\n    {\"key\":\"joined\",\"header\":\"参加日\",\"sortable\":true,\"nowrap\":true}\n  ]'\n  rows='[\n    {\"id\":1,\"name\":\"佐藤 花子\",\"role\":\"管理者\",\"tasks\":42,\"joined\":\"2023-04-01\"},\n    {\"id\":2,\"name\":\"鈴木 一郎\",\"role\":\"編集者\",\"tasks\":17,\"joined\":\"2024-01-15\"},\n    {\"id\":3,\"name\":\"Ada Lovelace\",\"role\":\"編集者\",\"tasks\":98,\"joined\":\"2022-11-30\"},\n    {\"id\":4,\"name\":\"高橋 健\",\"role\":\"閲覧者\",\"tasks\":3,\"joined\":\"2025-06-10\"},\n    {\"id\":5,\"name\":\"田中 美咲\",\"role\":\"編集者\",\"tasks\":56,\"joined\":\"2023-09-22\"},\n    {\"id\":6,\"name\":\"Alan Turing\",\"role\":\"管理者\",\"tasks\":71,\"joined\":\"2022-08-08\"},\n    {\"id\":7,\"name\":\"伊藤 翼\",\"role\":\"閲覧者\",\"tasks\":0,\"joined\":\"2025-12-01\"},\n    {\"id\":8,\"name\":\"渡辺 直美\",\"role\":\"編集者\",\"tasks\":28,\"joined\":\"2024-07-19\"}\n  ]'\n></tl-data-table>",
    "keys": [
      [
        "Tab",
        "検索欄 → 表 → 見出しのボタン → ページ送りと進む"
      ],
      [
        "Enter / Space",
        "昇順 → 降順 → 元の並びを切り替える"
      ],
      [
        "← / →",
        "表にフォーカスがあるとき横にスクロールする"
      ]
    ],
    "props": {
      "variant": "行の見た目",
      "size": "大きさ",
      "searchable": "検索欄を付ける",
      "pageSize": "1 ページの行数。0 で分けない（1,000 行までを目安にする）",
      "loading": "処理中の表示にする",
      "selection": "選んだ行のキーと、選んだ行への操作。見出しのチェックボックスはこのページだけを選び、続けて全件を選べる",
      "columnVisibility": "隠している列の key。先頭の列と required の列は隠せない",
      "maxHeight": "高さの上限。超えると表の中で動き、見出しが残る",
      "stickyFirstColumn": "横に動かしても先頭の列を残す",
      "columns": "key / header / value / render / sortable / align / width / nowrap / required",
      "rows / rowKey": "行のデータと、行を見分けるキー（必須）",
      "caption": "表の読み上げ名（必須）",
      "defaultSort": "最初の並び順",
      "onSortChange / onPageChange": "並べ替えとページ移動の通知",
      "server": "検索・並べ替え・ページ分けを外で行う。rows には今のページの行だけを渡す",
      "icons": "検索と並べ替えのアイコンの差し替え"
    }
  },
  "Pagination": {
    "summary": "ページ番号で移動します。ボタンの数が一定なので、続けて押しても位置がずれません。",
    "react": "const [page, setPage] = useState(1);\n\n<Pagination page={page} pageCount={12} onPageChange={setPage} />",
    "element": "<tl-pagination page=\"1\" page-count=\"12\"></tl-pagination>",
    "keys": [
      [
        "Tab",
        "各ページへ移動する"
      ],
      [
        "Enter / Space",
        "そのページを開く"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "pageCount": "全ページ数",
      "siblings": "現在のページの両隣に出す数",
      "disabled": "操作できない状態にする",
      "page / defaultPage": "1 から始まるページ番号（制御・非制御）",
      "onPageChange": "ページが変わったときに呼ばれる"
    }
  },
  "CommandPalette": {
    "summary": "⌘K / Ctrl+K で開き、文字を打って操作を実行します。このサイトの検索にも使っています。",
    "react": "const [open, setOpen] = useState(false);\n\nconst commands = [\n  { id: 'settings', label: '設定を開く', group: '移動', onSelect: openSettings },\n];\n\n<CommandPalette open={open} onOpenChange={setOpen} commands={commands} />",
    "element": "<tl-button variant=\"outline\" onclick=\"document.querySelector('tl-command-palette').show()\">\n  コマンドを検索\n</tl-button>\n\n<!-- このサイトが ⌘K を使っているため、例では no-hotkey を付けている -->\n<tl-command-palette\n  no-hotkey\n  commands='[\n    {\"id\":\"new\",\"label\":\"新しいファイル\",\"group\":\"ファイル\",\"hint\":\"N\",\"keywords\":\"new\"},\n    {\"id\":\"trash\",\"label\":\"ごみ箱を開く\",\"group\":\"ファイル\",\"keywords\":\"trash\"},\n    {\"id\":\"settings\",\"label\":\"設定を開く\",\"group\":\"移動\",\"hint\":\",\",\"keywords\":\"settings\"}\n  ]'\n></tl-command-palette>",
    "keys": [
      [
        "⌘K / Ctrl+K",
        "開閉する"
      ],
      [
        "↑ / ↓",
        "候補を移動する"
      ],
      [
        "Enter",
        "実行する"
      ],
      [
        "Esc",
        "閉じる"
      ]
    ],
    "props": {
      "size": "大きさ",
      "placeholder": "入力欄の文字",
      "empty": "該当なしの文",
      "loading": "処理中の表示にする",
      "commands": "id / label / group / icon / hint / keywords / onSelect",
      "open / onOpenChange": "開閉の状態（必須）",
      "hotkey": "⌘K / Ctrl+K で開閉する。既定は true"
    }
  },
  "ButtonGroup": {
    "summary": "関連するボタンを、すき間なくつなげて見せます。",
    "react": "<ButtonGroup label=\"書類の操作\">\n  <Button variant=\"outline\">編集</Button>\n  <Button variant=\"outline\">複製</Button>\n</ButtonGroup>",
    "element": "<tl-button-group label=\"書類の操作\">\n  <tl-button variant=\"outline\">編集</tl-button>\n  <tl-button variant=\"outline\">複製</tl-button>\n  <tl-button variant=\"outline\">印刷</tl-button>\n</tl-button-group>",
    "props": {
      "orientation": "並べる向き",
      "attached": "すき間なくつなげる",
      "label": "まとまりの読み上げ名（必須）"
    }
  },
  "Menu": {
    "summary": "ボタンから開く操作の一覧です。",
    "react": "const items = [\n  { id: 'copy', label: '複製' },\n  { id: 'delete', label: '削除', danger: true, separated: true },\n];\n\n<Menu label=\"操作\" items={items} onSelect={run} />",
    "element": "<tl-menu\n  label=\"操作\"\n  items='[\n    {\"id\":\"copy\",\"label\":\"複製\",\"hint\":\"⌘D\"},\n    {\"id\":\"download\",\"label\":\"PDF で保存\"},\n    {\"id\":\"share\",\"label\":\"共有（権限がありません）\",\"disabled\":true},\n    {\"id\":\"delete\",\"label\":\"削除\",\"danger\":true,\"separated\":true}\n  ]'\n></tl-menu>",
    "keys": [
      [
        "↑ / ↓",
        "項目を移動する。閉じているときは開く"
      ],
      [
        "文字",
        "その文字で始まる項目へ移動する"
      ],
      [
        "Enter / Space",
        "実行する"
      ],
      [
        "Esc",
        "閉じる"
      ]
    ],
    "props": {
      "variant": "ボタンの見た目",
      "size": "大きさ",
      "label": "ボタンの文字",
      "disabled": "操作できない状態にする",
      "items": "id / label / icon / hint / danger / disabled / separated / onSelect（必須）",
      "onSelect": "選んだ項目の id",
      "iconOnly / leadingIcon": "アイコンだけのボタンにする"
    }
  },
  "Link": {
    "summary": "文中や一覧のリンクです。外部リンクには印と読み上げの補足が付きます。",
    "react": "<Link href=\"/terms\">利用規約を読む</Link>",
    "element": "<tl-link href=\"#/components/link\">利用規約を読む</tl-link>",
    "props": {
      "variant": "見た目",
      "children": "文字",
      "external": "新しいタブで開く"
    }
  },
  "Kbd": {
    "summary": "キーボードのキーを示します。",
    "react": "<Kbd keys={['Ctrl', 'Shift', 'P']} />",
    "element": "<tl-kbd keys=\"Ctrl+Shift+P\"></tl-kbd>",
    "props": {
      "size": "大きさ",
      "keys": "「+」でつないだキー（React では配列）"
    }
  },
  "Divider": {
    "summary": "内容を区切ります。二重罫や、文字を挟む形も選べます。",
    "react": "<Divider>または</Divider>",
    "element": "<tl-divider style=\"width: 20rem\">または</tl-divider>",
    "props": {
      "variant": "線の種類",
      "align": "文字の位置",
      "children": "線の途中の文字",
      "orientation": "線の向き"
    }
  },
  "IconSetProvider": {
    "summary": "内側の部品が使うアイコンをまとめて差し替えます。Glyphlet の 6 セットを同梱しています。Web Components では setIcons() を呼びます。",
    "react": "import { retroIcons } from './trellislet/components/icon-sets/retro';\n\n<IconSetProvider icons={retroIcons}><App /></IconSetProvider>",
    "elementCode": "import { setIcons } from './trellislet/web-components/tl-base';\nimport { retroIcons } from './trellislet/web-components/icon-sets/retro';\n\nsetIcons(retroIcons); // 表示中の要素にも、あとから増えた要素にも効く",
    "props": {
      "icons": "IconSet（名前と SVG 部品の対応）。省いた名前は標準の線画のまま"
    }
  },
  "LocaleProvider": {
    "summary": "内側の部品の既定の言葉と、日付・数の書式をまとめて切り替えます。日本語と英語を同梱しています。Web Components では setLocale() を呼びます。",
    "react": "import { en, LocaleProvider } from './trellislet/components/LocaleProvider';\n\n<LocaleProvider locale={en}><App /></LocaleProvider>",
    "elementCode": "import { setLocale } from './trellislet/web-components/tl-base';\nimport { en } from './trellislet/web-components/lib/en';\n\nsetLocale(en); // 表示中の要素にも、あとから増えた要素にも効く",
    "props": {
      "locale": "`en` か、{ lang, phrases }。省くと日本語"
    }
  },
  "Heading": {
    "summary": "見出しです。階層と大きさを別々に決められ、7 種の飾りから選べます。theme はテーマごとに形が変わります。",
    "react": "<Heading decoration=\"theme\">夏季休業のお知らせ</Heading>",
    "element": "<tl-heading decoration=\"theme\">夏季休業のお知らせ</tl-heading>",
    "props": {
      "children": "見出しの文字",
      "decoration": "飾り",
      "level": "階層。h1〜h6 になる",
      "size": "文字の大きさ。省略時は階層で決まる",
      "align": "揃え",
      "eyebrow": "上に添える短い文字"
    }
  },
  "Text": {
    "summary": "見出し以外の文字です。大きさ、色、太さに加えて、マーカーや圏点などの飾りを付けられます。",
    "react": "<Text>提出の締め切りは 4 月 30 日です。</Text>",
    "element": "<tl-text>提出の締め切りは 4 月 30 日です。</tl-text>",
    "props": {
      "children": "文字",
      "decoration": "飾り。dots は圏点",
      "size": "文字の大きさ。省略時は本文の大きさ",
      "tone": "文字の色",
      "weight": "太さ",
      "font": "書体",
      "align": "揃え",
      "tabular": "数字の幅をそろえる",
      "lines": "省略するまでの行数。0 なら省略しない",
      "as": "描画する要素。文中では span など（Web Components では inline 属性）"
    }
  },
  "Stack": {
    "summary": "縦に並べて、間隔をそろえます。関連の強いものは小さい番号、まとまりの間は大きい番号にします。",
    "react": "<Stack>\n  <TextInput label=\"件名\" />\n  <Textarea label=\"理由\" />\n</Stack>",
    "element": "<tl-stack>\n  <tl-card size=\"sm\">下書き</tl-card>\n  <tl-card size=\"sm\">確認中</tl-card>\n  <tl-card size=\"sm\">承認済み</tl-card>\n</tl-stack>",
    "props": {
      "gap": "間隔。--tl-space-1〜6 の番号",
      "align": "横の位置",
      "as": "出力する要素。項目の並びなら ul にして、中に li を置く"
    }
  },
  "Inline": {
    "summary": "横に並べます。入りきらない分は、次の行へ折り返します。",
    "react": "<Inline>\n  <Button>申請する</Button>\n  <Button variant=\"outline\">入力に戻る</Button>\n</Inline>",
    "element": "<tl-inline>\n  <tl-button>申請する</tl-button>\n  <tl-button variant=\"outline\">入力に戻る</tl-button>\n  <tl-text>提出の締め切りは 4 月 30 日です。</tl-text>\n</tl-inline>",
    "props": {
      "gap": "間隔。--tl-space-1〜6 の番号",
      "align": "縦の位置",
      "justify": "横の位置",
      "as": "出力する要素。項目の並びなら ul にして、中に li を置く"
    }
  },
  "Grid": {
    "summary": "同じ幅の列に並べます。列の数は、置いた場所の幅に合わせて変わります。",
    "react": "<Grid column=\"sm\">\n  <Stat label=\"売上\" value=\"128\" unit=\"万円\" />\n  <Stat label=\"注文\" value=\"312\" unit=\"件\" />\n</Grid>",
    "element": "<tl-grid column=\"sm\">\n  <tl-stat label=\"売上\" value=\"128\" unit=\"万円\"></tl-stat>\n  <tl-stat label=\"注文\" value=\"312\" unit=\"件\"></tl-stat>\n  <tl-stat label=\"返品\" value=\"4\" unit=\"件\"></tl-stat>\n</tl-grid>",
    "props": {
      "column": "1 列の最小の幅。aside は、主な内容と添える内容の 2 列",
      "gap": "間隔。--tl-space-1〜6 の番号",
      "align": "縦の位置",
      "as": "出力する要素。項目の並びなら ul にして、中に li を置く"
    }
  },
  "Container": {
    "summary": "読みやすい最大幅と余白を決め、中のまとまりを縦に並べます。1 つの画面の一番外に 1 つ置きます。",
    "react": "<Container as=\"main\" size=\"md\">\n  <PageHeader title=\"設定\" />\n  <Card>…</Card>\n</Container>",
    "element": "<tl-container size=\"sm\">\n  <tl-page-header heading=\"設定\" heading-level=\"2\"></tl-page-header>\n  <tl-card>通知の設定</tl-card>\n  <tl-card>アカウント</tl-card>\n</tl-container>",
    "props": {
      "size": "最大の幅（26rem・48rem・72rem）",
      "gap": "まとまりの間隔。--tl-space-1〜6 の番号",
      "flush": "上下の余白をなくす",
      "as": "出力する要素。画面の主な内容なら main"
    }
  },
  "Prose": {
    "summary": "記事や規約など、素の HTML をまとめて整えます。Markdown から作った HTML にもそのまま使えます。",
    "react": "<Prose>\n  <h2>活版印刷のはじまり</h2>\n  <p>金属の<mark>活字を組んで刷る</mark>方法は、15 世紀に広まりました。文字の大きさは<em>号数</em>で呼ばれ、<a href=\"#/components/prose\">今の組版</a>にも名残があります。</p>\n  <h3>用語</h3>\n  <ul>\n    <li><strong>字送り</strong>：隣の文字までの距離</li>\n    <li><ruby>行間<rt>ぎょうかん</rt></ruby>：行と行のあいだ</li>\n  </ul>\n  <blockquote><p>読みやすさは、余白で決まる。</p></blockquote>\n  <table>\n    <thead><tr><th>号数</th><th>ポイント</th></tr></thead>\n    <tbody><tr><td>五号</td><td>10.5</td></tr><tr><td>四号</td><td>13.75</td></tr></tbody>\n  </table>\n  <p>CSS では <code>line-height</code> で指定します。</p>\n</Prose>",
    "element": "<tl-prose>\n  <h2>活版印刷のはじまり</h2>\n  <p>金属の<mark>活字を組んで刷る</mark>方法は、15 世紀に広まりました。文字の大きさは<em>号数</em>で呼ばれ、<a href=\"#/components/prose\">今の組版</a>にも名残があります。</p>\n  <h3>用語</h3>\n  <ul>\n    <li><strong>字送り</strong>：隣の文字までの距離</li>\n    <li><ruby>行間<rt>ぎょうかん</rt></ruby>：行と行のあいだ</li>\n  </ul>\n  <blockquote><p>読みやすさは、余白で決まる。</p></blockquote>\n  <table>\n    <thead><tr><th>号数</th><th>ポイント</th></tr></thead>\n    <tbody><tr><td>五号</td><td>10.5</td></tr><tr><td>四号</td><td>13.75</td></tr></tbody>\n  </table>\n  <p>CSS では <code>line-height</code> で指定します。</p>\n</tl-prose>",
    "props": {
      "size": "大きさ",
      "headings": "h2 と h3 の飾り。theme はテーマごとに形が変わる",
      "indent": "段落の頭を 1 字下げる",
      "dropCap": "最初の 1 文字を大きくする",
      "wide": "幅いっぱいに広げる"
    }
  },
  "NumberInput": {
    "summary": "金額や数量の欄です。全角の数字も受け付け、3 桁ごとに区切ります。",
    "react": "const [amount, setAmount] = useState(148000);\n\n<NumberInput\n  label=\"申請金額\"\n  value={amount}\n  onValueChange={setAmount}\n  min={0}\n  unit=\"円\"\n  step={1000}\n/>",
    "element": "<tl-number-input\n  label=\"申請金額\"\n  name=\"amount\"\n  value=\"148000\"\n  min=\"0\"\n  step=\"1000\"\n  unit=\"円\"\n></tl-number-input>",
    "keys": [
      [
        "↑ / ↓",
        "刻みの分だけ増減する"
      ],
      [
        "Page Up / Down",
        "刻みの 10 倍だけ増減する"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "unit": "単位",
      "step": "刻み",
      "stepper": "増減のボタンを付ける",
      "grouping": "3 桁ごとに区切る",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "min / max": "範囲。確定時に収める"
    }
  },
  "Combobox": {
    "summary": "文字を打って候補を絞り込みます。ひらがなとカタカナ、全角と半角を区別しません。",
    "react": "const options = [\n  { value: 'general', label: '総務部', keywords: 'そうむぶ' },\n  { value: 'accounting', label: '経理部', keywords: 'けいりぶ' },\n];\n\n<Combobox label=\"担当部署\" options={options} />",
    "element": "<tl-combobox label=\"担当部署\" name=\"department\" placeholder=\"部署名で検索\">\n  <option value=\"general\" data-keywords=\"そうむぶ\">総務部</option>\n  <option value=\"accounting\" data-keywords=\"けいりぶ\">経理部</option>\n  <option value=\"sales1\" data-keywords=\"えいぎょう\">営業第一部</option>\n  <option value=\"sales2\" data-keywords=\"えいぎょう\">営業第二部</option>\n  <option value=\"legal\" data-keywords=\"ほうむぶ\">法務部</option>\n</tl-combobox>",
    "keys": [
      [
        "↑ / ↓",
        "候補を移動する"
      ],
      [
        "Enter",
        "決める"
      ],
      [
        "Esc",
        "閉じて元の値に戻す"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "placeholder": "空のときの文",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "options": "value / label / description / keywords / disabled（必須）"
    }
  },
  "TagInput": {
    "summary": "宛先やキーワードを、Enter か読点で区切って複数入れます。",
    "react": "<TagInput label=\"キーワード\" defaultValue={['契約', '更新']} />",
    "element": "<tl-tag-input\n  label=\"キーワード\"\n  name=\"keyword\"\n  max=\"5\"\n  value='[\n    \"契約\",\n    \"更新\"\n  ]'\n></tl-tag-input>",
    "keys": [
      [
        "Enter",
        "入力中の文字を加える"
      ],
      [
        "Backspace",
        "欄が空なら最後の 1 つを消す"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "max": "数の上限",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる"
    }
  },
  "Calendar": {
    "summary": "月ごとの表から日付を選びます。和暦の表示と、選べない日の指定に対応します。",
    "react": "<Calendar defaultValue=\"2026-04-15\" />",
    "element": "<tl-calendar value=\"2026-04-15\"></tl-calendar>",
    "keys": [
      [
        "矢印",
        "日を移動する"
      ],
      [
        "Page Up / Down",
        "月を移動する。Shift を足すと年"
      ],
      [
        "Home / End",
        "週の始めと終わりへ移動する"
      ],
      [
        "Enter / Space",
        "選ぶ"
      ]
    ],
    "props": {
      "size": "大きさ",
      "era": "年を和暦で表示する",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "min / max": "選べる範囲（YYYY-MM-DD）",
      "isDisabled": "休業日など、選べない日",
      "weekStart": "週の始まり。0 が日曜"
    }
  },
  "DatePicker": {
    "summary": "手で打っても、カレンダーから選んでも入れられます。「令和8年4月1日」「R8.4.1」も読み取ります。",
    "react": "<DatePicker label=\"希望日\" name=\"date\" era />",
    "element": "<tl-date-picker label=\"希望日\" name=\"date\" value=\"2026-04-01\" era></tl-date-picker>",
    "keys": [
      [
        "Alt + ↓",
        "カレンダーを開く"
      ],
      [
        "Enter",
        "打った日付を確定する"
      ],
      [
        "Esc",
        "カレンダーを閉じる"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "era": "和暦を添える",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "min / max / isDisabled / weekStart": "Calendar と同じ"
    }
  },
  "DateRangePicker": {
    "summary": "開始日と終了日を入れます。手で打っても、1 つのカレンダーで 2 回選んでもよく、「今月」「今年度」などの候補も出せます。",
    "react": "const [period, setPeriod] = useState({ start: '2026-04-06', end: '2026-04-17' });\n\n<DateRangePicker\n  label=\"集計する期間\"\n  value={period}\n  onValueChange={setPeriod}\n  presets={['this-month', 'last-month', 'this-fiscal-year']}\n/>",
    "element": "<tl-date-range-picker\n  label=\"集計する期間\"\n  start=\"2026-04-06\"\n  end=\"2026-04-17\"\n  start-name=\"from\"\n  end-name=\"to\"\n  presets=\"[&quot;this-month&quot;, &quot;last-month&quot;, &quot;this-fiscal-year&quot;]\"\n></tl-date-range-picker>",
    "keys": [
      [
        "Alt + ↓",
        "カレンダーを開く"
      ],
      [
        "矢印 と Enter",
        "開始日、終了日の順に選ぶ"
      ],
      [
        "Esc",
        "選びかけをやめて閉じる"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "era": "和暦を添える",
      "fiscalStart": "年度が始まる月",
      "value / defaultValue": "開始日と終了日。{ start, end } で、両端の日を含む",
      "onValueChange": "値が変わったときに呼ばれる",
      "presets": "today / last-7-days / this-month / last-month / this-fiscal-year / last-fiscal-year か、{ label, start, end }",
      "startName / endName": "フォームで送るときの名前",
      "min / max / isDisabled / weekStart": "Calendar と同じ。期間の途中には、選べない日を含められる"
    }
  },
  "TimeInput": {
    "summary": "手で打つ時刻の欄です。「930」「9時半」「午後3時」も読み取り、刻みと範囲にそろえます。",
    "react": "<TimeInput label=\"始業時刻\" name=\"start\" defaultValue=\"09:00\" step={15} />",
    "element": "<tl-time-input label=\"始業時刻\" name=\"start\" value=\"09:00\" step=\"15\"></tl-time-input>",
    "keys": [
      [
        "↑ / ↓",
        "刻みの分だけ動かす"
      ],
      [
        "Page Up / Down",
        "1 時間動かす"
      ],
      [
        "Enter",
        "打った時刻を確定する"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "label": "見出し。入力欄と結び付く",
      "description": "補足の説明",
      "error": "エラー文。渡すと aria-invalid が付く",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "step": "刻み（分）。打った時刻は、近い刻みにそろえる",
      "over24": "翌日の時刻を 25:00 のように書ける",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "min / max": "範囲（HH:MM）。確定時に収める"
    }
  },
  "FileUpload": {
    "summary": "ファイルを選ぶか、ドラッグして置きます。種類と大きさを確かめてから受け取ります。",
    "react": "const [files, setFiles] = useState([]);\n\n<FileUpload\n  label=\"添付書類\"\n  accept=\".pdf,image/*\"\n  multiple\n  maxSize={5 * 1024 * 1024}\n  value={files}\n  onValueChange={setFiles}\n/>",
    "element": "<tl-file-upload\n  label=\"添付書類\"\n  description=\"PDF か画像、1 つ 5 MB まで\"\n  name=\"files\"\n  accept=\".pdf,image/*\"\n  multiple\n  max-size=\"5242880\"\n></tl-file-upload>",
    "props": {
      "size": "大きさ",
      "label": "見出し",
      "description": "補足の説明",
      "error": "エラー文",
      "accept": "受け付ける種類",
      "multiple": "複数を受け付ける",
      "required": "必須の印を付ける",
      "disabled": "操作できない状態にする",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "maxSize": "1 つあたりの上限（バイト）",
      "onReject": "受け付けなかったファイルと理由"
    }
  },
  "PinInput": {
    "summary": "1 桁ずつ枠を分けた数字の欄です。まとめて貼り付けられます。",
    "react": "<PinInput label=\"確認コード\" onComplete={verify} />",
    "element": "<tl-pin-input label=\"確認コード\" name=\"code\"></tl-pin-input>",
    "keys": [
      [
        "← / →",
        "桁を移動する"
      ],
      [
        "Backspace",
        "消して前の桁へ戻る"
      ]
    ],
    "props": {
      "size": "大きさ",
      "label": "見出し",
      "length": "桁数",
      "error": "エラー文",
      "masked": "文字を伏せる",
      "disabled": "操作できない状態にする",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "onComplete": "すべて埋まったときに呼ばれる"
    }
  },
  "SegmentedControl": {
    "summary": "少ない選択肢から 1 つを選びます。",
    "react": "<SegmentedControl\n  label=\"期間\"\n  options={[\n      { value: 'month', label: '月次' },\n      { value: 'year', label: '年次' },\n    ]}\n/>",
    "element": "<tl-segmented-control label=\"期間\" value=\"month\">\n  <option value=\"month\">月次</option>\n  <option value=\"quarter\">四半期</option>\n  <option value=\"year\">年次</option>\n</tl-segmented-control>",
    "keys": [
      [
        "矢印",
        "選択を移す"
      ]
    ],
    "props": {
      "variant": "見た目",
      "size": "大きさ",
      "fullWidth": "幅いっぱいに広げる",
      "disabled": "操作できない状態にする",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "options": "value / label / icon / disabled（必須）",
      "label": "読み上げ名（必須）"
    }
  },
  "ErrorSummary": {
    "summary": "送信したときの誤りを上部にまとめ、各欄へのリンクを並べます。現れると、フォーカスが移ります。",
    "react": "const errors = {\n  title: title ? undefined : '件名を入力してください',\n  kind: kind ? undefined : '種類を選んでください',\n};\n\n<ErrorSummary errors={errors} focusKey={submitCount} />\n<TextInput id=\"title\" label=\"件名\" error={errors.title} />\n<RadioGroup id=\"kind\" label=\"種類\" orientation=\"horizontal\" options={kinds} error={errors.kind} />",
    "element": "<div class=\"dx-wide dx-stack\">\n<tl-error-summary\n  errors=\"{&quot;title&quot;:&quot;件名を入力してください&quot;,&quot;kind&quot;:&quot;種類を選んでください&quot;}\"\n></tl-error-summary>\n<tl-input id=\"title\" label=\"件名\" error=\"件名を入力してください\"></tl-input>\n<tl-radio-group id=\"kind\" label=\"種類\" orientation=\"horizontal\" error=\"種類を選んでください\">\n  <option value=\"備品\">備品</option>\n  <option value=\"交通費\">交通費</option>\n</tl-radio-group>\n<div><tl-button>送信する</tl-button></div>\n</div>",
    "keys": [
      [
        "Tab",
        "リンクへ移る"
      ],
      [
        "Enter",
        "その欄へ移る。ラジオボタンなら、選んでいるものか最初のものへ"
      ]
    ],
    "props": {
      "size": "大きさ",
      "heading": "見出し。省くと件数を入れた文になる",
      "errors": "欄の id → エラーの文。欄の error と同じものを渡す。文が空の欄は出さない",
      "headingLevel": "見出しの階層（既定は 2）",
      "focusKey": "値が変わるたびに、まとめへフォーカスを移す。送信した回数を渡す",
      "autoFocus": "フォーカスを移すか（既定は true）"
    }
  },
  "FormSection": {
    "summary": "申請書や設定画面の、項目のまとまりです。続けて並べると罫線で区切られます。",
    "react": "<FormSection\n  number=\"1\"\n  title=\"申請者\"\n  description=\"社員番号は社員証の裏面にあります。\"\n  requirement=\"required\"\n>\n  <TextInput label=\"氏名\" />\n  <TextInput label=\"社員番号\" />\n</FormSection>",
    "element": "<tl-form-section\n  heading=\"申請者\"\n  number=\"1\"\n  description=\"社員番号は社員証の裏面にあります。\"\n  requirement=\"required\"\n>\n  <tl-input label=\"氏名\" name=\"name\" value=\"佐藤 花子\"></tl-input>\n  <tl-input label=\"社員番号\" name=\"code\" placeholder=\"A-00000\"></tl-input>\n</tl-form-section>",
    "props": {
      "layout": "見出しを左に置くか、上に置くか",
      "number": "見出しの前の番号",
      "title": "見出し",
      "description": "補足",
      "requirement": "見出しの横の印"
    }
  },
  "Banner": {
    "summary": "画面の幅いっぱいに出す、全体へのお知らせです。",
    "react": "<Banner onClose={close}>4 月 5 日 22:00 から、点検のため停止します。</Banner>",
    "element": "<tl-banner closable style=\"width: 100%\">\n  4 月 5 日 22:00 から、点検のため停止します。\n</tl-banner>",
    "props": {
      "variant": "意味",
      "size": "大きさ",
      "children": "文",
      "closable": "閉じるボタンを付ける（React では onClose）",
      "action": "文の後ろに置くリンクなど",
      "onClose": "渡すと閉じるボタンが付く"
    }
  },
  "ConfirmDialog": {
    "summary": "実行してよいかを尋ねます。処理が終わるまで待ち、失敗したら開いたまま知らせます。",
    "react": "const [open, setOpen] = useState(false);\n\n<ConfirmDialog\n  open={open}\n  onClose={() => setOpen(false)}\n  onConfirm={withdraw}\n  variant=\"danger\"\n  title=\"申請を取り下げますか\"\n  description=\"取り下げると、承認の記録も消えます。\"\n  confirmLabel=\"取り下げる\"\n/>",
    "element": "<tl-button variant=\"danger\" onclick=\"document.querySelector('#withdraw').show()\">\n  取り下げる\n</tl-button>\n\n<tl-confirm-dialog\n  id=\"withdraw\"\n  heading=\"申請を取り下げますか\"\n  variant=\"danger\"\n  description=\"取り下げると、承認の記録も消えます。\"\n  confirm-label=\"取り下げる\"\n></tl-confirm-dialog>",
    "keys": [
      [
        "Tab",
        "内側だけを循環する"
      ],
      [
        "Esc",
        "取り消す"
      ]
    ],
    "props": {
      "variant": "取り消せない操作は danger",
      "title": "見出し",
      "description": "補足",
      "confirmLabel": "実行するボタンの文字",
      "confirmText": "この言葉を打つまで実行できない",
      "open / onClose": "開閉の状態（必須）",
      "onConfirm": "Promise が終わるまで待機表示にする（必須）"
    }
  },
  "Popover": {
    "summary": "ボタンのそばに、説明や短い入力を出します。",
    "react": "<Popover label=\"絞り込み\" title=\"表示する書類\">\n  {(close) => <Button onClick={close}>適用</Button>}\n</Popover>",
    "element": "<tl-popover label=\"絞り込み\" heading=\"表示する書類\">\n  <div style=\"display: grid; gap: var(--tl-space-3)\">\n    <tl-checkbox checked>承認待ち</tl-checkbox>\n    <tl-checkbox>差戻し</tl-checkbox>\n    <tl-button size=\"sm\" data-tl-close>適用</tl-button>\n  </div>\n</tl-popover>",
    "keys": [
      [
        "Enter / Space",
        "開閉する"
      ],
      [
        "Esc",
        "閉じてボタンに戻る"
      ]
    ],
    "props": {
      "placement": "出す向き。入らなければ反転する",
      "label": "ボタンの文字",
      "title": "見出し",
      "disabled": "操作できない状態にする",
      "children": "中身。関数なら閉じる処理を受け取れる",
      "open / onOpenChange": "開閉の状態（省ける）"
    }
  },
  "EmptyState": {
    "summary": "一覧が空のときに、理由と次にすることを伝えます。",
    "react": "<EmptyState\n  variant=\"outline\"\n  title=\"承認待ちの書類はありません\"\n  description=\"新しい申請が届くと、ここに並びます。\"\n  action={<Button size=\"sm\" variant=\"outline\">申請を作る</Button>}\n/>",
    "element": "<tl-empty-state\n  variant=\"outline\"\n  heading=\"承認待ちの書類はありません\"\n  description=\"新しい申請が届くと、ここに並びます。\"\n  style=\"width: 100%\"\n>\n  <tl-button slot=\"action\" size=\"sm\" variant=\"outline\">申請を作る</tl-button>\n</tl-empty-state>",
    "props": {
      "variant": "囲み方",
      "size": "大きさ",
      "title": "見出し",
      "description": "補足",
      "icon / action": "アイコンと、次の操作"
    }
  },
  "Spinner": {
    "summary": "終わる時期が分からない待ち時間を示します。",
    "react": "<Spinner label=\"照会しています\" showLabel />",
    "element": "<tl-spinner label=\"照会しています\" show-label></tl-spinner>",
    "props": {
      "variant": "形",
      "size": "大きさ",
      "label": "読み上げる文",
      "showLabel": "文を見せる"
    }
  },
  "Breadcrumb": {
    "summary": "今いる場所を階層で示します。長いときは間をまとめます。",
    "react": "<Breadcrumb\n  items={[\n      { label: 'ホーム', href: '/' },\n      { label: '文書管理', href: '/docs' },\n      { label: '旅費規程' },\n    ]}\n/>",
    "element": "<tl-breadcrumb\n  max-items=\"5\"\n  items='[\n    {\"label\":\"ホーム\",\"href\":\"#/components/breadcrumb\"},\n    {\"label\":\"文書管理\",\"href\":\"#/components/breadcrumb\"},\n    {\"label\":\"社内規程\",\"href\":\"#/components/breadcrumb\"},\n    {\"label\":\"総務\",\"href\":\"#/components/breadcrumb\"},\n    {\"label\":\"旅費規程\",\"href\":\"#/components/breadcrumb\"}\n  ]'\n></tl-breadcrumb>",
    "props": {
      "separator": "区切り",
      "size": "大きさ",
      "maxItems": "これより多い階層をまとめる",
      "items": "label / href / onClick。最後が今の画面（必須）"
    }
  },
  "Stepper": {
    "summary": "申請や設定など、順番のある手続きの今の位置を示します。",
    "react": "<Stepper\n  steps={[\n      { id: 'draft', label: '起案' },\n      { id: 'review', label: '部門審査' },\n      { id: 'approve', label: '決裁' },\n    ]}\n  current={2}\n/>",
    "element": "<tl-stepper steps=\"起案,部門審査,経理確認,決裁\" current=\"2\" style=\"width: 100%\"></tl-stepper>",
    "props": {
      "variant": "形",
      "orientation": "並べる向き",
      "size": "大きさ",
      "current": "今の段階（0 から）",
      "steps": "id / label / description / error（必須）",
      "onStepClick": "渡すと、済んだ段階を押して戻れる"
    }
  },
  "Timeline": {
    "summary": "出来事を時間の順に並べます。ledger は日時を左にそろえた台帳の形です。",
    "react": "<Timeline\n  items={[\n      { id: '1', time: '4 月 2 日', title: '部長が承認', tone: 'success' },\n      { id: '2', time: '4 月 1 日', title: '佐藤が起案' },\n    ]}\n/>",
    "element": "<tl-timeline\n  items='[\n    {\"time\":\"4 月 3 日 14:20\",\"title\":\"経理部が差し戻し\",\"description\":\"見積書の添付が不足しています。\",\"tone\":\"danger\"},\n    {\"time\":\"4 月 2 日 10:05\",\"title\":\"営業部長が承認\",\"tone\":\"success\"},\n    {\"time\":\"4 月 1 日 9:30\",\"title\":\"佐藤 花子が起案\",\"description\":\"業務用パソコンの更新について\",\"tone\":\"accent\"}\n  ]'\n></tl-timeline>",
    "props": {
      "variant": "形",
      "size": "大きさ",
      "items": "id / title / time / dateTime / description / icon / tone（必須）"
    }
  },
  "TreeView": {
    "summary": "フォルダーや組織図など、階層のある一覧です。",
    "react": "<TreeView\n  label=\"文書\"\n  nodes={[\n      { id: 'rules', label: '社内規程', children: [{ id: 'work', label: '就業規則.pdf' }] },\n    ]}\n  defaultExpanded={['rules']}\n/>",
    "element": "<tl-tree-view\n  label=\"文書\"\n  value=\"expense\"\n  expanded='[\n    \"rules\",\n    \"forms\"\n  ]'\n  nodes='[\n    {\"id\":\"rules\",\"label\":\"社内規程\",\"children\":[{\"id\":\"work\",\"label\":\"就業規則.pdf\"},{\"id\":\"expense\",\"label\":\"旅費規程.pdf\"},{\"id\":\"forms\",\"label\":\"様式\",\"meta\":2,\"children\":[{\"id\":\"f1\",\"label\":\"出張申請書\"},{\"id\":\"f2\",\"label\":\"経費精算書\"}]}]},\n    {\"id\":\"minutes\",\"label\":\"議事録\",\"meta\":24,\"children\":[{\"id\":\"m1\",\"label\":\"第 12 回 取締役会\"}]},\n    {\"id\":\"old\",\"label\":\"旧規程（閲覧不可）\",\"disabled\":true}\n  ]'\n></tl-tree-view>",
    "keys": [
      [
        "↑ / ↓",
        "行を移動する"
      ],
      [
        "→ / ←",
        "開く、閉じる、親へ戻る"
      ],
      [
        "Enter / Space",
        "選ぶ"
      ]
    ],
    "props": {
      "size": "大きさ",
      "icons": "フォルダーと書類のアイコン",
      "guides": "階層の縦線",
      "nodes": "id / label / icon / meta / children / disabled（必須）",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "expanded / onExpandedChange": "開いている階層"
    }
  },
  "SideNav": {
    "summary": "画面の左に置く案内です。solid は業務システムらしい濃い面になります。",
    "react": "<SideNav\n  variant=\"solid\"\n  defaultValue=\"inbox\"\n  groups={[\n      { items: [{ id: 'home', label: 'ホーム' }, { id: 'inbox', label: '承認待ち', badge: 5 }] },\n    ]}\n/>",
    "element": "<tl-side-nav\n  variant=\"solid\"\n  value=\"inbox\"\n  groups='[\n    {\"items\":[{\"id\":\"home\",\"label\":\"ホーム\"},{\"id\":\"inbox\",\"label\":\"承認待ち\",\"badge\":5}]},\n    {\"title\":\"管理\",\"items\":[{\"id\":\"settings\",\"label\":\"設定\"}]}\n  ]'\n>\n  <span slot=\"header\">文書管理システム</span>\n  <svg slot=\"icon-home\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><path d=\"M4 11 12 4l8 7v9H4zM10 20v-5h4v5\" /></svg>\n  <svg slot=\"icon-inbox\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><path d=\"M6.5 5h11L21 13v6H3v-6L6.5 5ZM3 13h5l1.5 2.5h5L16 13h5\" /></svg>\n  <svg slot=\"icon-settings\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><path d=\"M4 7h9M19 7h1M4 17h1M11 17h9M13.5 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M5.5 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0\" /></svg>\n  <span slot=\"footer\">総務部 佐藤 花子</span>\n</tl-side-nav>",
    "props": {
      "variant": "面の色",
      "size": "大きさ",
      "collapsed": "アイコンだけに畳む",
      "groups": "title / items（id / label / icon / href / badge / disabled）（必須）",
      "value / defaultValue": "値（制御・非制御）",
      "onValueChange": "値が変わったときに呼ばれる",
      "header / footer": "上下に置くもの"
    }
  },
  "PageHeader": {
    "summary": "画面のいちばん上の題名と操作です。",
    "react": "<PageHeader\n  variant=\"band\"\n  eyebrow=\"総務部\"\n  title=\"備品購入の申請\"\n  actions={<Button size=\"sm\">申請する</Button>}\n/>",
    "element": "<tl-page-header\n  heading=\"備品購入の申請\"\n  variant=\"band\"\n  eyebrow=\"総務部\"\n  description=\"10 万円以上の購入には、部長の決裁が必要です。\"\n  heading-level=\"3\"\n  meta='[\n    {\"label\":\"申請番号\",\"value\":\"GA-2026-0412\"},\n    {\"label\":\"起案日\",\"value\":\"2026/04/01\"}\n  ]'\n>\n  <tl-badge slot=\"status\" variant=\"warning\">審査中</tl-badge>\n  <tl-button slot=\"actions\" size=\"sm\">申請する</tl-button>\n</tl-page-header>",
    "props": {
      "variant": "飾り",
      "size": "大きさ",
      "eyebrow": "題名の上の小さな文字",
      "title": "題名",
      "description": "補足",
      "status / actions / navigation": "状態の印、右側の操作、上に置くパンくずリスト",
      "meta": "番号・日付などの短い情報"
    }
  },
  "Stat": {
    "summary": "1 つの数値を大きく示します。減るほど良い値では tone で色を変えます。",
    "react": "<Stat\n  variant=\"band\"\n  size=\"md\"\n  label=\"売上高\"\n  value=\"1,284\"\n  unit=\"百万円\"\n  change=\"+12.4%\"\n  trend=\"up\"\n  note=\"前年同期比\"\n/>",
    "element": "<tl-stat\n  variant=\"band\"\n  size=\"md\"\n  label=\"売上高\"\n  value=\"1,284\"\n  unit=\"百万円\"\n  change=\"+12.4%\"\n  trend=\"up\"\n  note=\"前年同期比\"\n  style=\"width: 18rem\"\n></tl-stat>",
    "props": {
      "variant": "囲み方",
      "size": "大きさ",
      "label": "項目名",
      "value": "数値",
      "unit": "単位",
      "change": "前の期との差",
      "trend": "増減の向き",
      "note": "補足",
      "tone": "良し悪しの色。省くと増加が緑",
      "icon / loading": "アイコンと読み込み中の表示"
    }
  },
  "Sparkline": {
    "summary": "数値の横に添える、軸のない小さなグラフです。増減の形だけを見せます。値を読んでほしいときは LineChart を使います。",
    "react": "<Sparkline label=\"売上の推移\" values={[98,104,101,112,109,120,128]} unit=\"万円\" />",
    "element": "<tl-sparkline label=\"売上の推移\" values=\"[98,104,101,112,109,120,128]\" unit=\"万円\"></tl-sparkline>",
    "props": {
      "variant": "線、塗り、棒",
      "size": "大きさ",
      "color": "グラフの色の番号",
      "fullWidth": "置いた場所の幅いっぱいに広げる",
      "unit": "値の単位。読み上げに使う",
      "label / values": "何の値かと、古い順の値（必須）",
      "format": "値の書き方"
    }
  },
  "BarChart": {
    "summary": "項目どうしの量を、棒の長さで比べます。縦軸は必ず 0 から始まります。名前が長いときは横向きにし、大きい順に並べます。",
    "react": "<BarChart\n  caption=\"売上\"\n  unit=\"万円\"\n  categoryLabel=\"月\"\n  categories={[\"4月\",\"5月\",\"6月\",\"7月\",\"8月\",\"9月\"]}\n  series={[{\"name\":\"店舗\",\"values\":[120,98,134,142,118,156]},{\"name\":\"通販\",\"values\":[64,72,70,88,97,103]}]}\n/>",
    "element": "<tl-bar-chart\n  caption=\"売上\"\n  unit=\"万円\"\n  category-label=\"月\"\n  categories=\"[&quot;4月&quot;,&quot;5月&quot;,&quot;6月&quot;,&quot;7月&quot;,&quot;8月&quot;,&quot;9月&quot;]\"\n  series='[\n    {\"name\":\"店舗\",\"values\":[120,98,134,142,118,156]},\n    {\"name\":\"通販\",\"values\":[64,72,70,88,97,103]}\n  ]'\n></tl-bar-chart>",
    "keys": [
      [
        "← → ↑ ↓",
        "隣の値を読む"
      ],
      [
        "Home / End",
        "最初・最後の値を読む"
      ],
      [
        "Esc",
        "値の表示を消す"
      ]
    ],
    "props": {
      "direction": "棒を伸ばす向き",
      "stacked": "積み上げて、合計と内訳を見せる",
      "showValues": "棒の先に値を書く（12 本まで）",
      "patterns": "色に模様を重ねる。白黒の印刷に使う",
      "size": "大きさ",
      "hideCaption": "題名を見た目から隠し、読み上げだけに残す",
      "hideTable": "「表で見る」を付けない",
      "caption / categories": "題名と、横軸の名前（必須）",
      "series": "name / values（ない所は null）/ color（1〜8。省くと並び順）（必須）",
      "unit / format": "値の単位と書き方",
      "reference": "目標や平均など、比べる基準の線",
      "categoryLabel": "表の 1 列目の見出し"
    }
  },
  "LineChart": {
    "summary": "時間に沿った変化を、線の傾きで見せます。系列は色だけでなく、線の種類と名前でも見分けられます。",
    "react": "<LineChart\n  caption=\"売上の推移\"\n  unit=\"万円\"\n  categoryLabel=\"月\"\n  categories={[\"4月\",\"5月\",\"6月\",\"7月\",\"8月\",\"9月\"]}\n  series={[{\"name\":\"店舗\",\"values\":[120,98,134,142,118,156]},{\"name\":\"通販\",\"values\":[64,72,70,88,97,103]}]}\n  reference={{ label: '店舗の目標', value: 130 }}\n/>",
    "element": "<tl-line-chart\n  caption=\"売上の推移\"\n  unit=\"万円\"\n  category-label=\"月\"\n  categories=\"[&quot;4月&quot;,&quot;5月&quot;,&quot;6月&quot;,&quot;7月&quot;,&quot;8月&quot;,&quot;9月&quot;]\"\n  series='[\n    {\"name\":\"店舗\",\"values\":[120,98,134,142,118,156]},\n    {\"name\":\"通販\",\"values\":[64,72,70,88,97,103]}\n  ]'\n  reference=\"{&quot;label&quot;:&quot;店舗の目標&quot;,&quot;value&quot;:130}\"\n></tl-line-chart>",
    "keys": [
      [
        "← → ↑ ↓",
        "隣の値を読む"
      ],
      [
        "Home / End",
        "最初・最後の値を読む"
      ],
      [
        "Esc",
        "値の表示を消す"
      ]
    ],
    "props": {
      "zero": "縦軸を 0 から始める",
      "size": "大きさ",
      "hideCaption": "題名を見た目から隠し、読み上げだけに残す",
      "hideTable": "「表で見る」を付けない",
      "caption / categories": "題名と、横軸の名前（必須）",
      "series": "name / values（ない所は null）/ color（1〜8。省くと並び順）（必須）",
      "unit / format": "値の単位と書き方",
      "reference": "目標や平均など、比べる基準の線",
      "categoryLabel": "表の 1 列目の見出し"
    }
  },
  "ChatLog": {
    "summary": "会話を古い順に並べます。下端を見ている間だけ新しい内容に付いていき、上を読んでいるときや文字を選んでいるときは動かしません。",
    "react": "<ChatLog maxHeight=\"16rem\">\n  <ChatMessage from=\"user\" name=\"あなた\">送料はいくらですか？</ChatMessage>\n  <ChatMessage from=\"assistant\" name=\"案内\">\n    全国一律で 500 円です。5,000 円以上のお買い物では無料になります。\n  </ChatMessage>\n</ChatLog>",
    "imports": [
      "ChatMessage"
    ],
    "element": "<tl-chat-log max-height=\"16rem\">\n  <tl-chat-message from=\"user\" name=\"あなた\">送料はいくらですか？</tl-chat-message>\n  <tl-chat-message name=\"案内\">全国一律で 500 円です。5,000 円以上のお買い物では無料になります。</tl-chat-message>\n</tl-chat-log>",
    "props": {
      "label": "会話の名前。読み上げに使う",
      "announcement": "読み上げだけで伝える今の状況。「回答が届きました」など",
      "followKey": "変わると、いちばん新しい所へ動く。Web Components 版は scrollToLatest()",
      "maxHeight": "高さの上限。省くと、置いた場所の高さに合わせる"
    }
  },
  "ChatMessage": {
    "summary": "会話の中の 1 つの発言です。Markdown などは変換してから、中に置いた Prose に渡します。",
    "react": "<ChatMessage from=\"assistant\" name=\"案内\" time=\"10:24\">\n  全国一律で 500 円です。5,000 円以上のお買い物では無料になります。\n</ChatMessage>",
    "element": "<tl-chat-message from=\"assistant\" name=\"案内\" time=\"10:24\">\n  全国一律で 500 円です。5,000 円以上のお買い物では無料になります。<tl-button slot=\"actions\" size=\"sm\" variant=\"ghost\">コピーする</tl-button>\n</tl-chat-message>",
    "props": {
      "from": "だれの発言か。user は画面を使っている人",
      "status": "届いている途中、止めた、作れなかった",
      "size": "大きさ",
      "name": "発言した人や機能の名前",
      "hideName": "名前を見た目から隠し、読み上げだけに残す",
      "avatar / label / time": "名前の横に添えるもの",
      "actions": "コピーなどの操作。届いている途中は出ない",
      "statusText": "状態の文。省くと既定の文"
    }
  },
  "ChatComposer": {
    "summary": "会話の送信欄です。日本語の変換を確定する Enter では送信しません。指で操作する端末では、Enter は改行になります。",
    "react": "<ChatComposer\n  accept=\".pdf,image/*\"\n  placeholder=\"質問を入力\"\n  note=\"AI の回答は誤ることがあります。\"\n  onSend={({ text, files }) => send(text, files)}\n/>",
    "element": "<tl-chat-composer\n  accept=\".pdf,image/*\"\n  placeholder=\"質問を入力\"\n  note=\"AI の回答は誤ることがあります。\"\n></tl-chat-composer>",
    "keys": [
      [
        "Enter",
        "送信する（submitKey が mod-enter なら改行）"
      ],
      [
        "Shift + Enter",
        "改行する"
      ],
      [
        "Ctrl / ⌘ + Enter",
        "送信する"
      ]
    ],
    "props": {
      "size": "大きさ",
      "busy": "回答を作っている間。送信の代わりに「止める」が出る",
      "submitKey": "送信するキー",
      "accept": "受け付けるファイル。空にすると、添付できない",
      "placeholder": "入力の例",
      "note": "欄の下の注意書き",
      "disabled": "操作できない状態にする",
      "onSend": "送信したとき（必須）",
      "onStop": "「止める」を押したとき",
      "value / files": "入力中の内容（省くと部品が持つ）",
      "tools": "添付ボタンの横に置く操作"
    }
  },
  "AiLabel": {
    "summary": "AI が作った内容に付けます。押すと、何をもとに作ったかと、注意することを読めます。人が書き直したら「AI の案に戻す」に変えられます。",
    "react": "<AiLabel>よくある質問をもとに、AI が作った回答です。大事なことは窓口で確かめてください。</AiLabel>",
    "element": "<tl-ai-label>よくある質問をもとに、AI が作った回答です。大事なことは窓口で確かめてください。</tl-ai-label>",
    "props": {
      "size": "大きさ",
      "label": "印の文字",
      "edited": "人が書き直した",
      "children": "根拠と注意（必須）",
      "onRevert": "「AI の案に戻す」を押したとき"
    }
  },
  "DescriptionList": {
    "summary": "項目名と内容の組です。申請内容の確認や会社概要に使います。",
    "react": "<DescriptionList\n  columns={2}\n  items={[\n      { term: '申請番号', description: 'GA-2026-0412' },\n      { term: '件名', description: 'パソコンの更新', wide: true },\n    ]}\n/>",
    "element": "<tl-description-list\n  columns=\"2\"\n  items='[\n    {\"term\":\"申請番号\",\"description\":\"GA-2026-0412\"},\n    {\"term\":\"起案日\",\"description\":\"令和 8 年 4 月 1 日\"},\n    {\"term\":\"所属\",\"description\":\"営業第一部\"},\n    {\"term\":\"起案者\",\"description\":\"佐藤 花子\"},\n    {\"term\":\"件名\",\"description\":\"業務用パソコンの更新について\",\"wide\":true}\n  ]'\n></tl-description-list>",
    "props": {
      "variant": "罫線",
      "size": "大きさ",
      "twoColumns": "2 組ずつ横に並べる（columns={2}）",
      "items": "term / description / wide（必須）"
    }
  },
  "LedgerTable": {
    "summary": "見積書や会計の明細のような、罫線のある表です。小計や合計の行を置けます。",
    "react": "const columns: LedgerColumn<Line>[] = [\n  { id: 'name', header: '品名', cell: (row) => row.name },\n  { id: 'amount', header: '金額', align: 'number', cell: (row) => row.amount.toLocaleString() },\n];\n\n<LedgerTable\n  caption=\"見積明細\"\n  unit=\"単位：円\"\n  numbered\n  columns={columns}\n  rows={lines}\n  rowKey={(row) => row.name}\n  totals={[{ label: '合計', value: '2,584,560', strong: true }]}\n/>",
    "imports": [
      "import { LedgerTable, type LedgerColumn } from './trellislet/components/LedgerTable';"
    ],
    "element": "<tl-ledger-table\n  caption=\"見積明細\"\n  unit=\"単位：円\"\n  numbered\n  min-rows=\"5\"\n  columns='[\n    {\"id\":\"name\",\"header\":\"品名\",\"width\":\"13em\"},\n    {\"id\":\"quantity\",\"header\":\"数量\",\"align\":\"number\"},\n    {\"id\":\"price\",\"header\":\"単価\",\"align\":\"number\"},\n    {\"id\":\"amount\",\"header\":\"金額\",\"align\":\"number\"}\n  ]'\n  rows='[\n    {\"name\":\"ノートパソコン 14 型\",\"quantity\":12,\"price\":148000,\"amount\":1776000},\n    {\"name\":\"外付けディスプレイ\",\"quantity\":12,\"price\":32800,\"amount\":393600},\n    {\"name\":\"初期設定作業\",\"quantity\":1,\"price\":180000,\"amount\":180000}\n  ]'\n  totals='[\n    {\"label\":\"小計\",\"value\":2349600},\n    {\"label\":\"消費税（10%）\",\"value\":234960},\n    {\"label\":\"合計\",\"value\":2584560,\"strong\":true}\n  ]'\n></tl-ledger-table>",
    "props": {
      "variant": "罫線",
      "size": "大きさ",
      "caption": "表の題名",
      "unit": "右上の注記",
      "numbered": "行番号の列",
      "minRows": "足りない分を空の行で埋める",
      "columns": "id / header / cell / align / width（必須）",
      "rows / rowKey": "行のデータと、行を見分けるキー（必須）",
      "totals": "小計・消費税・合計など"
    }
  },
  "ApprovalStamps": {
    "summary": "稟議書などの承認欄です。実際の印影ではなく、承認の状態を示す飾りです。",
    "react": "<ApprovalStamps\n  heading=\"承認\"\n  slots={[\n      { id: 'director', role: '部長' },\n      { id: 'staff', role: '担当', name: '佐藤', date: '26.4.1' },\n    ]}\n/>",
    "element": "<tl-approval-stamps\n  heading=\"承認\"\n  slots='[\n    {\"role\":\"社長\"},\n    {\"role\":\"部長\",\"name\":\"高橋\",\"date\":\"26.4.2\"},\n    {\"role\":\"課長\",\"name\":\"鈴木\",\"date\":\"26.4.1\"},\n    {\"role\":\"担当\",\"name\":\"佐藤\",\"date\":\"26.4.1\"}\n  ]'\n></tl-approval-stamps>",
    "props": {
      "variant": "日付印・認印・文字",
      "size": "大きさ",
      "heading": "左端の縦書きの見出し",
      "slots": "id / role / name / date / status（必須）"
    }
  },
  "ClauseList": {
    "summary": "規約や契約書の条文です。条・項・号の番号が自動で付きます。",
    "react": "<ClauseList\n  clauses={[\n      {\n        id: 'account',\n        title: '利用登録',\n        paragraphs: [{ text: '登録を申請します。' }, { text: '次の場合は認めません。', items: ['誤りがある場合'] }],\n      },\n    ]}\n/>",
    "element": "<tl-clause-list\n  clauses='[\n    {\"title\":\"目的\",\"body\":\"この規約は、本サービスの利用条件を定めるものです。\"},\n    {\"title\":\"利用登録\",\"paragraphs\":[{\"text\":\"利用を希望する者は、当社の定める方法で登録を申請します。\"},{\"text\":\"当社は、次のいずれかに当たる場合、登録を認めないことがあります。\",\"items\":[\"申請の内容に誤りがある場合\",\"過去に規約へ違反したことがある場合\"]}]}\n  ]'\n></tl-clause-list>",
    "props": {
      "numbering": "番号の書き方",
      "size": "大きさ",
      "start": "最初の条の番号",
      "clauses": "id / title / body / paragraphs（必須）"
    }
  },
  "DocumentSheet": {
    "summary": "見積書・申請書・通知文などの紙面です。印刷すると枠と影が消えます。",
    "react": "<DocumentSheet\n  title=\"御見積書\"\n  reference=\"見積番号 Q-2026-018\"\n  recipient=\"株式会社みどり商事 御中\"\n  footer=\"有効期限：発行日から 30 日\"\n>\n  <p>下記のとおり、お見積もり申し上げます。</p>\n</DocumentSheet>",
    "element": "<tl-document-sheet\n  heading=\"御見積書\"\n  reference=\"見積番号 Q-2026-018\"\n  recipient=\"株式会社みどり商事 御中\"\n  heading-level=\"3\"\n>\n  <span slot=\"sender\">あおば電機株式会社<br />営業第一部</span>\n  <p style=\"margin: 0\">下記のとおり、お見積もり申し上げます。</p>\n  <span slot=\"footer\">有効期限：発行日から 30 日</span>\n</tl-document-sheet>",
    "props": {
      "variant": "紙面の形",
      "size": "大きさ",
      "title": "題名",
      "reference": "右上の番号や日付",
      "recipient": "宛先",
      "watermark": "薄く重ねる文字（「写し」など）",
      "sender / aside / footer": "差出人、題名の右の押印欄、下端の注記"
    }
  }
};
