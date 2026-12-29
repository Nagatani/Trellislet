// src/components から `npm run generate` で生成。直接編集しない。
import { useLayoutEffect, useState, type RefObject } from 'react';
import { exitTime } from './motion';

/** 閉じる動きが終わるまで要素を残す。`ref` は、閉じるときに動く要素。 */
export function usePresence(open: boolean, ref: RefObject<Element | null>) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useLayoutEffect(() => {
    if (open || !mounted) return;
    const rest = exitTime(ref.current);
    if (rest === 0) {
      setMounted(false);
      return;
    }
    const timer = setTimeout(() => setMounted(false), rest);
    return () => clearTimeout(timer);
  }, [open, mounted, ref]);

  return { mounted: open || mounted, state: open ? ('open' as const) : ('closing' as const) };
}
