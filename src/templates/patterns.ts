/** 入力欄の型の、根拠・受け取り方・避ける例。`name` は目録（`catalog.ts`）の名前。 */
export interface Pattern {
  name: string;
  /** なぜこの尋ね方にするか。 */
  why: readonly string[];
  /** 受け取る書き方 → 送る値。 */
  accepts: ReadonlyArray<readonly [string, string]>;
  avoid: readonly string[];
  sources: ReadonlyArray<{ title: string; href: string }>;
  /** Web Components 版の見本。読み取りの関数は `formats.ts` を使う。 */
  html: string;
}

const govuk = (path: string, title: string) => ({ title: `GOV.UK Design System「${title}」`, href: `https://design-system.service.gov.uk/patterns/${path}/` });
const AUTOFILL = { title: 'HTML Standard「Autofill」', href: 'https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill' };
const PURPOSE = { title: 'WCAG 2.2 達成基準 1.3.5「入力目的の特定」', href: 'https://waic.jp/translations/WCAG22/Understanding/identify-input-purpose.html' };

export const PATTERNS: readonly Pattern[] = [
  {
    name: 'name-fields',
    why: ['姓と名を別に使うので、欄を分けています。分けて使わないなら、1 つの欄（`autocomplete="name"`）にします。', 'ふりがなは、ひらがなでもカタカナでも受け取ります。送る値は、全角のカタカナにそろえます。', 'ふりがなを表す `autocomplete` の値はありません。'],
    accepts: [['やまだ', 'ヤマダ'], ['ﾔﾏﾀﾞ', 'ヤマダ']],
    avoid: ['「全角カタカナで入力してください」と、打ち直しを求める', '使える漢字や文字数を制限し、本当の名前を入れられなくする', '打った漢字からふりがなを作り、確かめてもらわずに送る'],
    sources: [govuk('names', 'Names'), AUTOFILL, PURPOSE],
    html: `<tl-stack>
  <tl-grid column="sm" align="start">
    <tl-input id="name-family" label="姓" name="family" autocomplete="family-name" required></tl-input>
    <tl-input id="name-given" label="名" name="given" autocomplete="given-name" required></tl-input>
  </tl-grid>
  <tl-grid column="sm" align="start">
    <tl-input id="name-family-kana" label="姓のふりがな" name="family-kana" autocomplete="off" required></tl-input>
    <tl-input id="name-given-kana" label="名のふりがな" name="given-kana" autocomplete="off" required></tl-input>
  </tl-grid>
</tl-stack>`,
  },
  {
    name: 'address-fields',
    why: ['郵便番号から探せない住所もあるので、どの欄も手で入力できます。', '探す処理は、関数で渡します。この型は、住所を外部に送りません。', 'ボタンを押したときだけ住所を入れます。入力の途中で、ほかの欄を書き換えません。', '都道府県も文字の欄にして、ブラウザの自動入力が働くようにしています。'],
    accepts: [['〒１００－０００１', '1000001'], ['100 0001', '1000001'], ['東京', '東京都']],
    avoid: ['郵便番号を 3 桁と 4 桁の欄に分ける', '番地に「全角で」「ハイフンなしで」と書き方を求める', '住所が見つからないと、先へ進めなくする', '建物名を必須にする'],
    sources: [govuk('addresses', 'Addresses'), AUTOFILL, PURPOSE],
    html: `<tl-stack>
  <tl-input id="address-postal-code" label="郵便番号" description="例：100-0001" name="postal-code" autocomplete="postal-code" inputmode="numeric" required></tl-input>
  <tl-grid column="sm" align="start">
    <tl-input id="address-prefecture" label="都道府県" name="prefecture" autocomplete="address-level1" required></tl-input>
    <tl-input id="address-city" label="市区町村" name="city" autocomplete="address-level2" required></tl-input>
  </tl-grid>
  <tl-input id="address-street" label="町名・番地" name="street" autocomplete="address-line1" required></tl-input>
  <tl-input id="address-building" label="建物名・部屋番号（任意）" name="building" autocomplete="address-line2"></tl-input>
</tl-stack>`,
  },
  {
    name: 'phone-field',
    why: ['番号の区切り方は人によって違うので、1 つの欄で受け取り、区切りは読み取るときに除きます。', '欄の文字は書き換えません。打った人が、見慣れた形で確かめられます。', '何に使うかを書くと、安心して入力できます。'],
    accepts: [['０３（１２３４）５６７８', '0312345678'], ['+81 90-1234-5678', '09012345678'], ['+44 20 7946 0000', '+442079460000']],
    avoid: ['市外局番・市内局番・番号の 3 つの欄に分ける', '「ハイフンなしで入力してください」と求める', '数値の欄（NumberInput）を使い、先頭の 0 をなくす'],
    sources: [govuk('phone-numbers', 'Phone numbers'), PURPOSE],
    html: '<tl-input id="phone" label="電話番号" description="確認が必要なときに、ご連絡します。例：03-1234-5678" type="tel" name="phone" autocomplete="tel" required></tl-input>',
  },
  {
    name: 'email-field',
    why: ['確かめ方は、確認の画面で見せることと、確認のメールを送ることです。', '全角の「＠」や前後の空白は、読み取るときに直します。'],
    accepts: [['ｎａｍｅ＠ｅｘａｍｐｌｅ．ｃｏｍ', 'name@example.com'], [' name@example.com ', 'name@example.com']],
    avoid: ['同じアドレスを 2 回入力させ、貼り付けを禁じる', '`+` や長いドメインを誤りにする', '登録の有無を、エラーの文で知らせてしまう'],
    sources: [govuk('email-addresses', 'Email addresses'), PURPOSE],
    html: '<tl-input id="email" label="メールアドレス" description="受け付けたことを、メールでお知らせします。" inputmode="email" name="email" autocomplete="email" required></tl-input>',
  },
  {
    name: 'birth-date-field',
    why: ['覚えている日付は、カレンダーで探すより打つほうが早く済みます。', '西暦と和暦のどちらで覚えていても入力できます。読み取った日付を両方で見せるので、間違いに気付けます。'],
    accepts: [['平成2年4月1日', '1990-04-01'], ['Ｓ６４．１．７', '1989-01-07'], ['19900401', '1990-04-01']],
    avoid: ['何十年も前まで、カレンダーを戻らせる', '100 個を超える「年」の一覧から選ばせる', '元号を選んでからでないと、年を入力できない'],
    sources: [govuk('dates', 'Dates'), AUTOFILL, PURPOSE],
    html: '<tl-input id="birth-date" label="生年月日" description="例：1990年4月1日、平成2年4月1日、19900401" name="birth-date" autocomplete="bday" required></tl-input>',
  },
  {
    name: 'company-fields',
    why: ['法人番号は 13 桁で、先頭の 1 桁から打ち間違いを見分けられます。実在する法人かどうかは分かりません。', '番号を知らない人も多いので、任意にして、調べる先を示します。', '`T` から始まる登録番号を貼り付けても、13 桁の数字を読み取ります。'],
    accepts: [['８７００１１０００５９０１', '8700110005901'], ['T8-7001-1000-5901', '8700110005901']],
    avoid: ['「（株）」か「株式会社」かの違いで誤りにする', '法人番号がないと進めなくする（個人事業主には法人番号がない）'],
    sources: [{ title: '国税庁 法人番号公表サイト「チェックデジットの計算」', href: 'https://www.houjin-bangou.nta.go.jp/documents/checkdigit.pdf' }, AUTOFILL],
    html: `<tl-stack>
  <tl-input id="company-name" label="法人名" description="「株式会社」なども含めて、登記のとおりに入力してください。" name="company" autocomplete="organization" required></tl-input>
  <tl-input id="company-number" label="法人番号（任意）" description="13 桁の数字です。" name="company-number" inputmode="numeric" autocomplete="off"></tl-input>
</tl-stack>`,
  },
  {
    name: 'bank-account-fields',
    why: ['口座番号は計算に使わない番号なので、文字の欄で受け取り、先頭の 0 を残します。', '名義は、ひらがなや半角のカナでも受け取ります。送り先の仕様に合わせる変換は、送る側で行います。', 'ゆうちょ銀行は、通帳の記号と番号ではなく、振込用の店名と口座番号を使います。'],
    accepts: [['１２３－４５６', '0123456'], ['やまだ　はなこ', 'ヤマダ ハナコ'], ['ｶ)ﾐﾎﾝ', 'カ)ミホン']],
    avoid: ['数値の欄（NumberInput）を使い、先頭の 0 をなくす', '「半角カナで入力してください」と求める', '口座の番号を、メールで送ってもらう'],
    sources: [govuk('bank-details', 'Bank details'), { title: 'ゆうちょ銀行「記号・番号から振込用の店名・預金種目・口座番号を調べる」', href: 'https://www.jp-bank.japanpost.jp/kojin/sokin/furikomi/kouza/kj_sk_fm_kz_1.html' }],
    html: `<tl-stack>
  <tl-input id="bank-name" label="金融機関" name="bank" autocomplete="off" required></tl-input>
  <tl-input id="bank-branch" label="支店" description="ゆうちょ銀行は、振込用の店名を入力してください。" name="branch" autocomplete="off" required></tl-input>
  <tl-radio-group label="預金の種類" name="kind" value="普通" orientation="horizontal">
    <option value="普通">普通</option>
    <option value="当座">当座</option>
  </tl-radio-group>
  <tl-input id="bank-number" label="口座番号" description="7 桁に足りないときは、先頭に 0 を補って受け取ります。" name="number" inputmode="numeric" autocomplete="off" required></tl-input>
  <tl-input id="bank-holder" label="口座名義（カナ）" description="通帳に書かれたとおりに入力してください。" name="holder" autocomplete="off" required></tl-input>
</tl-stack>`,
  },
  {
    name: 'consent-fields',
    why: ['何に同意するのかを読めるように、本文へのリンクを先に置きます。', '断れるものを分けて、断っても困らないことを書きます。'],
    accepts: [],
    avoid: ['はじめから選ばれた状態にする', '規約への同意とお知らせの受信を、1 つの欄で尋ねる', '「お知らせを希望しない」のように、選ぶと逆の意味になる文にする', '最後まで読まないと、ボタンを押せなくする'],
    sources: [{ title: 'WCAG 2.2 達成基準 3.3.2「ラベル又は説明」', href: 'https://waic.jp/translations/WCAG22/Understanding/labels-or-instructions.html' }],
    html: `<tl-stack>
  <tl-link href="/terms" external>利用規約を読む</tl-link>
  <tl-checkbox id="consent-terms" label="利用規約に同意する" name="terms" required></tl-checkbox>
  <tl-checkbox id="consent-news" label="新しい機能のお知らせをメールで受け取る（任意）" description="受け取らなくても、申し込めます。後から設定で変えられます。" name="news"></tl-checkbox>
</tl-stack>`,
  },
];
