// src/components から `npm run generate` で生成。直接編集しない。
import type { ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import './ButtonGroup.css';

export interface ButtonGroupProps extends ComponentPropsWithRef<'div'> {
  /** まとまりの読み上げ名。 */
  label: string;
  orientation?: 'horizontal' | 'vertical';
  /** すき間なくつなげる。`false` なら間を空けて並べる。 */
  attached?: boolean;
}

/** 関連する Button や IconButton をひとまとまりに見せる。 */
export function ButtonGroup({ label, orientation = 'horizontal', attached = true, className, ...rest }: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      className={cx('tl-button-group', className)}
      data-orientation={orientation}
      data-attached={attached || undefined}
    />
  );
}
