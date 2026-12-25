// src/components から `npm run generate` で生成。直接編集しない。
import { useLayoutEffect, type RefObject } from 'react';
import { computePosition, type Side } from './position';

export { computePosition, type Side } from './position';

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
