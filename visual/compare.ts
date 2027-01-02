/** 画像の比較。ブラウザの中で動くので、外の変数を参照しないこと。 */
import type { Cell } from './scene.ts';

export interface Shot {
  /** PNG の base64。 */
  png: string;
  cells: Cell[];
}

export interface CellDiff {
  label: string;
  kind: 'changed' | 'added' | 'removed';
  /** 色が違う点の数。 */
  pixels: number;
  /** 色の差の最大（0〜255）。 */
  peak: number;
  /** 前・後・違いを横に並べた画像（PNG の base64）。 */
  image: string;
}

/** 同じ名前のセルどうしを比べ、違うものだけを返す。位置がずれただけのセルは違いとしない。 */
export async function compareShots([before, after]: [Shot, Shot]): Promise<CellDiff[]> {
  const load = async ({ png }: Shot) =>
    createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob(), { colorSpaceConversion: 'none' });
  const sources = { before: await load(before), after: await load(after) };
  const canvas = (width: number, height: number) => {
    const element = document.createElement('canvas');
    element.width = width;
    element.height = height;
    return { element, context: element.getContext('2d', { willReadFrequently: true })! };
  };
  const crop = (source: ImageBitmap, cell: Cell) => {
    const width = Math.round(cell.width);
    const height = Math.round(cell.height);
    const { element, context } = canvas(width, height);
    context.drawImage(source, -Math.round(cell.x), -Math.round(cell.y));
    return { element, width, height, data: context.getImageData(0, 0, width, height).data };
  };
  const diffs: CellDiff[] = [];
  for (const label of new Set([...before.cells, ...after.cells].map((cell) => cell.label))) {
    const old = before.cells.find((cell) => cell.label === label);
    const now = after.cells.find((cell) => cell.label === label);
    const a = old && crop(sources.before, old);
    const b = now && crop(sources.after, now);
    const width = Math.max(a?.width ?? 0, b?.width ?? 0);
    const height = Math.max(a?.height ?? 0, b?.height ?? 0);
    const marks = new ImageData(width, height);
    let pixels = 0;
    let peak = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const at = (image: typeof a, channel: number) =>
          image && x < image.width && y < image.height ? image.data[(y * image.width + x) * 4 + channel]! : -1;
        const gap = Math.max(...[0, 1, 2].map((channel) => Math.abs(at(a, channel) - at(b, channel))));
        const same = gap === 0;
        if (!same) pixels++;
        peak = Math.max(peak, gap);
        marks.data.set(same ? [255, 255, 255, 255] : [220, 0, 80, 255], (y * width + x) * 4);
      }
    }
    // 半透明を重ねたときの丸めで、ごく少ない点の色が 1 段階だけ揺れることがある。広い面なら 1 段階でも違いとする
    // 前のセルが増減して位置が動くと、角丸のにじみ方も少し変わる
    const moved = old && now && (old.x !== now.x || old.y !== now.y);
    if (pixels === 0 || (pixels <= 16 && peak <= (moved ? 16 : 2))) continue;
    const { element, context } = canvas(width * 3 + 16, height);
    context.fillStyle = '#888';
    context.fillRect(0, 0, element.width, height);
    if (a) context.drawImage(a.element, 0, 0);
    if (b) context.drawImage(b.element, width + 8, 0);
    context.putImageData(marks, width * 2 + 16, 0);
    diffs.push({ label, pixels, peak, kind: !a ? 'added' : !b ? 'removed' : 'changed', image: element.toDataURL('image/png').split(',')[1]! });
  }
  return diffs;
}
