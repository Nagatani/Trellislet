import { Fragment } from 'react';
import { CHOICES, USAGE } from '../guidelines/usage';
import { ENTRIES } from './registry';

const entryOf = (name: string) => ENTRIES.find((entry) => entry.name === name);

export function ComponentLink({ name }: { name: string }) {
  const entry = entryOf(name);
  return entry ? <a href={`#/components/${entry.id}`}>{name}</a> : <>{name}</>;
}

/** 説明文の中の部品名をリンクに、`…` をコードにする。 */
export function Rich({ children }: { children: string }) {
  return children.split(/(`[^`]+`|\b[A-Z][A-Za-z]+\b)/).map((part, index) => (
    <Fragment key={index}>
      {part.startsWith('`') ? <code>{part.slice(1, -1)}</code> : entryOf(part) ? <ComponentLink name={part} /> : part}
    </Fragment>
  ));
}

/** 使う場面と、使わない場面。 */
export function UsageList({ name }: { name: string }) {
  const { use, avoid } = USAGE[name]!;
  return (
    <dl className="dx-usage">
      <div>
        <dt>使う場面</dt>
        <dd>
          <Rich>{use}</Rich>
        </dd>
      </div>
      {avoid && (
        <div>
          <dt>使わない場面</dt>
          <dd>
            <Rich>{avoid}</Rich>
          </dd>
        </div>
      )}
    </dl>
  );
}

/** 部品のページに置く使い分け。 */
export function UsageSection({ name }: { name: string }) {
  if (!USAGE[name]) return null;
  const choices = CHOICES.filter(({ components }) => components.includes(name));
  return (
    <section aria-labelledby="choose">
      <h2 id="choose">使い分け</h2>
      <UsageList name={name} />
      {choices.map(({ id, question, components }) => (
        <p key={id} className="dx-usage-more">
          「{question}」で迷いやすい部品：
          {components
            .filter((other) => other !== name)
            .map((other, index) => (
              <Fragment key={other}>
                {index > 0 && '、'}
                <ComponentLink name={other} />
              </Fragment>
            ))}
          （<a href="#/guide">見比べる</a>）
        </p>
      ))}
    </section>
  );
}
