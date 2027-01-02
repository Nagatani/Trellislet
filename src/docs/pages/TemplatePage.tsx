import { useState, type ReactNode } from 'react';
import { DescriptionList, Link, SegmentedControl, ToastProvider } from '../../components';
import { ChatScreen } from '../../templates/ChatScreen';
import { DashboardScreen } from '../../templates/DashboardScreen';
import { DetailScreen } from '../../templates/DetailScreen';
import { FormScreen } from '../../templates/FormScreen';
import { ListScreen } from '../../templates/ListScreen';
import { DoneScreen } from '../../templates/DoneScreen';
import { LoginScreen } from '../../templates/LoginScreen';
import { NotFoundScreen } from '../../templates/NotFoundScreen';
import { PausedScreen } from '../../templates/PausedScreen';
import { ReviewScreen } from '../../templates/ReviewScreen';
import { SettingsScreen } from '../../templates/SettingsScreen';
import type { Template } from '../../templates/catalog';
import { PATTERNS } from '../../templates/patterns';
import { CodeBlock } from '../CodeBlock';
import { Rich } from '../Usage';
import { PATTERN_STATES } from './pattern-demos';

const pending = () => new Promise<never>(() => {});
const fail = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error('見本の失敗')), 400));
const empty = async () => [];

const turn = async (status: 'streaming' | 'stopped' | 'failed') => [
  { id: '1', from: 'user' as const, text: '領収書をなくしたときは？' },
  { id: '2', from: 'assistant' as const, text: status === 'failed' ? '' : '領収書がないときは、支払証明書を', status },
];
const [streaming, stopped, failedReply] = (['streaming', 'stopped', 'failed'] as const).map((status) => () => turn(status)) as [() => ReturnType<typeof turn>, () => ReturnType<typeof turn>, () => ReturnType<typeof turn>];

/** 画面ごとに試せる状態。ひな形そのものには手を入れず、渡す処理だけを変える。 */
export const STATES: Record<string, Array<{ value: string; label: string; screen: ReactNode }>> = {
  login: [
    { value: 'normal', label: '通常', screen: <LoginScreen resetHref="#/templates/login" /> },
    { value: 'failed', label: '失敗', screen: <LoginScreen resetHref="#/templates/login" signIn={fail} /> },
  ],
  list: [
    { value: 'normal', label: '通常', screen: <ListScreen hrefOf={() => '#/templates/detail'} /> },
    { value: 'loading', label: '読み込み中', screen: <ListScreen load={pending} /> },
    { value: 'empty', label: '空', screen: <ListScreen load={empty} /> },
    { value: 'failed', label: '失敗', screen: <ListScreen load={fail} /> },
  ],
  detail: [
    { value: 'normal', label: '通常', screen: <DetailScreen listHref="#/templates/list" /> },
    { value: 'loading', label: '読み込み中', screen: <DetailScreen listHref="#/templates/list" load={pending} /> },
    { value: 'failed', label: '失敗', screen: <DetailScreen listHref="#/templates/list" load={fail} /> },
  ],
  form: [
    { value: 'normal', label: '通常', screen: <FormScreen /> },
    { value: 'failed', label: '失敗', screen: <FormScreen submit={fail} /> },
  ],
  settings: [
    { value: 'normal', label: '通常', screen: <SettingsScreen /> },
    { value: 'failed', label: '失敗', screen: <SettingsScreen saveProfile={fail} saveNotice={fail} deleteAccount={fail} /> },
  ],
  dashboard: [
    { value: 'normal', label: '通常', screen: <DashboardScreen /> },
    { value: 'loading', label: '読み込み中', screen: <DashboardScreen load={pending} /> },
    { value: 'failed', label: '失敗', screen: <DashboardScreen load={fail} /> },
  ],
  chat: [
    { value: 'normal', label: '通常', screen: <ChatScreen /> },
    { value: 'loading', label: '読み込み中', screen: <ChatScreen load={pending} /> },
    { value: 'empty', label: '空', screen: <ChatScreen load={empty} /> },
    { value: 'streaming', label: '届いている途中', screen: <ChatScreen load={streaming} /> },
    { value: 'stopped', label: '止めた', screen: <ChatScreen load={stopped} /> },
    { value: 'failed', label: '失敗', screen: <ChatScreen load={failedReply} reply={fail} /> },
  ],
  review: [
    { value: 'normal', label: '通常', screen: <ReviewScreen /> },
    { value: 'failed', label: '失敗', screen: <ReviewScreen submit={fail} /> },
  ],
  done: [{ value: 'normal', label: '通常', screen: <DoneScreen /> }],
  'not-found': [{ value: 'normal', label: '通常', screen: <NotFoundScreen /> }],
  paused: [
    { value: 'normal', label: '再開が決まっている', screen: <PausedScreen resumesAt="1月15日（金）午前9時" /> },
    { value: 'unknown', label: '決まっていない', screen: <PausedScreen /> },
  ],
  ...PATTERN_STATES,
};

