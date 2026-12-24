// src/components から `npm run generate` で生成。直接編集しない。
import { useLayoutEffect, type RefObject } from 'react';

export type Side = 'top' | 'bottom' | 'left' | 'right';

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const MARGIN = 8;

/** 基準要素の隣に置く座標を求める。入りきらない場合は反対側へ反転し、画面内に収める。 */
export function computePosition(
  anchor: Box,
  floating: { width: number; height: number },
  viewport: { width: number; height: number },
  { side, align, gap }: { side: Side; align: 'start' | 'center'; gap: number },
) {
  const room: Record<Side, number> = {
    top: anchor.top - gap - floating.height,
    bottom: viewport.height - (anchor.top + anchor.height + gap + floating.height),
    left: anchor.left - gap - floating.width,
    right: viewport.width - (anchor.left + anchor.width + gap + floating.width),
  };
  const opposite = OPPOSITE[side];
  const actual = room[side] < MARGIN && room[opposite] > room[side] ? opposite : side;

  let left: number;
  let top: number;
  if (actual === 'top' || actual === 'bottom') {
    left = align === 'start' ? anchor.left : anchor.left + (anchor.width - floating.width) / 2;
    top = actual === 'top' ? anchor.top - gap - floating.height : anchor.top + anchor.height + gap;
  } else {
    left = actual === 'left' ? anchor.left - gap - floating.width : anchor.left + anchor.width + gap;
    top = align === 'start' ? anchor.top : anchor.top + (anchor.height - floating.height) / 2;
  }
  const clamp = (value: number, size: number, limit: number) =>
    Math.max(MARGIN, Math.min(value, limit - size - MARGIN));
  return {
    side: actual,
    left: clamp(left, floating.width, viewport.width),
    top: clamp(top, floating.height, viewport.height),
  };
}

/**
 * 開いている間、浮動要素を Popover API で最前面レイヤーに出し、基準要素の隣へ追従させる。
 * 最前面レイヤーにあるので、祖先の `overflow` や `z-index` に影響されない。
 */
export function useFloating(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  floatingRef: RefObject<HTMLElement | null>,
  { side = 'bottom', align = 'center', gap = 6, matchWidth = false }: {
    side?: Side;
    align?: 'start' | 'center';
    gap?: number;
    matchWidth?: boolean;
  } = {},
) {
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const floating = floatingRef.current;
    if (!open || !anchor || !floating) return;

    floating.showPopover?.();
    const update = () => {
      const rect = anchor.getBoundingClientRect();
      if (matchWidth) floating.style.minWidth = `${rect.width}px`;
      const next = computePosition(
        rect,
        { width: floating.offsetWidth, height: floating.offsetHeight },
        { width: document.documentElement.clientWidth, height: window.innerHeight },
        { side, align, gap },
      );
      floating.style.left = `${next.left}px`;
      floating.style.top = `${next.top}px`;
      floating.dataset.side = next.side;
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      if (floating.isConnected) floating.hidePopover?.();
    };
  }, [open, anchorRef, floatingRef, side, align, gap, matchWidth]);
}
