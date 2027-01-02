import { useState, type ReactNode } from 'react';
import { SegmentedControl, ToastProvider } from '../../components';
import { ChatScreen } from '../../templates/ChatScreen';
import { DashboardScreen } from '../../templates/DashboardScreen';
import { DetailScreen } from '../../templates/DetailScreen';
import { FormScreen } from '../../templates/FormScreen';
import { ListScreen } from '../../templates/ListScreen';
import { LoginScreen } from '../../templates/LoginScreen';
import { SettingsScreen } from '../../templates/SettingsScreen';
import type { Template } from '../../templates/catalog';
import { CodeBlock } from '../CodeBlock';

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
};

const sources = import.meta.glob<string>('../../templates/*Screen.tsx', { query: '?raw', import: 'default', eager: true });

export function TemplatePreview({ template }: { template: Template }) {
  return <ToastProvider position="bottom-right">{STATES[template.name]![0]!.screen}</ToastProvider>;
}

export function TemplatePage({ template: { name, file, label, summary } }: { template: Template }) {
  const states = STATES[name]!;
  const [state, setState] = useState('normal');
  return (
    <article className="dx-article dx-article-wide">
      <header className="dx-title">
        <p className="dx-template-title">{label}のひな形</p>
        <p>{summary}</p>
        <div className="dx-row">
          <SegmentedControl label="試す状態" options={states.map(({ value, label: text }) => ({ value, label: text }))} value={state} onValueChange={setState} />
          <a href={`#/screens/${name}`}>この画面だけを表示</a>
        </div>
      </header>
      <div className="dx-screen" key={state}>
        {states.find(({ value }) => value === state)!.screen}
      </div>
      <section aria-labelledby="template-use">
        <h2 id="template-use">使い方</h2>
        <div className="dx-stack">
          <p className="dx-muted">
            必要な部品と一緒に、自分のプロジェクトの <code>src/screens/</code> へコピーします。見本のデータと処理は、props で渡すか、ファイルを直接書き換えて置き換えてください。React 版だけにあります。
          </p>
          <CodeBlock code={`npx https://nagatani.github.io/Letforge/letforge.tgz add --templates ${name}`} label="コマンド" />
          <CodeBlock code={sources[`../../templates/${file}.tsx`]!} label={`${file}.tsx`} />
        </div>
      </section>
    </article>
  );
}
