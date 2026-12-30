// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { IconSetContext, type IconSet } from './lib/icons';

export type { IconName, IconProps, IconSet } from './lib/icons';

export interface IconSetProviderProps {
  /** `icon-sets/` の既製のセットか、名前と SVG 部品の対応。`undefined` なら標準のアイコンに戻す。 */
  icons?: IconSet | undefined;
  children: ReactNode;
}

const DEFAULT: IconSet = {};

/** 内側にあるすべての部品のアイコン（×、チェック、矢印、状態など）をまとめて差し替える。 */
export function IconSetProvider({ icons = DEFAULT, children }: IconSetProviderProps) {
  return <IconSetContext value={icons}>{children}</IconSetContext>;
}
