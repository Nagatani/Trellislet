// src/components から `npm run generate` で生成。直接編集しない。
import { ChartFrame, type ChartProps } from './ChartFrame';
export type { ChartReference, ChartSeries } from './lib/chart';

export interface LineChartProps extends ChartProps {
  /** 縦軸を 0 から始める。省くと、変化が見えるように値の範囲に合わせる。 */
  zero?: boolean;
}

/** 時間に沿った変化を、線の傾きで見せる。 */
export function LineChart(props: LineChartProps) {
  return <ChartFrame kind="line" {...props} />;
}
