// src/components から `npm run generate` で生成。直接編集しない。
import { useState, type KeyboardEvent } from 'react';
import { TextInput, type TextInputProps } from './TextInput';
import { fitTime, parseTime, toMinutes } from './lib/time';
import { useControllable } from './lib/useControllable';
import { useLocale } from './lib/useLocale';

export { parseTime } from './lib/time';

export interface TimeInputProps extends Omit<TextInputProps, 'value' | 'defaultValue' | 'type' | 'min' | 'max' | 'step' | 'clearable' | 'clearLabel'> {
  /** `HH:MM`。未入力は空文字。 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 一番早い時刻（`HH:MM`）。 */
  min?: string;
  /** 一番遅い時刻（`HH:MM`）。 */
  max?: string;
  /** 刻み（分）。打った時刻は、近い刻みにそろえる。 */
  step?: number;
  /** 翌日の時刻を `25:00` のように書けるようにする。 */
  over24?: boolean;
}

/** 手で打つ時刻の欄。「930」「9時半」「午後3時」も読み取る。 */
export function TimeInput({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  min,
  max,
  step = 1,
  over24 = false,
  name,
  disabled,
  readOnly,
  placeholder = '09:00',
  onBlur,
  onKeyDown,
  ...rest
}: TimeInputProps) {
  const { lang, t } = useLocale();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  /** 入力中の文字。確定すると消え、整形した時刻を表示する。 */
  const [draft, setDraft] = useState<string>();
  const limits = { min, max, step, over24 };
  const change = (next: string) => {
    setDraft(undefined);
    if (next !== value) setValue(next);
  };
  const commit = () => {
    if (draft === undefined) return;
    const time = draft.trim() === '' ? '' : parseTime(draft, over24);
    // 読み取れない文字は、直前の値に戻す
    change(time === undefined ? value : time && fitTime(toMinutes(time), limits));
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || disabled || readOnly) return;
    const minutes = { ArrowUp: step, ArrowDown: -step, PageUp: 60, PageDown: -60 }[event.key];
    if (minutes) {
      event.preventDefault();
      const base = (draft !== undefined && parseTime(draft, over24)) || value;
      change(fitTime(base ? toMinutes(base) + minutes : min ? toMinutes(min) : 9 * 60, limits));
    } else if (event.key === 'Enter') commit();
  };
  return (
    <>
      <TextInput
        {...rest}
        role="spinbutton"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={draft ?? value}
        disabled={disabled}
        readOnly={readOnly}
        aria-valuenow={value ? toMinutes(value) : undefined}
        aria-valuetext={value ? t('{hour}時{minute}分', { hour: Number(value.slice(0, 2)), minute: lang.startsWith('ja') ? Number(value.slice(3)) : value.slice(3) }) : t('未入力')}
        aria-valuemin={min ? toMinutes(min) : undefined}
        aria-valuemax={max ? toMinutes(max) : undefined}
        onValueChange={setDraft}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          commit();
          onBlur?.(event);
        }}
      />
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </>
  );
}
