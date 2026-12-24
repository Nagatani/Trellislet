import { Fragment, type ComponentPropsWithRef } from 'react';
import { cx } from './lib/cx';
import styles from './Kbd.module.css';

export interface KbdProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** キー。同時に押すものは配列で渡す。 */
  keys: string | string[];
  size?: 'sm' | 'md' | 'lg';
}

/** キーボードのキーを示す。 */
export function Kbd({ keys, size = 'md', className, ...rest }: KbdProps) {
  return (
    <span {...rest} className={cx(styles.root, className)} data-size={size}>
      {[keys].flat().map((key, index) => (
        <Fragment key={`${index}-${key}`}>
          {index > 0 && <span className={styles.plus}>+</span>}
          <kbd className={styles.key}>{key}</kbd>
        </Fragment>
      ))}
    </span>
  );
}
