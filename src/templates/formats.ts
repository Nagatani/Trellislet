/**
 * 入力された文字を読み取る。全角と半角、ハイフンや空白の違いは、誤りとせずにここでそろえる。
 * 読み取れないときは `undefined` を返す。外部への通信はしない。
 */

/** ハイフンとして打たれやすい文字。長音の「ー」も、数字の並びの中では区切りとみなす。 */
const SEPARATORS = /[\s\-‐‑‒–—―−ー()./・]/g;

/** 数字の並びから、区切りを除く。 */
const compact = (text: string) => text.normalize('NFKC').replace(SEPARATORS, '');

/** 郵便番号。`〒１００－０００１` → `1000001` */
export function readPostalCode(text: string): string | undefined {
  const digits = compact(text).replace(/^〒/, '');
  return /^\d{7}$/.test(digits) ? digits : undefined;
}

/** `1000001` → `100-0001` */
export const formatPostalCode = (digits: string) => `${digits.slice(0, 3)}-${digits.slice(3)}`;

/** 電話番号。`０９０（１２３４）５６７８` と `+81 90-1234-5678` → `09012345678`。国外の番号は `+` から始まるまま返す。 */
export function readPhone(text: string): string | undefined {
  const digits = compact(text).replace(/^\+810?/, '0');
  return /^(0\d{9,10}|\+[1-9]\d{6,14})$/.test(digits) ? digits : undefined;
}

/** メールアドレス。届くかどうかは、確認のメールを送って確かめる。 */
export function readEmail(text: string): string | undefined {
  const address = text.normalize('NFKC').trim();
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(address) && address.length <= 254 ? address : undefined;
}

/** ふりがな。ひらがなと半角のカタカナを、全角のカタカナにする。`やまだ` と `ﾔﾏﾀﾞ` → `ヤマダ` */
export function readKana(text: string): string | undefined {
  const kana = text.normalize('NFKC').trim().replace(/[ぁ-ゖ]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0x60));
  return /^[ァ-ヺー・\s]+$/.test(kana) ? kana : undefined;
}

/** 口座名義のカナ。カナのほかに、英数字と記号を含む法人名も読み取る。 */
export function readAccountName(text: string): string | undefined {
  const name = text.normalize('NFKC').trim().toUpperCase().replace(/[ぁ-ゖ]/g, (char) => String.fromCharCode(char.charCodeAt(0) + 0x60));
  return /^[ァ-ヺー・A-Z0-9\s().,/「」-]+$/.test(name) ? name : undefined;
}

/** 決まった桁数の番号。足りない桁は、先頭に 0 を補う。 */
export function readNumber(text: string, length: number, { pad = false } = {}): string | undefined {
  const digits = compact(text);
  if (!/^\d+$/.test(digits) || digits.length > length) return undefined;
  return digits.length === length ? digits : pad ? digits.padStart(length, '0') : undefined;
}

/** 法人番号（13 桁）。先頭の 1 桁で、打ち間違いを見分ける。`T` から始まる登録番号も読み取る。 */
export function readCorporateNumber(text: string): string | undefined {
  const digits = compact(text).replace(/^T/i, '');
  if (!/^\d{13}$/.test(digits)) return undefined;
  // 国税庁が公開している計算。後ろから数えて偶数の桁は 2 倍して足し、9 で割った余りを 9 から引く
  const sum = [...digits.slice(1)].reverse().reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 2 : 1), 0);
  return Number(digits[0]) === 9 - (sum % 9) ? digits : undefined;
}

/** 元号の 1 年の、前の年。 */
const ERAS: Record<string, number> = { 明治: 1867, 大正: 1911, 昭和: 1925, 平成: 1988, 令和: 2018, M: 1867, T: 1911, S: 1925, H: 1988, R: 2018 };

/** 日付。`平成2年4月1日` `H2.4.1` `1990/4/1` `19900401` → `1990-04-01` */
export function readDate(text: string): string | undefined {
  const plain = text.normalize('NFKC').trim().toUpperCase().replace('元年', '1年').replace(/[‐‑‒–—―−ー]/g, '-');
  const [, era = '', year = '', month = '', day = ''] =
    plain.match(/^(明治|大正|昭和|平成|令和|[MTSHR])?\s*(\d{1,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/) ??
    plain.match(/^()(\d{4})(\d{2})(\d{2})$/) ??
    [];
  if (!year || (!era && year.length < 4)) return undefined;
  const date = new Date(Date.UTC(Number(year) + (ERAS[era] ?? 0), Number(month) - 1, Number(day)));
  return date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day) ? date.toISOString().slice(0, 10) : undefined;
}

/** `1990-04-01` → `1990年4月1日（平成2年）` */
export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  const year = new Intl.DateTimeFormat('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
  return `${new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long', timeZone: 'UTC' }).format(date)}（${year}）`;
}

const PREFECTURES =
  '北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');

/** 都道府県。`東京` → `東京都` */
export function readPrefecture(text: string): string | undefined {
  const name = text.normalize('NFKC').trim();
  return PREFECTURES.find((item) => item === name || (item !== '北海道' && item.slice(0, -1) === name));
}
