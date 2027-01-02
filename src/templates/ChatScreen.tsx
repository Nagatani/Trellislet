import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AiLabel, Alert, Button, ChatComposer, ChatLog, ChatMessage, Container, EmptyState, Inline, PageHeader, Prose, Spinner, useToast,
} from '../components';
import { useLoad, wait } from './useLoad';

export interface ChatTurn {
  id: string;
  from: 'user' | 'assistant';
  text: string;
  status?: 'done' | 'streaming' | 'stopped' | 'failed';
}

export interface ReplyOptions {
  /** 届いた分を渡す。呼ぶたびに、文の末尾へ足される。 */
  onText: (chunk: string) => void;
  /** 「止める」を押すと中断される。`fetch` などにそのまま渡す。 */
  signal: AbortSignal;
}

const HISTORY: ChatTurn[] = [
  { id: 'h1', from: 'user', text: '経費の申請は、いつまでに出せばよいですか？' },
  { id: 'h2', from: 'assistant', text: '使った月の翌月 5 日までです。\n\n5 日が休みの日に当たるときは、次の営業日まで受け付けます。' },
];
const ANSWER = [
  '領収書がないときは、支払証明書を代わりに付けます。', '次の内容を書いてください。', '- 支払った日と金額\n- 支払った先\n- 領収書がない理由', '3 万円を超えるときは、上長の確認も必要です。',
].join('\n\n');

const loadSample = () => wait().then(() => HISTORY);

/** 見本の回答。少しずつ届く様子をまねる。 */
async function sampleReply(_turns: readonly ChatTurn[], { onText, signal }: ReplyOptions) {
  for (const chunk of ANSWER.match(/[\s\S]{1,6}/g)!) {
    await wait(60);
    if (signal.aborted) return;
    onText(chunk);
  }
}

/** 見本の表示。段落と箇条書きだけを読む。Markdown を表示するときは、変換する関数を渡す。 */
const renderText = (text: string) =>
  text.split(/\n{2,}/).map((block, index) =>
    block.startsWith('- ')
      ? <ul key={index}>{block.split('\n').map((line, at) => <li key={at}>{line.replace(/^- ?/, '')}</li>)}</ul>
      : <p key={index}>{block}</p>,
  );

export interface ChatScreenProps {
  load?: () => Promise<ChatTurn[]>;
  /** 回答を作る。届いた分を `onText` に渡し、終わったら完了する。失敗したら例外を投げる。 */
  reply?: (turns: readonly ChatTurn[], options: ReplyOptions) => Promise<void>;
  /** 回答の文を、Prose に置く内容に変える。 */
  render?: (text: string) => ReactNode;
  /** 最初に示す質問の例。 */
  suggestions?: string[];
}

export function ChatScreen({
  load = loadSample, reply = sampleReply, render = renderText, suggestions = ['領収書をなくしたときは？', '出張の申請の手順は？'],
}: ChatScreenProps) {
  const { toast } = useToast();
  const { data: turns = [], loading, failed, reload, setData } = useLoad(load);
  const [announcement, setAnnouncement] = useState('');
  const [sent, setSent] = useState(0);
  const running = useRef<AbortController>(undefined);
  const busy = turns.at(-1)?.status === 'streaming';
  useEffect(() => () => running.current?.abort(), []);

  /** `before` までの会話に続けて、回答を作る。 */
  const answer = async (before: ChatTurn[]) => {
    const id = crypto.randomUUID();
    const abort = new AbortController();
    running.current = abort;
    const update = (change: (turn: ChatTurn) => Partial<ChatTurn>) =>
      setData((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change(turn) } : turn)));
    setData(() => [...before, { id, from: 'assistant', text: '', status: 'streaming' }]);
    setSent((count) => count + 1);
    setAnnouncement('回答を作成しています');
    try {
      await reply(before, { signal: abort.signal, onText: (chunk) => !abort.signal.aborted && update(({ text }) => ({ text: text + chunk })) });
      if (abort.signal.aborted) return;
      update(() => ({ status: 'done' }));
      setAnnouncement('回答が届きました');
    } catch {
      if (abort.signal.aborted) return;
      update(() => ({ status: 'failed' }));
      setAnnouncement('回答を作れませんでした');
    }
  };
  const send = (text: string) => void answer([...turns, { id: crypto.randomUUID(), from: 'user', text }]);
  const stop = () => {
    running.current?.abort();
    setData((all) => all.map((turn) => (turn.status === 'streaming' ? { ...turn, status: 'stopped' } : turn)));
    setAnnouncement('途中で止めました');
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'コピーしました' });
    } catch {
      toast({ variant: 'danger', title: 'コピーできませんでした', description: '文章を選んで、コピーしてください。' });
    }
  };

  return (
    <Container size="md" style={{ height: '100dvh', gridTemplateRows: 'auto minmax(0, 1fr) auto' }}>
      <PageHeader title="社内の手続きの相談" description="就業規則と経費の手引きをもとに答えます。" />
      {failed ? (
        <Alert variant="danger" title="これまでの会話を読み込めませんでした" action={<Button size="sm" variant="outline" onClick={reload}>もう一度読み込む</Button>}>
          通信の状態を確かめてください。
        </Alert>
      ) : (
        <ChatLog label="手続きの相談の会話" announcement={announcement} followKey={sent}>
          {loading && <Spinner label="これまでの会話を読み込んでいます" showLabel />}
          {!loading && turns.length === 0 && (
            <EmptyState
              title="手続きについて質問してください"
              description="次のような質問ができます。"
              action={<Inline gap={2} justify="center">{suggestions.map((text) => <Button key={text} variant="outline" size="sm" onClick={() => send(text)}>{text}</Button>)}</Inline>}
            />
          )}
          {turns.map(({ id, from, text, status }, index) =>
            from === 'user' ? (
              <ChatMessage key={id} from="user" name="あなた" hideName>{text}</ChatMessage>
            ) : (
              <ChatMessage
                key={id}
                from="assistant"
                name="手続きの案内"
                status={status ?? 'done'}
                label={<AiLabel>就業規則と経費の手引きをもとに、AI が作った回答です。誤ることがあるので、大事なことは担当の部署に確かめてください。</AiLabel>}
                actions={
                  <>
                    {text && <Button size="sm" variant="ghost" onClick={() => void copy(text)}>コピーする</Button>}
                    {index === turns.length - 1 && (
                      <Button size="sm" variant={status === 'failed' ? 'outline' : 'ghost'} onClick={() => void answer(turns.slice(0, index))}>もう一度作る</Button>
                    )}
                  </>
                }
              >
                <Prose headings="plain" wide>{render(text)}</Prose>
              </ChatMessage>
            ),
          )}
        </ChatLog>
      )}
      <ChatComposer
        label="質問"
        placeholder="質問を入力"
        note="AI の回答は誤ることがあります。個人の情報は書かないでください。"
        busy={busy}
        onStop={stop}
        onSend={({ text }) => send(text)}
        disabled={loading || failed}
      />
    </Container>
  );
}
