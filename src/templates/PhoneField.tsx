import { TextInput } from '../components';
import { readPhone } from './formats';

/** 欄の id → 誤りの文。 */
export const validatePhone = (phone: string, id = 'phone') => ({
  [id]: readPhone(phone) ? undefined : '電話番号を、市外局番から入力してください',
});

export interface PhoneFieldProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  errors?: Partial<Record<string, string>>;
  /** 何に使うか。 */
  reason?: string;
}

/** 電話番号。1 つの欄で受け取り、区切り方は問わない。送る値は `readPhone` でそろえる。 */
export function PhoneField({ id = 'phone', value, onValueChange, errors = {}, reason = '確認が必要なときに、ご連絡します。' }: PhoneFieldProps) {
  return <TextInput id={id} label="電話番号" description={`${reason}例：03-1234-5678`} type="tel" autoComplete="tel" required value={value} onValueChange={onValueChange} error={errors[id]} />;
}
