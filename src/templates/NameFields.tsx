import { Grid, Stack, TextInput } from '../components';
import { readKana } from './formats';

export interface PersonName {
  family: string;
  given: string;
  familyKana: string;
  givenKana: string;
}

export const EMPTY_NAME: PersonName = { family: '', given: '', familyKana: '', givenKana: '' };

/** 欄の id → 誤りの文。そのまま ErrorSummary にも渡せる。 */
export const validateName = (name: PersonName, id = 'name') => ({
  [`${id}-family`]: name.family.trim() ? undefined : '姓を入力してください',
  [`${id}-given`]: name.given.trim() ? undefined : '名を入力してください',
  [`${id}-family-kana`]: readKana(name.familyKana) ? undefined : '姓のふりがなを、かなで入力してください',
  [`${id}-given-kana`]: readKana(name.givenKana) ? undefined : '名のふりがなを、かなで入力してください',
});

/** 送る値にそろえる。`validateName` で確かめた後に使う。 */
export const normalizeName = (name: PersonName): PersonName => ({
  family: name.family.trim(),
  given: name.given.trim(),
  familyKana: readKana(name.familyKana) ?? '',
  givenKana: readKana(name.givenKana) ?? '',
});

export interface NameFieldsProps {
  id?: string;
  value: PersonName;
  onValueChange: (value: PersonName) => void;
  errors?: Partial<Record<string, string>>;
}

/** 氏名とふりがな。文字の種類と長さは制限しない。 */
export function NameFields({ id = 'name', value, onValueChange, errors = {} }: NameFieldsProps) {
  const field = (key: keyof PersonName, name: string) => ({
    id: `${id}-${name}`,
    required: true,
    value: value[key],
    onValueChange: (text: string) => onValueChange({ ...value, [key]: text }),
    error: errors[`${id}-${name}`],
  });
  return (
    <Stack>
      <Grid column="sm" align="start">
        <TextInput {...field('family', 'family')} label="姓" autoComplete="family-name" />
        <TextInput {...field('given', 'given')} label="名" autoComplete="given-name" />
      </Grid>
      {/* ふりがなを表す autocomplete の値はないので、ほかの値で埋まらないようにする */}
      <Grid column="sm" align="start">
        <TextInput {...field('familyKana', 'family-kana')} label="姓のふりがな" autoComplete="off" />
        <TextInput {...field('givenKana', 'given-kana')} label="名のふりがな" autoComplete="off" />
      </Grid>
    </Stack>
  );
}
