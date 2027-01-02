// src/components から `npm run generate` で生成。直接編集しない。
/** 対話の部品が使う、スクロールと送信キーの判断。 */

const NEAR = 8;

export interface Follow {
  /** いちばん新しい所へ動かし、以後の追従を再開する。 */
  toLatest: () => void;
  stop: () => void;
}

/**
 * 中身が伸びたとき、下端を見ている間だけ下端に付いていく。
 * 上へ動かして読んでいるとき、文字を選んでいるときは、動かさない。
 * `onChange` は、下端を見ているかどうかと、離れている間に中身が増えたかどうかを受け取る。
 */
export function followBottom(scroller: HTMLElement, content: HTMLElement, onChange: (state: { atBottom: boolean; unread: boolean }) => void): Follow {
  let following = true;
  let unread = false;
  let lastTop = scroller.scrollTop;
  let lastHeight = content.offsetHeight;
  const atBottom = () => scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= NEAR;
  const set = (next: boolean, nextUnread: boolean) => {
    if (next === following && nextUnread === unread) return;
    following = next;
    unread = nextUnread;
    onChange({ atBottom: following, unread });
  };
  const toLatest = () => {
    scroller.scrollTop = scroller.scrollHeight;
    lastTop = scroller.scrollTop;
    set(true, false);
  };
  const selecting = () => {
    const selection = scroller.ownerDocument.getSelection();
    if (!selection || selection.isCollapsed) return false;
    // Web Components 版では、選んだ文字はスクロールする枠の外（ホストの子）にある
    const root = scroller.getRootNode();
    return (root instanceof ShadowRoot ? root.host : scroller).contains(selection.anchorNode);
  };
  const onScroll = () => {
    const up = scroller.scrollTop < lastTop;
    lastTop = scroller.scrollTop;
    if (atBottom()) set(true, false);
    // わずかに上へ動かしただけでも、読んでいるとみなす
    else if (up) set(false, unread);
  };
  const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => {
    const grew = content.offsetHeight > lastHeight;
    lastHeight = content.offsetHeight;
    if (following && !selecting()) toLatest();
    else if (atBottom()) set(true, false);
    else set(false, unread || grew);
  });
  scroller.addEventListener('scroll', onScroll, { passive: true });
  observer?.observe(content);
  observer?.observe(scroller);
  toLatest();
  return {
    toLatest,
    stop: () => {
      scroller.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    },
  };
}

export type SubmitKey = 'enter' | 'mod-enter';

interface KeyLike {
  key: string;
  keyCode: number;
  isComposing: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
}

/** そのキーで送信するか。日本語の変換を確定する Enter では送らない。 */
export function submitsOn(event: KeyLike, submitKey: SubmitKey, touch: boolean): boolean {
  // Safari は、確定の Enter を変換が終わったあとに送ってくる。そのときだけ keyCode が 229 になる
  if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return false;
  if (event.metaKey || event.ctrlKey) return true;
  // 画面のキーボードでは Shift + Enter を打てないので、Enter は改行にする
  return submitKey === 'enter' && !event.shiftKey && !event.altKey && !touch;
}

/** 指で操作する端末か。 */
export const isTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
