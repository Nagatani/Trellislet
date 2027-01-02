/** アクセシビリティの自動検査の条件。 */

/** 部品ではなく、ページ全体に向けた規則。見本を並べた画面では意味を持たない。 */
export const PAGE_RULES = [
  'bypass', 'heading-order', 'landmark-no-duplicate-banner', 'landmark-one-main', 'landmark-unique', 'page-has-heading-one', 'region',
];

/** 色だけを調べ直すときの規則。テーマを変えても、ほかの結果は変わらない。 */
export const COLOR_RULES = ['color-contrast'];

const MEASURED = '背景に模様や重なりがあり、axe では色を決められない。全テーマの明暗で、描いた画面の色を測って 4.5:1 以上と確かめた（2027-01-03）';

const TEXT_TOKENS = '目盛りや値の文字が線や棒に近く、axe では背景を決められない。文字の色は --tl-text と --tl-text-muted だけで、どの面の上でも 4.5:1 以上になることを tests/contrast.test.ts が確かめている';

/** axe が「人の確認が要る」とした箇所と、確かめた結果。キーは「部品の ID / 規則」。出なくなったら外す（残っていると検査が失敗する）。 */
export const REVIEWED: Readonly<Record<string, string>> = {
  'bar-chart / color-contrast': TEXT_TOKENS,
  'clause-list / duplicate-id-aria': '条の ID は利用者が渡す。同じ見本を 1 画面に並べたために重なっただけで、部品の中では重ならない',
  'document-sheet / color-contrast': MEASURED,
  'file-upload / form-field-multiple-labels': '欄の名前と「ファイルを選ぶか…」の両方を、見えるとおりに読み上げの名前に含めている',
  'heading / color-contrast': MEASURED,
  'line-chart / color-contrast': TEXT_TOKENS,
  'prose / color-contrast': MEASURED,
  'side-nav / color-contrast': MEASURED,
  'stepper / color-contrast': MEASURED,
  'tabs / color-contrast': MEASURED,
  'tooltip / color-contrast': '押す部品に重なるため、axe では背景を決められない。Web Components 版だけで出るが、見た目は React 版と同じで、React 版は axe の計算に通っている',
};
