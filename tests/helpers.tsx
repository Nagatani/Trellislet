import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';

let mounted: Array<{ root: Root; container: HTMLElement }> = [];

export function render(node: ReactNode) {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  act(() => root.render(node));
  mounted.push({ root, container });
  return { container, rerender: (next: ReactNode) => act(() => root.render(next)) };
}

export function cleanup() {
  for (const { root } of mounted) act(() => root.unmount());
  mounted = [];
  if (typeof document !== 'undefined') document.body.replaceChildren();
}

/** HTML を差し込み、先頭の要素を返す。 */
export function mount<T extends HTMLElement>(html: string): T {
  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = html;
  return container.firstElementChild as T;
}

export function $<T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`${selector} が見つかりません`);
  return found;
}

export const $$ = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(selector),
];

export function byText(selector: string, text: string, root: ParentNode = document): HTMLElement {
  const found = $$(selector, root).find((el) => el.textContent?.trim() === text);
  if (!found) throw new Error(`「${text}」の ${selector} が見つかりません`);
  return found;
}

export const click = (el: HTMLElement) => act(() => el.click());

/** フォーカス中の要素（または指定した要素）へ keydown を送り、既定動作が止められたかを返す。 */
export function press(key: string, init: KeyboardEventInit = {}, target: Element = document.activeElement ?? document.body) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, composed: true, ...init });
  act(() => {
    target.dispatchEvent(event);
  });
  return event.defaultPrevented;
}

export function type(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  act(() => {
    const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, 'value')!.set!.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  });
}
