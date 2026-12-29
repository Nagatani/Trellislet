// src/components から `npm run generate` で生成。直接編集しない。
/**
 * 閉じる動きが終わるまでのミリ秒。長さはテーマごとに違うので、要素で実際に動いているものから求める。
 * 動きがないとき（動きを減らす設定、`data-motion="none"`、テスト環境）は 0。
 */
export function exitTime(el: Element | null | undefined): number {
  const times = (el?.getAnimations?.() ?? []).map((animation) => Number(animation.effect?.getComputedTiming().endTime));
  return Math.max(0, ...times.filter(Number.isFinite));
}
