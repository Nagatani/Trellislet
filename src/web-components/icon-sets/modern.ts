// Glyphlet の modern セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** ガラス板のような、細い線とずらした面。`setIcons(modernIcons)` で使う。 */
export const modernIcons: ElementIconSet = {
  check: svg(
    '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  ),
  minus: svg(
    '<path d="M5 12h14"/>',
  ),
  plus: svg(
    '<path d="M12 5v14"/><path d="M5 12h14"/>',
  ),
  close: svg(
    '<path d="M6.5 6.5l11 11"/><path d="M17.5 6.5l-11 11"/>',
  ),
  'chevron-down': svg(
    '<path d="M19 8.5l-7 7-7-7"/>',
  ),
  info: svg(
    '<g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M12 11.5v5"/><path d="M12 8h.01"/></g>',
  ),
  success: svg(
    '<g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16 9.5"/></g>',
  ),
  warning: svg(
    '<g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M10.3 4.5a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/></g><g transform="translate(-.75 -.75)"><path d="M10.3 4.5a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/><path d="M12 9v3.5"/><path d="M12 16h.01"/></g>',
  ),
  danger: svg(
    '<g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7"/><path d="M15.5 8.5l-7 7"/></g>',
  ),
  inbox: svg(
    '<g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M4 13l2.4-7.1A2.8 2.8 0 0 1 9.1 4h5.8a2.8 2.8 0 0 1 2.7 1.9L20 13v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/></g><g transform="translate(-.75 -.75)"><path d="M4 13l2.4-7.1A2.8 2.8 0 0 1 9.1 4h5.8a2.8 2.8 0 0 1 2.7 1.9L20 13v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M4 13h4a1 1 0 0 1 .9.6l.5 1a1.5 1.5 0 0 0 1.3.9h2.6a1.5 1.5 0 0 0 1.3-.9l.5-1a1 1 0 0 1 .9-.6h4"/></g>',
  ),
  'trend-up': svg(
    '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  ),
  'trend-down': svg(
    '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  ),
};
