import { Badge } from '../components';
import { MANUAL_CHECKS, SCREEN_READERS, type ManualCheck } from '../guidelines/verification';

const FORMATS = { react: 'React', wc: 'Web Components' } as const;

function Result({ check }: { check: ManualCheck }) {
  return (
    <>
      {check.result === 'ok' ? <Badge variant="success">手動で確認済み</Badge> : <Badge variant="danger">問題あり</Badge>}{' '}
      {FORMATS[check.format]}、{check.date}、{check.environment}（<code>{check.commit.slice(0, 7)}</code>）{check.note && `：${check.note}`}
    </>
  );
}

/** 部品のページに置く、どこまで確かめたか。 */
export function AccessibilitySection({ name }: { name: string }) {
  const checks = MANUAL_CHECKS[name] ?? [];
  return (
    <section aria-labelledby="a11y">
      <h2 id="a11y">アクセシビリティの確認</h2>
      <dl className="dx-usage">
        <div>
          <dt>自動（axe）</dt>
          <dd>
            <Badge variant="success">自動で検査済み</Badge> 変更のたびに、実際のブラウザで調べています
          </dd>
        </div>
        {SCREEN_READERS.map((reader) => {
          const own = checks.filter((check) => check.reader === reader);
          return (
            <div key={reader}>
              <dt>{reader}</dt>
              {own.length === 0 ? (
                <dd>
                  <Badge>未確認</Badge>
                </dd>
              ) : (
                own.map((check) => (
                  <dd key={`${check.format} ${check.date}`}>
                    <Result check={check} />
                  </dd>
                ))
              )}
            </div>
          );
        })}
      </dl>
      <p className="dx-usage-more">
        自動の検査で見つかるのは、問題の一部だけです。
        <a href="https://github.com/Nagatani/Trellislet/blob/main/docs/accessibility-check.md">確かめ方</a>
      </p>
    </section>
  );
}
