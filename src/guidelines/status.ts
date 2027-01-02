/**
 * 部品の成熟度と、廃止する予定のもの。
 *
 * - 試験中：使えるが、props や見た目を、予告なしに変えることがある。
 * - 安定：3 形式があり、操作のテストとアクセシビリティの自動検査を通っている。変えるときは、先に予告する。
 * - 廃止予定：代わりがある。次のメジャー版でなくなる。
 */
export type Maturity = 'experimental' | 'stable' | 'deprecated';

export const MATURITY_LABELS: Readonly<Record<Maturity, string>> = { experimental: '試験中', stable: '安定', deprecated: '廃止予定' };

/** 試験中の部品（React 版の名前）。マイナー版を 1 つ以上はさみ、API を変えずに済んだら外す。 */
export const EXPERIMENTAL: readonly string[] = ['ErrorSummary', 'DateRangePicker', 'TimeInput', 'Stack', 'Inline', 'Grid', 'Container', 'Sparkline', 'BarChart', 'LineChart', 'ChatLog', 'ChatMessage', 'ChatComposer', 'AiLabel'];

/**
 * 廃止する予定のもの。`component` だけなら部品、`prop` まであれば props、`value` まであればその値、`token` ならトークンを指す。
 * 名前は React 版で書く。Web Components 版は、対応する名前に直して調べる。
 */
export interface Deprecation {
  component?: string;
  prop?: string;
  value?: string;
  token?: string;
  /** 予告を始めた Letforge の版。 */
  since: string;
  /** 代わりの書き方。指摘の直し方としてそのまま出る。 */
  use: string;
  /** 名前を替えるだけで同じ結果になるときの、新しい名前。`letforge check --fix` が置き換える。部品には付けられない。 */
  to?: string;
}

export const DEPRECATIONS: readonly Deprecation[] = [];

export const maturityOf = (name: string, deprecations = DEPRECATIONS): Maturity =>
  deprecations.some(({ component, prop }) => component === name && prop === undefined) ? 'deprecated'
  : EXPERIMENTAL.includes(name) ? 'experimental' : 'stable';
