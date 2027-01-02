import { Link, Stack, TextInput } from '../components';
import { readCorporateNumber } from './formats';

export interface Company {
  name: string;
  number: string;
}

export const EMPTY_COMPANY: Company = { name: '', number: '' };

/** 欄の id → 誤りの文。法人番号は、書いてあるときだけ確かめる。 */
export const validateCompany = ({ name, number }: Company, id = 'company') => ({
  [`${id}-name`]: name.trim() ? undefined : '法人名を入力してください',
  [`${id}-number`]: !number.trim() || readCorporateNumber(number) ? undefined : '法人番号の 13 桁の数字を確かめてください',
});

export const normalizeCompany = ({ name, number }: Company): Company => ({ name: name.trim(), number: readCorporateNumber(number) ?? '' });

export interface CompanyFieldsProps {
  id?: string;
  value: Company;
  onValueChange: (value: Company) => void;
  errors?: Partial<Record<string, string>>;
}

/** 法人名と法人番号。番号を知らなくても進められる。 */
export function CompanyFields({ id = 'company', value, onValueChange, errors = {} }: CompanyFieldsProps) {
  return (
    <Stack>
      <TextInput
        id={`${id}-name`}
        label="法人名"
        description="「株式会社」なども含めて、登記のとおりに入力してください。"
        autoComplete="organization"
        required
        value={value.name}
        onValueChange={(name) => onValueChange({ ...value, name })}
        error={errors[`${id}-name`]}
      />
      <TextInput
        id={`${id}-number`}
        label="法人番号（任意）"
        description={<>13 桁の数字です。<Link href="https://www.houjin-bangou.nta.go.jp/" external>国税庁のサイトで調べる</Link></>}
        inputMode="numeric"
        autoComplete="off"
        value={value.number}
        onValueChange={(number) => onValueChange({ ...value, number })}
        error={errors[`${id}-number`]}
      />
    </Stack>
  );
}
