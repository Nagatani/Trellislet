// Glyphlet の cyberpunk セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${body}</svg>`;

/** 直線だけの角張った形。`setIcons(cyberpunkIcons)` で使う。 */
export const cyberpunkIcons: ElementIconSet = {
  check: svg(
    '<path d="M4 12l5.5 5.5L20 7"/>',
  ),
  minus: svg(
    '<path fill="currentColor" stroke="none" d="M3.5 10.7h16l1 1v1.6h-16l-1-1z"/>',
  ),
  plus: svg(
    '<path fill="currentColor" stroke="none" d="M10.7 3.5h1.6l1 1v6.2h6.2l1 1v1.6h-7.2v7.2h-1.6l-1-1v-6.2H4.5l-1-1v-1.6h7.2z"/>',
  ),
  close: svg(
    '<path fill="currentColor" stroke="none" d="M5 5h3l4 5 4-5h3l-5.5 7 5.5 7h-3l-4-5-4 5H5l5.5-7z"/>',
  ),
  'chevron-down': svg(
    '<path fill="currentColor" stroke="none" d="M4 8h4l4 4 4-4h4l-8 8z"/>',
  ),
  info: svg(
    '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path fill="currentColor" stroke="none" d="M11 6.5h2v2h-2zM11 10.5h2v7h-2z"/>',
  ),
  success: svg(
    '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM7.5 12l3 3 6-6"/>',
  ),
  warning: svg(
    '<path d="M10.5 4h3L21 17.5 19 20H5l-2-2.5z"/><path fill="currentColor" stroke="none" d="M11 8.5h2V14h-2zM11 15.5h2v2h-2z"/>',
  ),
  danger: svg(
    '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM8.5 8.5l7 7M15.5 8.5l-7 7"/>',
  ),
  inbox: svg(
    '<path d="M6 4h12l3 9v7H3v-7zM3 13h5l2 3h4l2-3h5"/>',
  ),
  'trend-up': svg(
    '<path d="M3 17l6-6 4 4 6-6"/><path fill="currentColor" stroke="none" d="M13 5h8v8z"/>',
  ),
  'trend-down': svg(
    '<path d="M3 7l6 6 4-4 6 6"/><path fill="currentColor" stroke="none" d="M13 19h8v-8z"/>',
  ),
};
