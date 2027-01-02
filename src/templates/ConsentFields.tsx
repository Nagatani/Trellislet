import { Checkbox, Link, Stack } from '../components';

export interface Consent {
  terms: boolean;
  news: boolean;
}

/** どちらも、選ばれていない状態から始める。 */
export const EMPTY_CONSENT: Consent = { terms: false, news: false };

/** 欄の id → 誤りの文。お知らせは断っても進める。 */
export const validateConsent = ({ terms }: Consent, id = 'consent') => ({
  [`${id}-terms`]: terms ? undefined : '利用規約を読み、同意する場合は選んでください',
});

export interface ConsentFieldsProps {
  id?: string;
  value: Consent;
  onValueChange: (value: Consent) => void;
  errors?: Partial<Record<string, string>>;
  termsHref?: string;
}

/** 同意。必要なものと、断れるものを分けて尋ねる。 */
export function ConsentFields({ id = 'consent', value, onValueChange, errors = {}, termsHref = '#' }: ConsentFieldsProps) {
  return (
    <Stack>
      <p style={{ margin: 0 }}><Link href={termsHref} external>利用規約を読む</Link></p>
      <Checkbox id={`${id}-terms`} label="利用規約に同意する" required checked={value.terms} onCheckedChange={(terms) => onValueChange({ ...value, terms })} error={errors[`${id}-terms`]} />
      <Checkbox
        id={`${id}-news`}
        label="新しい機能のお知らせをメールで受け取る（任意）"
        description="受け取らなくても、申し込めます。後から設定で変えられます。"
        checked={value.news}
        onCheckedChange={(news) => onValueChange({ ...value, news })}
      />
    </Stack>
  );
}
