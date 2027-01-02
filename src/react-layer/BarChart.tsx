// src/components から `npm run generate` で生成。直接編集しない。
import { ChartFrame, type ChartProps } from './ChartFrame';
export type { ChartReference, ChartSeries } from './lib/chart';

export interface BarChartProps extends ChartProps {
  /** `horizontal` は棒を横に伸ばす。名前が長いときや、大きい順に並べるときに使う。 */
  direction?: 'vertical' | 'horizontal';
  /** 系列を積み上げて、合計と内訳を見せる。 */
  stacked?: boolean;
  /** 棒の先に値を書く（積み上げでは合計）。棒が 12 本を超えると、読めなくなるので書かない。 */
  showValues?: boolean;
  /** 色に模様を重ねる。白黒で印刷するときに使う。強制カラーモードでは、いつも付く。 */
  patterns?: boolean;
}

/** 項目どうしの量を、棒の長さで比べる。 */
export function BarChart(props: BarChartProps) {
  return <ChartFrame kind="bar" {...props} />;
}