const sources = import.meta.glob<string>(['../../templates/*.tsx', '../../templates/formats.ts'], { query: '?raw', import: 'default', eager: true });

export function TemplatePreview({ template }: { template: Template }) {
  return <ToastProvider position="bottom-right">{STATES[template.name]![0]!.screen}</ToastProvider>;
}

export function TemplatePage({ template: { name, file, kind, label, summary } }: { template: Template }) {
  const states = STATES[name]!;
  const [state, setState] = useState('normal');
  const pattern = PATTERNS.find((item) => item.name === name);
  return (
    <article className="dx-article dx-article-wide">
      <header className="dx-title">
        <p className="dx-template-title">{label}{kind === 'screen' ? 'のひな形' : 'の入力欄'}</p>
        <p>{summary}</p>
        <div className="dx-row">
          {states.length > 1 && <SegmentedControl label="試す状態" options={states.map(({ value, label: text }) => ({ value, label: text }))} value={state} onValueChange={setState} />}
          <a href={`#/screens/${name}`}>この画面だけを表示</a>
        </div>
      </header>
      <div className="dx-screen" key={state}>
        {states.find(({ value }) => value === state)!.screen}
      </div>
      {pattern && (
        <section aria-labelledby="template-why">
          <h2 id="template-why">この尋ね方にする理由</h2>
          <div className="dx-stack">
            <ul>{pattern.why.map((text) => <li key={text}><Rich>{text}</Rich></li>)}</ul>
            {pattern.accepts.length > 0 && (
              <>
                <h3>受け取る書き方と、送る値</h3>
                <DescriptionList variant="ruled" items={pattern.accepts.map(([term, description]) => ({ term, description }))} />
              </>
            )}
            <h3>避ける例</h3>
            <ul>{pattern.avoid.map((text) => <li key={text}><Rich>{text}</Rich></li>)}</ul>
            <h3>参考にした資料</h3>
            <ul>{pattern.sources.map(({ title, href }) => <li key={title}><Link href={href} external>{title}</Link></li>)}</ul>
          </div>
        </section>
      )}
      <section aria-labelledby="template-use">
        <h2 id="template-use">使い方</h2>
        <div className="dx-stack">
          <p className="dx-muted">
            必要な部品と一緒に、自分のプロジェクトの <code>src/screens/</code> へコピーします。見本のデータと処理は、props で渡すか、ファイルを直接書き換えて置き換えてください。{pattern ? '文字の読み取りは formats.ts にまとめてあり、どの形式からも使えます。' : 'React 版だけにあります。'}
          </p>
          <CodeBlock code={`npx https://nagatani.github.io/Letforge/letforge.tgz add --templates ${name}`} label="コマンド" />
          <CodeBlock code={sources[`../../templates/${file}.tsx`]!} label={`${file}.tsx`} />
          {pattern && <CodeBlock code={pattern.html} label="Web Components" />}
          {pattern && <CodeBlock code={sources['../../templates/formats.ts']!} label="formats.ts" />}
        </div>
      </section>
    </article>
  );
}
