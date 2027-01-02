import { useState } from 'react';
import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiLabel, ChatComposer, ChatLog, ChatMessage, ToastProvider } from '../src/components';
import { submitsOn } from '../src/components/lib/chat';
import { ChatScreen, type ReplyOptions } from '../src/templates/ChatScreen';
import '../src/web-components';
import { $, $$, byText, click, mount, press, render, type } from './helpers';

const key = (over: object = {}) => ({ key: 'Enter', keyCode: 13, isComposing: false, shiftKey: false, altKey: false, metaKey: false, ctrlKey: false, ...over });

describe('送信するキー', () => {
  it('変換を確定する Enter では送らない', () => {
    expect(submitsOn(key(), 'enter', false)).toBe(true);
    expect(submitsOn(key({ isComposing: true }), 'enter', false)).toBe(false);
    // Safari は、変換が終わったあとに keyCode 229 の Enter を送る
    expect(submitsOn(key({ keyCode: 229 }), 'enter', false)).toBe(false);
    expect(submitsOn(key({ keyCode: 229, metaKey: true }), 'enter', false)).toBe(false);
  });

  it('改行したいときの Enter では送らない', () => {
    expect(submitsOn(key({ shiftKey: true }), 'enter', false)).toBe(false);
    expect(submitsOn(key(), 'enter', true)).toBe(false);
    expect(submitsOn(key(), 'mod-enter', false)).toBe(false);
    expect(submitsOn(key({ ctrlKey: true }), 'mod-enter', true)).toBe(true);
  });
});

const pdf = new File(['x'], '領収書.pdf', { type: 'application/pdf' });
const choose = (root: ParentNode, ...files: File[]) => {
  const picker = $<HTMLInputElement>('input[type=file]', root);
  Object.defineProperty(picker, 'files', { value: files, configurable: true });
  act(() => void picker.dispatchEvent(new Event('change', { bubbles: true })));
};

describe.each(['React', 'Web Components'])('%s の ChatComposer', (format) => {
  const open = (props: { busy?: boolean; accept?: string } = {}) => {
    const sent = vi.fn();
    const stopped = vi.fn();
    const rejected = vi.fn();
    if (format === 'React') {
      const { container } = render(<ChatComposer {...props} onSend={sent} onStop={stopped} onReject={(files) => rejected(files.length)} />);
      return { root: container as ParentNode, sent, stopped, rejected };
    }
    const host = mount<HTMLElementTagNameMap['tl-chat-composer']>(`<tl-chat-composer ${props.busy ? 'busy' : ''} accept="${props.accept ?? ''}"></tl-chat-composer>`);
    host.addEventListener('tl-send', (event) => sent((event as CustomEvent).detail));
    host.addEventListener('tl-stop', stopped);
    host.addEventListener('tl-reject', (event) => rejected((event as CustomEvent).detail.files.length));
    return { root: host.shadowRoot! as ParentNode, sent, stopped, rejected };
  };
  const input = (root: ParentNode) => $<HTMLTextAreaElement>('textarea', root);
  const button = (root: ParentNode, name: string) => $<HTMLButtonElement>(`button[aria-label="${name}"]`, root);

  it('Enter で前後の空白を除いて送り、欄を空にする。空白だけでは送らない', () => {
    const { root, sent } = open();
    expect(button(root, '送信する').disabled).toBe(true);
    type(input(root), ' \n');
    press('Enter', { keyCode: 13 } as KeyboardEventInit, input(root));
    expect(sent).not.toHaveBeenCalled();
    type(input(root), ' 送料は？ ');
    press('Enter', { keyCode: 229 } as KeyboardEventInit, input(root));
    expect(sent).not.toHaveBeenCalled();
    press('Enter', { keyCode: 13 } as KeyboardEventInit, input(root));
    expect(sent).toHaveBeenCalledExactlyOnceWith({ text: '送料は？', files: [] });
    expect(input(root).value).toBe('');
  });

  it('作っている間は送らず、書きかけを残す。二度押しでは止めない', () => {
    const { root, sent, stopped } = open({ busy: true });
    type(input(root), '次の質問');
    press('Enter', { keyCode: 13 } as KeyboardEventInit, input(root));
    expect([sent.mock.calls.length, input(root).value]).toEqual([0, '次の質問']);
    act(() => void button(root, '止める').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 })));
    expect(stopped).not.toHaveBeenCalled();
    click(button(root, '止める'));
    expect(stopped).toHaveBeenCalledOnce();
  });

  it('ファイルだけでも送れ、受け付けないものは知らせる', () => {
    const { root, sent, rejected } = open({ accept: '.pdf' });
    choose(root, pdf, new File(['x'], 'a.exe'));
    expect(rejected).toHaveBeenCalledExactlyOnceWith(1);
    expect($$('li', root)).toHaveLength(1);
    click(button(root, '送信する'));
    expect(sent).toHaveBeenCalledExactlyOnceWith({ text: '', files: [pdf] });
    expect($$('li', root)).toHaveLength(0);
  });
});

