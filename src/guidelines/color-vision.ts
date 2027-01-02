/** 色の見え方の違いを計算で再現し、色どうしの見分けやすさを調べる。 */
import type { Rgb } from './contrast.ts';

export type Vision = 'normal' | 'protan' | 'deutan' | 'tritan';

/**
 * 赤・緑・青の感じ方が欠けているときの変換（Machado ほか 2009 年、強さ 1.0）。光の量に直した RGB に掛ける。
 * https://doi.org/10.1109/TVCG.2009.113
 */
const MATRICES: Readonly<Record<Exclude<Vision, 'normal'>, readonly Rgb[]>> = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};

const apply = (rows: readonly Rgb[], [x, y, z]: Rgb) => rows.map(([a, b, c]) => a * x + b * y + c * z) as Rgb;

/** 見え方を変えた色を、人が感じる差に近い OKLab で返す。 */
function perceived(rgb: Rgb, vision: Vision): Rgb {
  let linear = rgb.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4)) as Rgb;
  if (vision !== 'normal') linear = apply(MATRICES[vision], linear).map((value) => Math.min(1, Math.max(0, value))) as Rgb;
  const cones = apply([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], linear).map(Math.cbrt) as Rgb;
  return apply([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]], cones);
}

/** 2 色の見た目の差。0 は同じ。0.02 くらいから、並べたときに違いが分かる。 */
export function colorDifference(a: Rgb, b: Rgb, vision: Vision = 'normal'): number {
  const [p, q] = [perceived(a, vision), perceived(b, vision)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}
