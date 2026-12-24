// src/components から `npm run generate` で生成。直接編集しない。
import { useState } from 'react';

/** `value` があれば制御、なければ `defaultValue` から始まる非制御として振る舞う状態。 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: T) => {
    if (Object.is(next, current)) return;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set];
}
