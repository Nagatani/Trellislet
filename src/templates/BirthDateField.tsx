import { TextInput } from '../components';
import { formatDate, readDate } from './formats';

/** 欄の id → 誤りの文。 */
export const validateBirthDate = (text: string, id = 'birth-date') => {
  const date = readDate(text);
  return {
    [id]: !date ? '生年月日を「1990年4月1日」か「平成2年4月1日」のように入力してください' : date > new Date().toISOString().slice(0, 10) ? '生年月日には、今日までの日付を入力してください' : undefined,
  };
};

export interface BirthDateFieldProps {
  id?: string;
  /** 打たれた文字。送る値は `readDate` で `1990-04-01` の形にする。 */
  value: string;
  onValueChange: (value: string) => void;
  errors?: Partial<Record<string, string>>;
}

/** 生年月日。西暦でも和暦でも受け取り、読み取った日付をその場で見せる。 */
export function BirthDateField({ id = 'birth-date', value, onValueChange, errors = {} }: BirthDateFieldProps) {
  const date = readDate(value);
  return (
    <TextInput
      id={id}
      label="生年月日"
      description={date ? `${formatDate(date)}として受け取ります` : '例：1990年4月1日、平成2年4月1日、19900401'}
      autoComplete="bday"
      required
      value={value}
      onValueChange={onValueChange}
      error={errors[id]}
    />
  );
}
