import { TextInput } from '../components';
import { readEmail } from './formats';

/** 欄の id → 誤りの文。 */
export const validateEmail = (email: string, id = 'email') => ({
  [id]: readEmail(email) ? undefined : 'メールアドレスを「name@example.com」のように入力してください',
});

export interface EmailFieldProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  errors?: Partial<Record<string, string>>;
  /** 何に使うか。 */
  reason?: string;
}

/** メールアドレス。2 回の入力は求めず、確認の画面で見せる。送る値は `readEmail` でそろえる。 */
export function EmailField({ id = 'email', value, onValueChange, errors = {}, reason = '受け付けたことを、メールでお知らせします。' }: EmailFieldProps) {
  return (
    <TextInput
      id={id}
      label="メールアドレス"
      description={reason}
      // type="email" は、全角の文字をブラウザが書き換えることがある。キーボードの種類だけを指定する
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      required
      value={value}
      onValueChange={onValueChange}
      error={errors[id]}
    />
  );
}
