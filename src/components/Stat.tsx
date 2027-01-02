import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from './lib/cx';
import { MinusIcon, TrendDownIcon, TrendUpIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import { Skeleton } from './Skeleton';
import styles from './Stat.module.css';

const ICONS = { up: TrendUpIcon, down: TrendDownIcon, flat: MinusIcon };
const TREND_LABEL = { up: '増加', down: '減少', flat: '横ばい' };

export interface StatProps extends ComponentPropsWithRef<'div'> {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** 前の期との差。「+12.4%」など。 */
  change?: ReactNode;
  trend?: 'up' | 'down' | 'flat';
  /** 良し悪しの色。省くと増加が緑、減少が赤。費用など減るほど良い値では指定する。 */
  tone?: 'positive' | 'negative' | 'neutral';
  note?: ReactNode;
  icon?: ReactNode;
  variant?: 'outline' | 'plain' | 'band';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

/** 1 つの数値を大きく示す。 */
export function Stat({
  label,
  value,
  unit,
  change,
  trend = 'flat',
  tone = trend === 'up' ? 'positive' : trend === 'down' ? 'negative' : 'neutral',
  note,
  icon,
  variant = 'outline',
  size = 'md',
  loading = false,
  className,
  ...rest
}: StatProps) {
  const { t } = useLocale();
  const Trend = ICONS[trend];
  return (
    <div {...rest} className={cx(styles.root, className)} data-variant={variant} data-size={size} aria-busy={loading || undefined}>
      <p className={styles.label}>
        {icon}
        {label}
      </p>
      {loading ? (
        <Skeleton variant="rect" height="2.5em" />
      ) : (
        <p className={styles.value}>
          {value}
          {unit && <span className={styles.unit}>{unit}</span>}
        </p>
      )}
      {(change || note) && !loading && (
        <p className={styles.detail}>
          {change && (
            <span className={styles.change} data-tone={tone}>
              <Trend aria-hidden={undefined} role="img" aria-label={t(TREND_LABEL[trend])} />
              {change}
            </span>
          )}
          {note && <span className={styles.note}>{note}</span>}
        </p>
      )}
    </div>
  );
}
