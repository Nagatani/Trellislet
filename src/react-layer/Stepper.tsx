// src/components から `npm run generate` で生成。直接編集しない。
import type { ReactNode } from 'react';
import { cx } from './lib/cx';
import { CheckIcon, CloseIcon } from './lib/icons';
import { useLocale } from './lib/useLocale';
import './Stepper.css';

export interface StepItem {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  /** 差し戻しや入力の不備。 */
  error?: boolean;
}

export interface StepperProps {
  steps: StepItem[];
  /** 今の段階の番号（0 から）。`steps.length` を渡すとすべて完了。 */
  current: number;
  /** 渡すと、済んだ段階を押して戻れる。 */
  onStepClick?: ((index: number) => void) | undefined;
  /** `circle` は丸い番号、`arrow` は矢羽根、`bar` は細い帯。 */
  variant?: 'circle' | 'arrow' | 'bar';
  orientation?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const STATE_LABEL = { done: '完了', current: '現在', todo: '未着手', error: '要確認' };

/** 申請や設定など、順番のある手続きの今の位置を示す。 */
export function Stepper({
  steps,
  current,
  onStepClick,
  variant = 'circle',
  orientation = 'horizontal',
  size = 'md',
  label = '手順',
  className,
}: StepperProps) {
  const { t } = useLocale();
  label = t(label);
  return (
    <ol
      aria-label={label}
      className={cx('tl-stepper', className)}
      data-variant={variant}
      data-orientation={variant === 'arrow' ? 'horizontal' : orientation}
      data-size={size}
    >
      {steps.map((step, index) => {
        const state = step.error ? 'error' : index < current ? 'done' : index === current ? 'current' : 'todo';
        const body = (
          <>
            {variant !== 'bar' && (
              <span className="tl-stepper__marker" aria-hidden="true">
                {state === 'done' ? <CheckIcon /> : state === 'error' ? <CloseIcon /> : index + 1}
              </span>
            )}
            <span className="tl-stepper__text">
              <span className="tl-stepper__label">{step.label}</span>
              <span className="tl-stepper__state">{t('（{state}）', { state: t(STATE_LABEL[state]) })}</span>
              {step.description && <span className="tl-stepper__description">{step.description}</span>}
            </span>
          </>
        );
        return (
          <li
            key={step.id}
            className="tl-stepper__step"
            data-state={state}
            data-passed={index < current || undefined}
            aria-current={index === current ? 'step' : undefined}
          >
            {onStepClick && index < current ? (
              <button type="button" className="tl-stepper__body" onClick={() => onStepClick(index)}>
                {body}
              </button>
            ) : (
              <span className="tl-stepper__body">{body}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
