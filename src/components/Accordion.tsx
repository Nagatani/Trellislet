import { useId, useState, type ReactNode } from 'react';
import { cx } from './lib/cx';
import { ChevronDownIcon } from './lib/icons';
import styles from './Accordion.module.css';

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** 複数を同時に開けるか。 */
  multiple?: boolean;
  value?: string[] | undefined;
  defaultValue?: string[] | undefined;
  onValueChange?: ((value: string[]) => void) | undefined;
  variant?: 'line' | 'card';
  size?: 'sm' | 'md' | 'lg';
  /** 見出しの階層。ページの構造に合わせる。 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export function Accordion({
  items,
  multiple = false,
  value: valueProp,
  defaultValue = [],
  onValueChange,
  variant = 'line',
  size = 'md',
  headingLevel = 3,
  className,
}: AccordionProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const Heading = `h${headingLevel}` as const;

  const toggle = (item: string) => {
    const next = value.includes(item)
      ? value.filter((other) => other !== item)
      : multiple
        ? [...value, item]
        : [item];
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div className={cx(styles.root, className)} data-variant={variant} data-size={size}>
      {items.map((item, index) => {
        const open = value.includes(item.value);
        return (
          <div key={item.value} className={styles.item}>
            <Heading className={styles.heading}>
              <button
                type="button"
                id={`${id}-${index}`}
                className={styles.trigger}
                aria-expanded={open}
                aria-controls={`${id}-${index}-panel`}
                disabled={item.disabled}
                onClick={() => toggle(item.value)}
              >
                {item.title}
                <ChevronDownIcon className={styles.chevron} />
              </button>
            </Heading>
            <div
              id={`${id}-${index}-panel`}
              role="region"
              aria-labelledby={`${id}-${index}`}
              className={styles.panel}
              data-open={open || undefined}
              inert={!open}
            >
              <div className={styles.clip}>
                <div className={styles.content}>{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
