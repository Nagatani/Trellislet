import { Container, Link, PageHeader, Prose } from '../components';

export interface PausedScreenProps {
  service?: string;
  /** また使える日時。決まっていないときは渡さない。 */
  resumesAt?: string;
  /** 入力の途中だった内容の扱い。 */
  drafts?: string;
  contactHref?: string;
}

/** サーバーは、この画面と一緒に 503 を返す。 */
export function PausedScreen({
  service = '申し込みの受付', resumesAt, drafts = '入力の途中だった内容は、30 日の間、残しています。', contactHref = '#',
}: PausedScreenProps) {
  return (
    <Container size="md">
      <PageHeader title={`${service}は、ただいま利用できません`} />
      <Prose>
        <p>{resumesAt ? <strong>{resumesAt}から、また利用できます。</strong> : 'また利用できる日時は、決まりしだいこの画面でお知らせします。'}</p>
        <p>{drafts}</p>
        <p>お急ぎのときは、<Link href={contactHref}>窓口に問い合わせて</Link>ください。</p>
      </Prose>
    </Container>
  );
}
