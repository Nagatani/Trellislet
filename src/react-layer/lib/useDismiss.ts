// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useRef, type RefObject } from 'react';

/** 開いている間、外側を押すか Esc で閉じる。Esc では基準の要素にフォーカスを戻す。 */
export function useDismiss(
  open: boolean,
  onClose: () => void,
  anchorRef: RefObject<HTMLElement | null>,
  floatingRef: RefObject<HTMLElement | null>,
) {
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      [anchorRef, floatingRef].some(({ current }) => current?.contains(target as Node));
    const onPointerDown = (event: PointerEvent) => {
      if (!inside(event.target)) latest.current();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing || !inside(event.target)) return;
      event.preventDefault();
      event.stopPropagation(); // 外側の Modal まで Esc で閉じないようにする
      latest.current();
      const anchor = anchorRef.current;
      (anchor?.matches('button, input') ? anchor : anchor?.querySelector<HTMLElement>('button, input'))?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, anchorRef, floatingRef]);
}