it('accept がなければ、添付の入口を作らない', () => {
  const { container } = render(<ChatComposer onSend={() => {}} />);
  expect($$('input', container)).toHaveLength(0);
});

describe('発言と枠', () => {
  it('届いている途中は操作を出さず、止めたことと失敗を文で示す', () => {
    const actions = <button>コピー</button>;
    const { container, rerender } = render(<ChatMessage from="assistant" name="案内" status="streaming" actions={actions}>途中</ChatMessage>);
    const article = $('article', container);
    expect([article.getAttribute('aria-busy'), article.getAttribute('aria-label'), $$('button', container).length]).toEqual(['true', '案内の発言', 0]);
    rerender(<ChatMessage from="assistant" name="案内" status="stopped" actions={actions}>途中</ChatMessage>);
    expect(container.textContent).toContain('途中で止めました');
    expect($$('button', container)).toHaveLength(1);
    const host = mount<HTMLElementTagNameMap['tl-chat-message']>('<tl-chat-message name="案内" status="failed"></tl-chat-message>');
    expect($('#status', host.shadowRoot!).textContent).toBe('回答を作れませんでした');
    host.status = 'streaming';
    expect($('article', host.shadowRoot!).getAttribute('aria-busy')).toBe('true');
  });

  it('読み上げるのは状況だけで、発言の中身は読み上げの対象にしない', () => {
    const { container } = render(<ChatLog announcement="回答が届きました"><ChatMessage from="user" name="あなた">質問</ChatMessage></ChatLog>);
    expect($$('[role="status"], [aria-live], [role="log"], [role="alert"]', container).map((el) => el.textContent)).toEqual(['回答が届きました']);
  });

  it('上へ動かすと追従をやめ、ボタンで戻れる', () => {
    const { container } = render(<ChatLog>発言</ChatLog>);
    const scroller = $('[role="region"]', container);
    Object.defineProperties(scroller, { scrollHeight: { value: 1000 }, clientHeight: { value: 200 } });
    const scrollTo = (top: number) => act(() => {
      scroller.scrollTop = top;
      scroller.dispatchEvent(new Event('scroll'));
    });
    scrollTo(800);
    expect($$('button', container)).toHaveLength(0);
    scrollTo(795);
    expect($$('button', container)).toHaveLength(0);
    scrollTo(780);
    click(byText('button', '最新の位置へ', container));
    expect([scroller.scrollTop, $$('button', container).length, document.activeElement]).toEqual([1000, 0, scroller]);
  });
});

it('AiLabel は、書き直すと「戻す」に変わり、戻すと印にフォーカスが移る', () => {
  function Demo() {
    const [edited, setEdited] = useState(true);
    return <AiLabel edited={edited} onRevert={() => setEdited(false)}>議事録をもとにしました</AiLabel>;
  }
  const { container } = render(<Demo />);
  click(byText('button', 'AI の案に戻す', container));
  expect(document.activeElement).toBe(byText('button', 'AI が作成', container));
  click(byText('button', 'AI が作成', container));
  expect($('[role="dialog"]', container).textContent).toContain('議事録をもとにしました');

  const host = mount<HTMLElementTagNameMap['tl-ai-label']>('<tl-ai-label edited>説明</tl-ai-label>');
  host.addEventListener('tl-revert', () => (host.edited = false));
  $('tl-button', host.shadowRoot!).click();
  // jsdom は delegatesFocus に対応しないので、入れ替わることだけを見る
  expect($$('tl-popover, tl-button', host.shadowRoot!).map((el) => el.localName)).toEqual(['tl-popover']);
});

describe('対話のひな形', () => {
  afterEach(() => void vi.useRealTimers());
  const flush = () => act(() => Promise.resolve());
  const ask = async (reply: (turns: readonly unknown[], options: ReplyOptions) => Promise<void>) => {
    const { container } = render(<ToastProvider><ChatScreen load={async () => []} reply={reply} /></ToastProvider>);
    await flush();
    click(byText('button', '領収書をなくしたときは？', container));
    await flush();
    return container;
  };

  it('止めたあとに届いた分は足さず、作り直せる', async () => {
    const runs: ReplyOptions[] = [];
    const container = await ask((_, options) => new Promise(() => runs.push(options)));
    act(() => runs[0]!.onText('前半'));
    click($('button[aria-label="止める"]', container));
    expect(runs[0]!.signal.aborted).toBe(true);
    act(() => runs[0]!.onText('後半'));
    expect(container.textContent).toContain('途中で止めました');
    expect(container.textContent).not.toContain('後半');
    click(byText('button', 'もう一度作る', container));
    await flush();
    act(() => runs[1]!.onText('新しい回答'));
    expect(container.textContent).not.toContain('前半');
    expect($$('article', container)).toHaveLength(2);
  });

  it('失敗を知らせ、質問は残す', async () => {
    const container = await ask(() => Promise.reject(new Error('見本')));
    await flush();
    expect($$('[role="status"]', container).map((el) => el.textContent)).toContain('回答を作れませんでした');
    expect($$('article', container).map((el) => el.textContent)[0]).toContain('領収書をなくしたときは？');
  });
});
