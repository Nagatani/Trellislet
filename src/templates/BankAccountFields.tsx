import { Grid, RadioGroup, Stack, TextInput } from '../components';
import { readAccountName, readNumber } from './formats';

export interface BankAccount {
  bank: string;
  branch: string;
  kind: string;
  number: string;
  holder: string;
}

export const EMPTY_BANK_ACCOUNT: BankAccount = { bank: '', branch: '', kind: '普通', number: '', holder: '' };

/** 欄の id → 誤りの文。 */
export const validateBankAccount = (account: BankAccount, id = 'bank') => ({
  [`${id}-name`]: account.bank.trim() ? undefined : '金融機関の名前を入力してください',
  [`${id}-branch`]: account.branch.trim() ? undefined : '支店の名前を入力してください',
  [`${id}-number`]: readNumber(account.number, 7, { pad: true }) ? undefined : '口座番号を 7 桁までの数字で入力してください',
  [`${id}-holder`]: readAccountName(account.holder) ? undefined : '口座名義を、通帳のとおりにカナで入力してください',
});

/** 送る値にそろえる。口座番号は、足りない桁の先頭に 0 を補う。 */
export const normalizeBankAccount = (account: BankAccount): BankAccount => ({
  bank: account.bank.trim(),
  branch: account.branch.trim(),
  kind: account.kind,
  number: readNumber(account.number, 7, { pad: true }) ?? '',
  holder: readAccountName(account.holder) ?? '',
});

export interface BankAccountFieldsProps {
  id?: string;
  value: BankAccount;
  onValueChange: (value: BankAccount) => void;
  errors?: Partial<Record<string, string>>;
}

/** 振込先の口座。ほかの人の口座が入らないよう、自動入力は使わない。 */
export function BankAccountFields({ id = 'bank', value, onValueChange, errors = {} }: BankAccountFieldsProps) {
  const field = (key: keyof BankAccount, name: string) => ({
    id: `${id}-${name}`,
    value: value[key],
    onValueChange: (text: string) => onValueChange({ ...value, [key]: text }),
    required: true,
    autoComplete: 'off',
    error: errors[`${id}-${name}`],
  });
  return (
    <Stack>
      <Grid column="sm" align="start">
        <TextInput {...field('bank', 'name')} label="金融機関" description="例：みほん銀行" />
        <TextInput {...field('branch', 'branch')} label="支店" description="ゆうちょ銀行は、振込用の店名を入力してください。" />
      </Grid>
      <RadioGroup label="預金の種類" orientation="horizontal" options={['普通', '当座'].map((kind) => ({ value: kind, label: kind }))} value={value.kind} onValueChange={(kind) => onValueChange({ ...value, kind })} />
      <TextInput {...field('number', 'number')} label="口座番号" description="7 桁に足りないときは、先頭に 0 を補って受け取ります。" inputMode="numeric" />
      <TextInput {...field('holder', 'holder')} label="口座名義（カナ）" description="通帳に書かれたとおりに入力してください。例：ヤマダ ハナコ" />
    </Stack>
  );
}
