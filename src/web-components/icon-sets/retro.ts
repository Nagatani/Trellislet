// Glyphlet の retro セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="currentColor" shape-rendering="crispEdges" style="width:max(16px, round(1em, 16px));height:max(16px, round(1em, 16px))">${body}</svg>`;

/** 16×16 のドット絵。1 ドットが整数の画素になるよう、大きさを 16px の倍数にそろえる。`setIcons(retroIcons)` で使う。 */
export const retroIcons: ElementIconSet = {
  check: svg(
    '<path d="M19.5 4.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-3h3v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5z"/>',
  ),
  minus: svg(
    '<path d="M4.5 10.5h15v3h-15z"/>',
  ),
  plus: svg(
    '<path d="M10.5 4.5h3v6h6v3h-6v6h-3v-6h-6v-3h6z"/>',
  ),
  close: svg(
    '<path d="M4.5 4.5h3v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v3h1.5v1.5h1.5v1.5h1.5v3h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-3v1.5h-1.5v1.5h-1.5v1.5h-3v-3h1.5v-1.5h1.5v-1.5h1.5v-3h-1.5v-1.5h-1.5v-1.5h-1.5z"/>',
  ),
  'chevron-down': svg(
    '<path d="M4.5 7.5h3v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5z"/>',
  ),
  info: svg(
    '<path d="M7.5 1.5h9v1.5h3v1.5h1.5v3h1.5v9h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-9h1.5v-3h1.5v-1.5h3zM12 6h-1.5v3h3v-3zM12 10.5h-1.5v7.5h3v-7.5z"/>',
  ),
  success: svg(
    '<path d="M7.5 1.5h9v1.5h3v1.5h1.5v3h1.5v9h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-9h1.5v-3h1.5v-1.5h3zM18 6h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v-1.5h-1.5v-1.5h-1.5v3h1.5v1.5h1.5v1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5z"/>',
  ),
  warning: svg(
    '<path data-layer="tone" opacity=".35" d="M10.5 4.5h3v3h-3zM10.5 7.5v7.5h3v-7.5h1.5v3h1.5v3h1.5v3h1.5v3h1.5v1.5h-18v-1.5h1.5v-3h1.5v-3h1.5v-3h1.5v-3zM12 16.5h-1.5v3h3v-3z"/><path d="M10.5 1.5h3v3h-3zM10.5 4.5v3h-1.5v-3zM13.5 4.5h1.5v3h-1.5zM10.5 7.5h3v7.5h-3zM9 7.5v3h-1.5v-3zM15 7.5h1.5v3h-1.5zM7.5 10.5v3h-1.5v-3zM16.5 10.5h1.5v3h-1.5zM6 13.5v3h-1.5v-3zM18 13.5h1.5v3h-1.5zM4.5 16.5v3h-1.5v-3zM19.5 16.5h1.5v3h-1.5zM10.5 16.5h3v3h-3zM3 19.5v1.5h18v-1.5h1.5v3h-21v-3z"/>',
  ),
  danger: svg(
    '<path d="M7.5 1.5h9v1.5h3v1.5h1.5v3h1.5v9h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-9h1.5v-3h1.5v-1.5h3zM7.5 7.5h-1.5v1.5h1.5v1.5h1.5v3h-1.5v1.5h-1.5v1.5h3v-1.5h1.5v-1.5h3v1.5h1.5v1.5h3v-1.5h-1.5v-1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h-3v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5z"/>',
  ),
  inbox: svg(
    '<path data-layer="tone" opacity=".35" d="M3 13.5h4.5v3h9v-3h4.5v6h-18z"/><path d="M4.5 3h15v3h-1.5v-1.5h-12v1.5h-1.5zM4.5 6v3h-1.5v-3zM19.5 6h1.5v3h-1.5zM3 9v3h6v3h6v-3h6v-3h1.5v12h-21v-12zM4.5 13.5h-1.5v6h18v-6h-4.5v3h-9v-3z"/>',
  ),
  'trend-up': svg(
    '<path d="M13.5 6h9v9h-3v-3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-3v1.5h-1.5v1.5h-1.5v1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h1.5v-1.5h3v1.5h1.5v1.5h1.5v1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h-4.5z"/>',
  ),
  'trend-down': svg(
    '<path d="M1.5 6h1.5v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v-3h3v9h-9v-3h4.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5z"/>',
  ),
};
