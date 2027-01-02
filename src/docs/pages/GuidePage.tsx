import { useState } from 'react';
import { Badge, Card, DataTable, Tabs, type DataTableColumn } from '../../components';
import { SCREEN_RULES } from '../../guidelines/inspect';
import { PRINCIPLES, RULES } from '../../guidelines/rules';
import { CHOICES, USAGE } from '../../guidelines/usage';
import { TERMS, WRITING, type Term, type WritingGuide } from '../../guidelines/writing';
import { CodeBlock } from '../CodeBlock';
import { ENTRIES } from '../registry';
import { useSettings } from '../state';
import { ComponentLink, Rich, UsageList } from '../Usage';

/** 部品のページと同じ、初期値の見本。 */
function Sample({ name }: { name: string }) {
  const { lib, format } = useSettings();
  const entry = ENTRIES.find((item) => item.name === name)!;
  const [values] = useState(() => Object.fromEntries(entry.controls.map(({ prop, value }) => [prop, value])));
  return (
    <div className="dx-choice-sample" key={format}>
      {entry.render(values, lib)}
    </div>
  );
}

interface Row {
  name: string;
  jp: string;
  use: string;
  avoid: string;
}
const ROWS: Row[] = ENTRIES.filter(({ name }) => USAGE[name]).map(({ name, jp }) => ({
  name,
  jp,
  use: USAGE[name]!.use,
  avoid: USAGE[name]!.avoid ?? '',
}));
const COLUMNS: DataTableColumn<Row>[] = [
  { key: 'name', header: '部品', sortable: true, value: ({ name, jp }) => `${name} ${jp}`, render: ({ name, jp }) => <><ComponentLink name={name} /><br />{jp}</> },
  { key: 'use', header: '使う場面' },
  { key: 'avoid', header: '使わない場面 → 代わり', render: ({ avoid }) => <Rich>{avoid}</Rich> },
];

const WRITING_COLUMNS: DataTableColumn<WritingGuide>[] = [
  { key: 'title', header: '場面', nowrap: true },
  { key: 'rule', header: '書き方' },
  { key: 'good', header: 'よい例' },
  { key: 'avoid', header: '避ける例' },
];
const TERM_COLUMNS: DataTableColumn<Term>[] = [
  { key: 'use', header: '言葉', nowrap: true },
  { key: 'when', header: '使うとき' },
  { key: 'avoid', header: '同じ意味では使わない', value: ({ avoid = [] }) => avoid.join('、') },
];

const RULE_GROUPS = [
  { value: 'code', label: 'コードから分かること', rules: Object.entries(RULES) },
  { value: 'screen', label: '表示して分かること', rules: Object.entries(SCREEN_RULES) },
];

const CHECK = `npx https://nagatani.github.io/Letforge/letforge.tgz check`;

export function GuidePage() {
  const [choice, setChoice] = useState(CHOICES[0]!.id);
  const { question, hint, components } = CHOICES.find(({ id }) => id === choice)!;
  return (
    <article className="dx-article">
      <header className="dx-title">
        <h1>使い分けガイド</h1>
        <p>どの部品を使うか迷ったときに、実物を見比べて決めるためのページです。</p>
      </header>

      <section aria-labelledby="choices">
        <h2 id="choices">したいことから選ぶ</h2>
        <div className="dx-choices">
          <Tabs
            label="したいこと"
            orientation="vertical"
            showPanel={false}
            value={choice}
            onValueChange={setChoice}
            items={CHOICES.map(({ id, question: label }) => ({ value: id, label }))}
          />
          <div className="dx-stack" role="region" aria-label={question}>
            <p className="dx-muted">{hint}</p>
            {components.map((name) => (
              <Card key={name} size="sm" title={<ComponentLink name={name} />}>
                <div className="dx-stack">
                  <UsageList name={name} />
                  <Sample name={name} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="principles">
        <h2 id="principles">組み立て方</h2>
        <ul className="dx-principles">
          {PRINCIPLES.map((text) => (
            <li key={text}>
              <Rich>{text}</Rich>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="writing">
        <h2 id="writing">画面の言葉</h2>
        <div className="dx-stack">
          <p className="dx-muted">
            部品がそろっていても、言葉がばらばらだと迷います。どの画面でも、同じ操作は同じ言葉で呼びます。「OK」だけのボタンや「エラーが発生しました」だけの文は、コマンドで見つけられます。
          </p>
          <DataTable caption="場面ごとの書き方" columns={WRITING_COLUMNS} rows={[...WRITING]} rowKey={({ id }) => id} pageSize={0} />
          <h3>似た言葉の使い分け</h3>
          <DataTable caption="似た言葉の使い分け" columns={TERM_COLUMNS} rows={[...TERMS]} rowKey={({ use }) => use} pageSize={0} />
        </div>
      </section>

      <section aria-labelledby="rules">
        <h2 id="rules">検査できる規則</h2>
        <div className="dx-stack">
          <p className="dx-muted">
            コードから分かることはコマンドで、表示して分かることは画面の校正パネルで確かめます。「必須」は使えない人が出るもの、「推奨」は見た目や操作のそろいが崩れるものです。
          </p>
          <CodeBlock code={CHECK} label="自分のプロジェクトを調べる" />
          <Tabs
            label="規則の種類"
            items={RULE_GROUPS.map(({ value, label, rules }) => ({
              value,
              label: `${label}（${rules.length}）`,
              content: (
                <ul className="dx-rules">
                  {rules.map(([id, rule]) => (
                    <li key={id}>
                      <strong>{rule.title}</strong>
                      {'level' in rule && <Badge size="sm" variant={rule.level === 'error' ? 'danger' : 'neutral'}>{rule.level === 'error' ? '必須' : '推奨'}</Badge>}
                      <p>
                        {rule.why} <a href={rule.ref.url}>{rule.ref.label}</a>
                      </p>
                    </li>
                  ))}
                </ul>
              ),
            }))}
          />
        </div>
      </section>

      <section aria-labelledby="all">
        <h2 id="all">すべての部品</h2>
        <DataTable caption="部品の使い分け" columns={COLUMNS} rows={ROWS} rowKey={({ name }) => name} searchable searchPlaceholder="部品名や、したいこと" pageSize={0} />
      </section>
    </article>
  );
}
