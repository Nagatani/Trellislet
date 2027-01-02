import { Container, Link, PageHeader, Prose } from '../components';

export interface NotFoundScreenProps {
  homeHref?: string;
  searchHref?: string;
  contactHref?: string;
}

/** サーバーは、この画面と一緒に 404 を返す。 */
export function NotFoundScreen({ homeHref = '#', searchHref = '#', contactHref = '#' }: NotFoundScreenProps) {
  return (
    <Container size="md">
      <PageHeader title="ページが見つかりません" />
      <Prose>
        <p>URL を打ち込んだときは、間違いがないか確かめてください。貼り付けたときは、最後まで入っているか確かめてください。</p>
        <p>ページが移ったか、なくなったのかもしれません。次の方法で探せます。</p>
        <ul>
          <li><Link href={homeHref}>はじめの画面から探す</Link></li>
          <li><Link href={searchHref}>言葉で探す</Link></li>
        </ul>
        <p>見つからないときは、<Link href={contactHref}>窓口に問い合わせて</Link>ください。</p>
      </Prose>
    </Container>
  );
}
