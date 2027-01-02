import { Alert, Button, Container, DescriptionList, Heading, Inline, Link, PageHeader, Prose, Stack } from '../components';

export interface DoneScreenProps {
  /** 受付番号。問い合わせに使う。 */
  number?: string;
  /** 受け付けた日時。 */
  receivedAt?: string;
  email?: string;
  contactHref?: string;
  homeHref?: string;
  onPrint?: () => void;
}

export function DoneScreen({
  number = 'A-2027-00123', receivedAt = '2027年1月15日 10:24', email = 'hanako@example.com', contactHref = '#', homeHref = '#', onPrint = () => window.print(),
}: DoneScreenProps) {
  return (
    <Container size="md">
      <PageHeader title="申し込みを受け付けました" />
      <Stack gap={6}>
        <Alert variant="success" title={`受付番号は ${number} です`}>{email} に、控えのメールを送りました。</Alert>
        <DescriptionList variant="ruled" items={[{ term: '受付番号', description: number }, { term: '受け付けた日時', description: receivedAt }]} />
        <Stack as="section" gap={2} aria-labelledby="done-next">
          <Heading level={2} size="lg" id="done-next">このあとの流れ</Heading>
          <Prose>
            <ol>
              <li>担当者が内容を確かめます。</li>
              <li>3 営業日以内に、結果をメールでお知らせします。</li>
            </ol>
            <p>メールが届かないときや、内容を直したいときは、受付番号を添えて<Link href={contactHref}>窓口に問い合わせて</Link>ください。</p>
          </Prose>
        </Stack>
        <Inline>
          <Button variant="outline" onClick={onPrint}>この画面を印刷する</Button>
          <Link href={homeHref}>はじめの画面に戻る</Link>
        </Inline>
      </Stack>
    </Container>
  );
}
