import { useRef, useState } from 'react';
import { Button, Grid, RadioGroup, Stack, Text, TextInput } from '../components';
import { readPostalCode, readPrefecture } from './formats';

export interface Address {
  postalCode: string;
  prefecture: string;
  city: string;
  street: string;
  building: string;
}

/** 郵便番号から分かる範囲の住所。 */
export type AddressHint = Pick<Address, 'prefecture' | 'city'> & { town: string };

export const EMPTY_ADDRESS: Address = { postalCode: '', prefecture: '', city: '', street: '', building: '' };

/** 欄の id → 誤りの文。建物名がない住所もあるので、建物名は確かめない。 */
export const validateAddress = (address: Address, id = 'address') => ({
  [`${id}-postal-code`]: readPostalCode(address.postalCode) ? undefined : '郵便番号を 7 桁の数字で入力してください',
  [`${id}-prefecture`]: readPrefecture(address.prefecture) ? undefined : '都道府県を「東京都」のように入力してください',
  [`${id}-city`]: address.city.trim() ? undefined : '市区町村を入力してください',
  [`${id}-street`]: address.street.trim() ? undefined : '町名と番地を入力してください',
});

/** 送る値にそろえる。番地と建物名は、書かれたまま残す。 */
export const normalizeAddress = (address: Address): Address => ({
  postalCode: readPostalCode(address.postalCode) ?? '',
  prefecture: readPrefecture(address.prefecture) ?? '',
  city: address.city.trim(),
  street: address.street.trim(),
  building: address.building.trim(),
});

export interface AddressFieldsProps {
  id?: string;
  value: Address;
  onValueChange: (value: Address) => void;
  errors?: Partial<Record<string, string>>;
  /** 郵便番号（7 桁）から住所を探す。見つからなければ空の配列を返す。渡さなければ、探すボタンを出さない。 */
  lookup?: (postalCode: string) => Promise<readonly AddressHint[]>;
  /** 同じ画面に 2 つの住所があるとき、自動入力で区別する。 */
  purpose?: 'shipping' | 'billing';
}

const MESSAGES = {
  idle: '',
  loading: '住所を探しています',
  filled: '住所を入れました。続きの番地を入力してください',
  choose: '町名が 2 つ以上あります。選んでください',
  unreadable: '郵便番号を 7 桁の数字で入力してから、もう一度押してください',
  none: '住所が見つかりませんでした。下の欄に入力してください',
  failed: '住所を探せませんでした。下の欄に入力してください',
};

/** 住所。郵便番号から探せなくても、手で入力して進められる。 */
export function AddressFields({ id = 'address', value, onValueChange, errors = {}, lookup, purpose }: AddressFieldsProps) {
  const [status, setStatus] = useState<keyof typeof MESSAGES>('idle');
  const [hints, setHints] = useState<readonly AddressHint[]>([]);
  // 探している間に入力された内容を、古い値で上書きしない
  const latest = useRef(value);
  latest.current = value;

  const change = (patch: Partial<Address>) => onValueChange({ ...latest.current, ...patch });
  const fill = ({ prefecture, city, town }: AddressHint) => {
    // 番地まで書いてあれば、消さずに残す
    change({ prefecture, city, ...(!latest.current.street.trim() && { street: town }) });
    setHints([]);
    setStatus('filled');
    document.getElementById(`${id}-street`)?.focus();
  };
  const search = async () => {
    const code = readPostalCode(value.postalCode);
    if (!code) return setStatus('unreadable');
    setStatus('loading');
    setHints([]);
    try {
      const found = await lookup!(code);
      if (readPostalCode(latest.current.postalCode) !== code) return setStatus('idle');
      if (found.length === 1) return fill(found[0]!);
      setHints(found);
      setStatus(found.length > 0 ? 'choose' : 'none');
    } catch {
      setStatus('failed');
    }
  };
  const field = (key: keyof Address, name: string, token: string) => ({
    id: `${id}-${name}`,
    value: value[key],
    onValueChange: (text: string) => change({ [key]: text }),
    error: errors[`${id}-${name}`],
    autoComplete: purpose ? `${purpose} ${token}` : token,
  });
  return (
    <Stack>
      <Grid column="sm" align="center">
        <TextInput {...field('postalCode', 'postal-code', 'postal-code')} label="郵便番号" description="例：100-0001" inputMode="numeric" required />
        {lookup && (
          <div>
            <Button variant="outline" loading={status === 'loading'} onClick={() => void search()}>郵便番号から住所を入れる</Button>
          </div>
        )}
      </Grid>
      {lookup && <Text as="p" size="sm" tone="muted" role="status">{MESSAGES[status]}</Text>}
      {hints.length > 1 && (
        <RadioGroup
          label="町名"
          value=""
          options={hints.map(({ city, town }, index) => ({ value: String(index), label: `${city}${town}` }))}
          onValueChange={(index) => fill(hints[Number(index)]!)}
        />
      )}
      <Grid column="sm" align="start">
        <TextInput {...field('prefecture', 'prefecture', 'address-level1')} label="都道府県" required />
        <TextInput {...field('city', 'city', 'address-level2')} label="市区町村" required />
      </Grid>
      <TextInput {...field('street', 'street', 'address-line1')} label="町名・番地" required />
      <TextInput {...field('building', 'building', 'address-line2')} label="建物名・部屋番号（任意）" />
    </Stack>
  );
}
