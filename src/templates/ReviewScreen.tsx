import { useState } from 'react';
import { Alert, Button, Container, DescriptionList, Heading, Inline, Link, PageHeader, Stack } from '../components';
import { wait } from './useLoad';

export interface ReviewSection {
  title: string;
  /** 直す画面。入力した内容を残したまま開き、直したらこの画面に戻す。 */
  editHref: string;
  items: Array<{ term: string; value: string }>;
}

const SECTIONS: ReviewSection[] = [
  { title: '申し込む人', editHref: '#', items: [{ term: '氏名', value: '山田 花子' }, { term: 'ふりがな', value: 'ヤマダ ハナコ' }, { term: '生年月日', value: '1990年4月1日（平成2年）' }] },
  { title: '連絡先', editHref: '#', items: [{ term: 'メールアドレス', value: 'hanako@example.com' }, { term: '電話番号', value: '' }] },
];

export interface ReviewScreenProps {
  sections?: readonly ReviewSection[];
  /** 送信の処理。終わったら完了の画面へ移る。失敗したら例外を投げる。 */
  submit?: () => Promise<void>;
}

export function ReviewScreen({ sections = SECTIONS, submit = () => wait() }: ReviewScreenProps) {
  const [state, setState] = useState<'ready' | 'sending' | 'failed'>('ready');
  const send = async () => {
    setState('sending');
    try {
      await submit();
      setState('ready');
    } catch {
      setState('failed');
    }
  };
  return (
    <Container size="md">
      <PageHeader title="内容を確かめて、申し込んでください" description="まだ申し込みは終わっていません。" />
      <Stack gap={6}>
        {state === 'failed' && (
          <Alert variant="danger" title="申し込めませんでした">
            入力した内容は残っています。時間をおいて、もう一度お試しください。
          </Alert>
        )}
        {sections.map(({ title, editHref, items }) => (
          <section key={title} aria-label={title}>
            <Stack gap={2}>
              <Inline justify="between">
                <Heading level={2} size="lg">{title}</Heading>
                <Link href={editHref}>{title}を直す</Link>
              </Inline>
              <DescriptionList variant="ruled" items={items.map(({ term, value }) => ({ term, description: value || '入力なし' }))} />
            </Stack>
          </section>
        ))}
        <div>
          <Button loading={state === 'sending'} onClick={() => void send()}>この内容で申し込む</Button>
        </div>
      </Stack>
    </Container>
  );
}
