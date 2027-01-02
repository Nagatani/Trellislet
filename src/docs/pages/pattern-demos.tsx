import { useState, type FormEvent, type ReactNode } from 'react';
import { Button, Container, DescriptionList, ErrorSummary, Heading, PageHeader, Stack } from '../../components';
import { AddressFields, EMPTY_ADDRESS, normalizeAddress, validateAddress, type AddressHint } from '../../templates/AddressFields';
import { BankAccountFields, EMPTY_BANK_ACCOUNT, normalizeBankAccount, validateBankAccount } from '../../templates/BankAccountFields';
import { BirthDateField, validateBirthDate } from '../../templates/BirthDateField';
import { CompanyFields, EMPTY_COMPANY, normalizeCompany, validateCompany } from '../../templates/CompanyFields';
import { ConsentFields, EMPTY_CONSENT, validateConsent } from '../../templates/ConsentFields';
import { EmailField, validateEmail } from '../../templates/EmailField';
import { EMPTY_NAME, NameFields, normalizeName, validateName } from '../../templates/NameFields';
import { PhoneField, validatePhone } from '../../templates/PhoneField';
import { readDate, readEmail, readPhone } from '../../templates/formats';

type Errors = Record<string, string | undefined>;

interface DemoProps<T> {
  title: string;
  initial: T;
  /** はじめから誤りを示す。 */
  checked?: boolean;
  validate: (value: T) => Errors;
  /** 送る値を、項目ごとの文字にする。 */
  read: (value: T) => Record<string, string>;
  fields: (value: T, onValueChange: (value: T) => void, errors: Errors) => ReactNode;
}

function Demo<T>({ title, initial, checked = false, validate, read, fields }: DemoProps<T>) {
  const [value, setValue] = useState(initial);
  const [checks, setChecks] = useState(checked ? 1 : 0);
  const [sent, setSent] = useState<Record<string, string>>();
  const errors = checks > 0 ? validate(value) : {};
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setChecks(checks + 1);
    setSent(Object.values(validate(value)).some(Boolean) ? undefined : read(value));
  };
  return (
    <Container size="md">
      <PageHeader title={title} />
      <form noValidate onSubmit={submit}>
        <Stack>
          <ErrorSummary errors={errors} focusKey={checks} autoFocus={!checked || checks > 1} />
          {fields(value, setValue, errors)}
          <div>
            <Button type="submit">入力内容を確かめる</Button>
          </div>
        </Stack>
      </form>
      <div role="status">
        {sent && (
          <Stack gap={2}>
            <Heading level={2} size="lg">送る値</Heading>
            <DescriptionList variant="ruled" items={Object.entries(sent).map(([term, text]) => ({ term, description: text || '入力なし' }))} />
          </Stack>
        )}
      </div>
    </Container>
  );
}

/** 見本の検索。実際には、自社のサーバーなどに尋ねる関数を渡す。 */
const lookup = async (postalCode: string): Promise<AddressHint[]> => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const place = { prefecture: '東京都', city: '千代田区' };
  return { 1000001: [{ ...place, town: '千代田' }], 1000002: ['皇居外苑', '（見本の町名）'].map((town) => ({ ...place, town })) }[postalCode] ?? [];
};

const states = <T,>(demo: Omit<DemoProps<T>, 'checked'>, filled: T) => [
  { value: 'normal', label: '通常', screen: <Demo {...demo} /> },
  { value: 'filled', label: '入力した', screen: <Demo {...demo} initial={filled} /> },
  { value: 'wrong', label: '誤り', screen: <Demo {...demo} checked /> },
];

export const PATTERN_STATES: Record<string, Array<{ value: string; label: string; screen: ReactNode }>> = {
  'name-fields': states(
    {
      title: '氏名とふりがな', initial: EMPTY_NAME, validate: validateName,
      read: (value) => {
        const name = normalizeName(value);
        return { 氏名: `${name.family} ${name.given}`, ふりがな: `${name.familyKana} ${name.givenKana}` };
      },
      fields: (value, onValueChange, errors) => <NameFields {...{ value, onValueChange, errors }} />,
    },
    { family: '山田', given: '花子', familyKana: 'やまだ', givenKana: 'ﾊﾅｺ' },
  ),
  'address-fields': states(
    {
      title: '住所', initial: EMPTY_ADDRESS, validate: validateAddress,
      read: (value) => {
        const address = normalizeAddress(value);
        return { 郵便番号: address.postalCode, 都道府県: address.prefecture, 市区町村: address.city, '町名・番地': address.street, 建物名: address.building };
      },
      fields: (value, onValueChange, errors) => <AddressFields {...{ value, onValueChange, errors, lookup }} />,
    },
    { postalCode: '１００－０００１', prefecture: '東京', city: '千代田区', street: '千代田１－１', building: '' },
  ),
  'phone-field': states(
    { title: '電話番号', initial: '', validate: (value) => validatePhone(value), read: (value) => ({ 電話番号: readPhone(value) ?? '' }), fields: (value, onValueChange, errors) => <PhoneField {...{ value, onValueChange, errors }} /> },
    '０３（１２３４）５６７８',
  ),
  'email-field': states(
    { title: 'メールアドレス', initial: '', validate: (value) => validateEmail(value), read: (value) => ({ メールアドレス: readEmail(value) ?? '' }), fields: (value, onValueChange, errors) => <EmailField {...{ value, onValueChange, errors }} /> },
    'ｎａｍｅ＠ｅｘａｍｐｌｅ．ｃｏｍ',
  ),
  'birth-date-field': states(
    { title: '生年月日', initial: '', validate: (value) => validateBirthDate(value), read: (value) => ({ 生年月日: readDate(value) ?? '' }), fields: (value, onValueChange, errors) => <BirthDateField {...{ value, onValueChange, errors }} /> },
    '平成2年4月1日',
  ),
  'company-fields': states(
    {
      title: '法人名と法人番号', initial: EMPTY_COMPANY, validate: validateCompany,
      read: (value) => {
        const company = normalizeCompany(value);
        return { 法人名: company.name, 法人番号: company.number };
      },
      fields: (value, onValueChange, errors) => <CompanyFields {...{ value, onValueChange, errors }} />,
    },
    { name: '株式会社みほん', number: 'T8-7001-1000-5901' },
  ),
  'bank-account-fields': states(
    {
      title: '振込先の口座', initial: EMPTY_BANK_ACCOUNT, validate: validateBankAccount,
      read: (value) => {
        const account = normalizeBankAccount(value);
        return { 金融機関: account.bank, 支店: account.branch, 預金の種類: account.kind, 口座番号: account.number, 口座名義: account.holder };
      },
      fields: (value, onValueChange, errors) => <BankAccountFields {...{ value, onValueChange, errors }} />,
    },
    { bank: 'みほん銀行', branch: '本店', kind: '普通', number: '１２３４５６', holder: 'やまだ　はなこ' },
  ),
  'consent-fields': states(
    { title: '同意', initial: EMPTY_CONSENT, validate: validateConsent, read: ({ terms, news }) => ({ 利用規約: terms ? '同意する' : '', お知らせ: news ? '受け取る' : '受け取らない' }), fields: (value, onValueChange, errors) => <ConsentFields {...{ value, onValueChange, errors }} /> },
    { terms: true, news: false },
  ),
};
