/** WCAG 2.2 の達成基準ごとの受け持ちと、人が確かめる項目。規則のデータから作る。 */
import { CRITERIA, criterionUrl, type Criterion } from './criteria.ts';
import { SCREEN_RULES } from './inspect.ts';
import { RULES, type Rule } from './rules.ts';

export interface Coverage extends Criterion {
  /** コードの検査の規則。 */
  code: string[];
  /** 画面の検査の規則。 */
  screen: string[];
}

const covering = (rules: Readonly<Record<string, Rule>>, id: string) =>
  Object.entries(rules).flatMap(([name, { ref, also = [] }]) => (ref.criterion === id || also.includes(id) ? [name] : []));

/** A と AA のすべての達成基準。 */
export const COVERAGE: readonly Coverage[] = CRITERIA.filter(({ level }) => level !== 'AAA').map((criterion) => ({
  ...criterion,
  code: covering(RULES, criterion.id),
  screen: covering(SCREEN_RULES, criterion.id),
}));

export const NO_GUARANTEE = '検査に通り、部品を正しく使っていても、WCAG や JIS X 8341-3 への準拠は保証しません。検査で見つかるのは、問題の一部だけです。';

const link = (criterion: Criterion) => `[${criterion.id} ${criterion.title}](${criterionUrl(criterion)})`;

/** 対応表（Markdown）。 */
export function renderCoverage(): string {
  const names = (rules: string[]) => rules.map((name) => `\`${name}\``).join('、');
  return [
    '# WCAG 2.2 の達成基準と、受け持ち',
    '',
    '<!-- `npm run generate` で生成。直接編集しない。元は src/guidelines/criteria.ts と、各規則の ref・also -->',
    '',
    'レベル A と AA のすべての達成基準について、だれが受け持つかを示します。',
    '',
    `**${NO_GUARANTEE}** 表に規則や部品の説明があっても、その達成基準のすべてを満たすという意味ではありません。`,
    '',
    '- **部品**：部品が受け持つこと。決められた使い方をしたときに限ります',
    '- **コードの検査**：`letforge check`（`trellislet check`）の規則',
    '- **画面の検査**：校正パネルの規則',
    '- **人の確認**：自分の画面で確かめること。[チェックリスト](#チェックリストとして使う)として書き出せます',
    '',
    '| 達成基準 | レベル | 部品 | コードの検査 | 画面の検査 | 人の確認 |',
    '| --- | --- | --- | --- | --- | --- |',
    ...COVERAGE.map((item) => `| ${link(item)} | ${item.level} | ${item.part ?? ''} | ${names(item.code)} | ${names(item.screen)} | ${item.you ?? ''} |`),
    '',
    '## チェックリストとして使う',
    '',
    '```sh',
    'letforge guide --checklist > accessibility.md',
    '```',
    '',
    '## JIS X 8341-3 との関係',
    '',
    '- 現行の JIS X 8341-3:2016 は、WCAG 2.0 と同じ内容です。表のうち、2.1 と 2.2 で加わった項目は含みません。',
    '- WAIC は、WCAG 2.2 と同じ内容になった ISO/IEC 40500:2025 に合わせた[改正を検討しています](https://waic.jp/news/20260608/)。2027 年 1 月 3 日に調べた範囲では、改正版の公示は確認できていません。',
    '- 達成基準の名前は、[WAIC の日本語訳](https://waic.jp/translations/WCAG22/)に合わせています。',
    '',
  ].join('\n');
}

/** 人が確かめる項目。画面を作る人が、そのまま使える（Markdown）。 */
export function renderChecklist(): string {
  const list = (level: 'A' | 'AA') => COVERAGE.filter((item) => item.level === level && item.you).map((item) => `- [ ] ${item.you}（${link(item)}）`);
  return [
    '# アクセシビリティの確認',
    '',
    'コードと画面の検査では分からないことを、人が確かめるための一覧です。当てはまるものがない項目は「対象なし」と書きます。',
    '',
    NO_GUARANTEE,
    '',
    '- 確かめた人：',
    '- 日付：',
    '- 対象の画面：',
    '- ブラウザと読み上げソフト：',
    '',
    '## 先に済ませること',
    '',
    '- [ ] `letforge check` に「必須」の指摘がない',
    '- [ ] 校正パネルに「必須」の指摘がない',
    '',
    '## レベル A',
    '',
    ...list('A'),
    '',
    '## レベル AA',
    '',
    ...list('AA'),
    '',
  ].join('\n');
}
