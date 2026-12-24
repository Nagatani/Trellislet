// src/components から `npm run generate` で生成。直接編集しない。
import { Fragment, type ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import './Kbd.css';

export interface KbdProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** キー。同時に押すものは配列で渡す。 */
  keys: string | string[];
  size?: 'sm' | 'md' | 'lg';
}

/** キーボードのキーを示す。 */
export function Kbd({ keys, size = 'md', className, ...rest }: KbdProps) {
  return (
    <span {...rest} className={cx('tl-kbd', className)} data-size={size}>
      {[keys].flat().map((key, index) => (
        <Fragment key={`${index}-${key}`}>
          {index > 0 && <span className="tl-kbd__plus">+</span>}
          <kbd className="tl-kbd__key">{key}</kbd>
        </Fragment>
      ))}
    </span>
  );
}
