// src/components から `npm run generate` で生成。直接編集しない。
import { useEffect, useRef, type RefObject } from 'react';

const TABBABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

/** Tab キーで到達できる要素を DOM 順で返す。 */
export function getTabbable(container: HTMLElement): HTMLElement[] {
  const found = [...container.querySelectorAll<HTMLElement>(TABBABLE)].filter(
    (el) =>
      el.tabIndex >= 0 &&
      !el.closest('[inert], [hidden]') &&
      !el.matches('fieldset[disabled] *') &&
      (el.checkVisibility?.({ visibilityProperty: true }) ?? true),
  );
  // ラジオボタンは、選択済みの項目があればそれだけが Tab の対象になる
  return found.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== 'radio' || el.checked || !el.name) return true;
    return !found.some(
      (other) =>
        other instanceof HTMLInputElement &&
        other.type === 'radio' &&
        other.name === el.name &&
        other.form === el.form &&
        other.checked,
    );
  });
}

// 開いている順のレイヤー。Esc と Tab に反応するのは末尾（最前面）だけ。
const layers: object[] = [];
let restoreScroll: (() => void) | undefined;

function lockScroll() {
  const { body, documentElement } = document;
  const { overflow, paddingRight } = body.style;
  const scrollbar = window.innerWidth - documentElement.clientWidth;
  body.style.overflow = 'hidden';
  if (scrollbar > 0) {
    body.style.paddingRight = `calc(${getComputedStyle(body).paddingRight || '0px'} + ${scrollbar}px)`;
  }
  return () => {
    body.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
  };
}

export interface ModalLayerOptions {
  open: boolean;
  onClose: () => void;
  containerRef: RefObject<HTMLElement | null>;
  /** 開いたときにフォーカスする要素。省略時は `[autofocus]` / `[data-autofocus]`、最初の Tab 対象、容器の順。 */
  initialFocusRef?: RefObject<HTMLElement | null> | undefined;
  closeOnEscape?: boolean;
}

/** モーダルな面に必要な挙動（フォーカストラップ、Esc、スクロールロック、フォーカス復帰）をまとめて付ける。 */
export function useModalLayer({
  open,
  onClose,
  containerRef,
  initialFocusRef,
  closeOnEscape = true,
}: ModalLayerOptions) {
  const latest = useRef({ onClose, closeOnEscape });
  useEffect(() => {
    latest.current = { onClose, closeOnEscape };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!open || !container) return;

    const layer = {};
    const opener = document.activeElement;
    const isTop = () => layers.at(-1) === layer;
    if (layers.length === 0) restoreScroll = lockScroll();
    layers.push(layer);

    // autoFocus 済みの要素が中にあれば尊重する
    if (!container.contains(document.activeElement)) {
      const target =
        initialFocusRef?.current ??
        container.querySelector<HTMLElement>('[data-autofocus]') ??
        getTabbable(container)[0] ??
        container;
      target.focus({ preventScroll: true });
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (!isTop() || event.defaultPrevented) return;
      if (event.key === 'Escape' && !event.isComposing) {
        if (!latest.current.closeOnEscape) return;
        event.preventDefault();
        latest.current.onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = getTabbable(container);
      const first = items[0];
      const last = items.at(-1);
      const active = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
        container.focus();
      } else if (event.shiftKey && (active === first || active === container || !container.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !container.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (!isTop() || container.contains(event.target as Node)) return;
      (getTabbable(container)[0] ?? container).focus();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      layers.splice(layers.indexOf(layer), 1);
      if (layers.length === 0) restoreScroll?.();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open, containerRef, initialFocusRef]);
}
