// src/components から `npm run generate` で生成。直接編集しない。
// Glyphlet の retro セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ReactNode } from 'react';
import type { IconProps, IconSet } from '../lib/icons';

const icon = (children: ReactNode) =>
  function Icon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges" {...props} strokeWidth={undefined} style={{ width: 'max(16px, round(1em, 16px))', height: 'max(16px, round(1em, 16px))', ...props.style }}>
        {children}
      </svg>
    );
  };

/** 16×16 のドット絵。1 ドットが整数の画素になるよう、大きさを 16px の倍数にそろえる。 */
export const retroIcons: IconSet = {
  check: icon(<><path d="M19.5 4.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-3h3v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5z"/></>),
  minus: icon(<><path d="M4.5 10.5h15v3h-15z"/></>),
  plus: icon(<><path d="M10.5 4.5h3v6h6v3h-6v6h-3v-6h-6v-3h6z"/></>),
  close: icon(<><path d="M4.5 4.5h3v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v3h1.5v1.5h1.5v1.5h1.5v3h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-3v1.5h-1.5v1.5h-1.5v1.5h-3v-3h1.5v-1.5h1.5v-1.5h1.5v-3h-1.5v-1.5h-1.5v-1.5h-1.5z"/></>),
  'chevron-down': icon(<><path d="M4.5 7.5h3v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5z"/></>),
  'chevron-left': icon(<><path d="M13.5 4.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v3h1.5v1.5h1.5v1.5h1.5v3h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5z"/></>),
  'chevron-right': icon(<><path d="M7.5 4.5h3v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-3h1.5v-1.5h1.5v-1.5h1.5v-3h-1.5v-1.5h-1.5v-1.5h-1.5z"/></>),
  'arrow-up': icon(<><path d="M10.5 1.5h3v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v3h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v16.5h-3v-16.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5z"/></>),
  'arrow-down': icon(<><path d="M10.5 1.5h3v16.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-3h1.5v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5z"/></>),
  sort: icon(<><path d="M10.5 3h3v1.5h1.5v1.5h1.5v1.5h1.5v3h-3v-1.5h-1.5v-1.5h-3v1.5h-1.5v1.5h-3v-3h1.5v-1.5h1.5v-1.5h1.5zM6 13.5h3v1.5h1.5v1.5h3v-1.5h1.5v-1.5h3v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5z"/></>),
  search: icon(<><path data-layer="tone" opacity=".35" d="M6 3h6v1.5h1.5v1.5h1.5v6h-1.5v1.5h-1.5v1.5h-6v-1.5h-1.5v-1.5h-1.5v-6h1.5v1.5h1.5v-1.5h3v-1.5h-3zM6 4.5v1.5h-1.5v-1.5z"/><path d="M6 1.5h6v1.5h-6zM6 3v1.5h-1.5v1.5h-1.5v-3zM12 3h3v3h-1.5v-1.5h-1.5zM3 6v6h-1.5v-6zM15 6h1.5v6h-1.5zM3 12h1.5v1.5h1.5v1.5h-3zM15 12v3h1.5v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h1.5v-1.5zM6 15h6v1.5h-6z"/></>),
  info: icon(<><path d="M7.5 1.5h9v1.5h3v1.5h1.5v3h1.5v9h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-9h1.5v-3h1.5v-1.5h3zM12 6h-1.5v3h3v-3zM12 10.5h-1.5v7.5h3v-7.5z"/></>),
  success: icon(<><path d="M7.5 1.5h9v1.5h3v1.5h1.5v3h1.5v9h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-9h1.5v-3h1.5v-1.5h3zM18 6h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v-1.5h-1.5v-1.5h-1.5v3h1.5v1.5h1.5v1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5z"/></>),
  warning: icon(<><path data-layer="tone" opacity=".35" d="M10.5 4.5h3v3h-3zM10.5 7.5v7.5h3v-7.5h1.5v3h1.5v3h1.5v3h1.5v3h1.5v1.5h-18v-1.5h1.5v-3h1.5v-3h1.5v-3h1.5v-3zM12 16.5h-1.5v3h3v-3z"/><path d="M10.5 1.5h3v3h-3zM10.5 4.5v3h-1.5v-3zM13.5 4.5h1.5v3h-1.5zM10.5 7.5h3v7.5h-3zM9 7.5v3h-1.5v-3zM15 7.5h1.5v3h-1.5zM7.5 10.5v3h-1.5v-3zM16.5 10.5h1.5v3h-1.5zM6 13.5v3h-1.5v-3zM18 13.5h1.5v3h-1.5zM4.5 16.5v3h-1.5v-3zM19.5 16.5h1.5v3h-1.5zM10.5 16.5h3v3h-3zM3 19.5v1.5h18v-1.5h1.5v3h-21v-3z"/></>),
  danger: icon(<><path d="M7.5 1.5h9v1.5h3v1.5h1.5v3h1.5v9h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-9h1.5v-3h1.5v-1.5h3zM7.5 7.5h-1.5v1.5h1.5v1.5h1.5v3h-1.5v1.5h-1.5v1.5h3v-1.5h1.5v-1.5h3v1.5h1.5v1.5h3v-1.5h-1.5v-1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h-3v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5z"/></>),
  menu: icon(<><path d="M1.5 4.5h21v3h-21zM1.5 10.5h21v3h-21zM1.5 16.5h21v3h-21z"/></>),
  sun: icon(<><path data-layer="tone" opacity=".35" d="M7.5 7.5h9v9h-9z"/><path d="M10.5 1.5h3v3h-3zM3 3h1.5v1.5h-1.5zM4.5 4.5h1.5v1.5h-1.5zM19.5 3h1.5v1.5h-1.5zM19.5 4.5v1.5h-1.5v-1.5zM7.5 6h9v1.5h-9zM7.5 7.5v9h-1.5v-9zM16.5 7.5h1.5v9h-1.5zM1.5 10.5h3v3h-3zM19.5 10.5h3v3h-3zM7.5 16.5h9v1.5h-9zM4.5 18h1.5v1.5h-1.5zM4.5 19.5v1.5h-1.5v-1.5zM18 18h1.5v1.5h-1.5zM19.5 19.5h1.5v1.5h-1.5zM10.5 19.5h3v3h-3z"/></>),
  moon: icon(<><path data-layer="tone" opacity=".35" d="M7.5 3h3v1.5h-1.5v1.5h-1.5v6h1.5v1.5h1.5v1.5h3v1.5h4.5v1.5h-1.5v1.5h-3v1.5h-4.5v-1.5h-3v-1.5h-1.5v-3h-1.5v-6h1.5v-3h1.5v-1.5h1.5z"/><path d="M7.5 1.5h6v1.5h-1.5v1.5h-1.5v-1.5h-3zM7.5 3v1.5h-1.5v-1.5zM6 4.5v1.5h-1.5v-1.5zM10.5 4.5v1.5h-1.5v-1.5zM4.5 6v3h-1.5v-3zM9 6v6h-1.5v-6zM3 9v6h-1.5v-6zM9 12h1.5v1.5h-1.5zM10.5 13.5h3v1.5h-3zM3 15h1.5v3h-1.5zM13.5 15h6v-1.5h3v1.5h-1.5v1.5h-1.5v1.5h-1.5v-1.5h-4.5zM4.5 18h1.5v1.5h-1.5zM18 18v1.5h-1.5v-1.5zM6 19.5h3v1.5h-3zM16.5 19.5v1.5h-3v-1.5zM9 21h4.5v1.5h-4.5z"/></>),
  copy: icon(<><path data-layer="tone" opacity=".35" d="M9 9h12v12h-12z"/><path d="M1.5 1.5h13.5v6h7.5v15h-15v-7.5h-6zM4.5 3h-1.5v10.5h4.5v-6h6v-4.5zM10.5 9h-1.5v12h12v-12z"/></>),
  download: icon(<><path d="M10.5 1.5h3v10.5h1.5v-1.5h1.5v-1.5h1.5v3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-3h1.5v1.5h1.5v1.5h1.5zM1.5 16.5h3v3h15v-3h3v6h-21z"/></>),
  upload: icon(<><path d="M10.5 1.5h3v1.5h1.5v1.5h1.5v1.5h1.5v3h-1.5v-1.5h-1.5v-1.5h-1.5v9h-3v-9h-1.5v1.5h-1.5v1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h1.5zM1.5 16.5h3v3h15v-3h3v6h-21z"/></>),
  settings: icon(<><path data-layer="tone" opacity=".35" d="M7.5 4.5h3v4.5h-3zM13.5 15h3v4.5h-3z"/><path d="M6 3h6v3h10.5v1.5h-10.5v3h-6v-3h-4.5v-1.5h4.5zM9 4.5h-1.5v4.5h3v-4.5zM12 13.5h6v3h4.5v1.5h-4.5v3h-6v-3h-10.5v-1.5h10.5zM15 15h-1.5v4.5h3v-4.5z"/></>),
  trash: icon(<><path data-layer="tone" opacity=".35" d="M4.5 7.5h15v13.5h-15zM7.5 9h-1.5v10.5h1.5zM12 9h-1.5v10.5h3v-10.5zM18 9h-1.5v10.5h1.5z"/><path d="M7.5 1.5h9v3h6v1.5h-1.5v16.5h-18v-16.5h-1.5v-1.5h6zM10.5 3h-1.5v1.5h6v-1.5zM6 7.5h-1.5v13.5h15v-13.5zM6 9h1.5v10.5h-1.5zM10.5 9h3v10.5h-3zM16.5 9h1.5v10.5h-1.5z"/></>),
  grid: icon(<><path data-layer="tone" opacity=".35" d="M3 3h6v6h-6zM15 3h6v6h-6zM3 15h6v6h-6zM15 15h6v6h-6z"/><path d="M1.5 1.5h9v9h-9zM4.5 3h-1.5v6h6v-6zM13.5 1.5h9v9h-9zM16.5 3h-1.5v6h6v-6zM1.5 13.5h9v9h-9zM4.5 15h-1.5v6h6v-6zM13.5 13.5h9v9h-9zM16.5 15h-1.5v6h6v-6z"/></>),
  bell: icon(<><path data-layer="tone" opacity=".35" d="M7.5 4.5h9v1.5h1.5v7.5h1.5v3h-15v-3h1.5v-7.5h1.5z"/><path d="M10.5 1.5h3v1.5h3v1.5h-9v-1.5h3zM7.5 4.5v1.5h-1.5v-1.5zM16.5 4.5h1.5v1.5h-1.5zM6 6v7.5h-1.5v-7.5zM18 6h1.5v7.5h-1.5zM4.5 13.5v3h15v-3h1.5v3h1.5v1.5h-21v-1.5h1.5v-3zM9 19.5h6v1.5h-1.5v1.5h-3v-1.5h-1.5z"/></>),
  user: icon(<><path data-layer="tone" opacity=".35" d="M7.5 3h9v7.5h-9zM4.5 15h15v1.5h1.5v4.5h-18v-4.5h1.5z"/><path d="M7.5 1.5h9v1.5h-9zM7.5 3v7.5h-1.5v-7.5zM16.5 3h1.5v7.5h-1.5zM7.5 10.5h9v1.5h-9zM4.5 13.5h15v1.5h-15zM4.5 15v1.5h-1.5v-1.5zM19.5 15h1.5v1.5h-1.5zM3 16.5v4.5h18v-4.5h1.5v6h-21v-6z"/></>),
  calendar: icon(<><path data-layer="tone" opacity=".35" d="M3 9h18v10.5h-18zM6 10.5h-1.5v3h3v-3zM12 10.5h-1.5v3h3v-3zM18 10.5h-1.5v3h3v-3zM6 15h-1.5v3h3v-3zM12 15h-1.5v3h3v-3zM18 15h-1.5v3h3v-3z"/><path d="M6 1.5h1.5v3h9v-3h1.5v3h4.5v16.5h-21v-16.5h4.5zM4.5 9h-1.5v10.5h18v-10.5zM4.5 10.5h3v3h-3zM10.5 10.5h3v3h-3zM16.5 10.5h3v3h-3zM4.5 15h3v3h-3zM10.5 15h3v3h-3zM16.5 15h3v3h-3z"/></>),
  clock: icon(<><path data-layer="tone" opacity=".35" d="M7.5 3h9v1.5h3v3h1.5v9h-1.5v3h-3v1.5h-9v-1.5h-3v-3h-1.5v-9h1.5v-3h3zM12 4.5h-1.5v9h1.5v1.5h6v-3h-4.5v-7.5z"/><path d="M7.5 1.5h9v1.5h-9zM7.5 3v1.5h-3v-1.5zM16.5 3h3v1.5h-3zM4.5 4.5v3h-1.5v-3zM19.5 4.5h1.5v3h-1.5zM10.5 4.5h3v7.5h4.5v3h-6v-1.5h-1.5zM3 7.5v9h-1.5v-9zM21 7.5h1.5v9h-1.5zM3 16.5h1.5v3h-1.5zM21 16.5v3h-1.5v-3zM4.5 19.5h3v1.5h-3zM19.5 19.5v1.5h-3v-1.5zM7.5 21h9v1.5h-9z"/></>),
  'external-link': icon(<><path d="M12 1.5h10.5v9h-3v-4.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h-4.5zM1.5 6h7.5v1.5h-6v13.5h13.5v-9h1.5v10.5h-16.5z"/></>),
  file: icon(<><path data-layer="tone" opacity=".35" d="M6 3h7.5v4.5h4.5v13.5h-12z"/><path d="M4.5 1.5h10.5v1.5h1.5v1.5h1.5v1.5h1.5v16.5h-15zM7.5 3h-1.5v18h12v-13.5h-4.5v-4.5z"/></>),
  folder: icon(<><path data-layer="tone" opacity=".35" d="M3 4.5h9v1.5h9v1.5h-18zM3 9h18v10.5h-18z"/><path d="M3 3h7.5v1.5h-7.5zM3 4.5v3h18v-1.5h1.5v13.5h-1.5v-10.5h-18v10.5h-1.5v-15zM12 4.5h9v1.5h-9zM3 19.5h18v1.5h-18z"/></>),
  inbox: icon(<><path data-layer="tone" opacity=".35" d="M3 13.5h4.5v3h9v-3h4.5v6h-18z"/><path d="M4.5 3h15v3h-1.5v-1.5h-12v1.5h-1.5zM4.5 6v3h-1.5v-3zM19.5 6h1.5v3h-1.5zM3 9v3h6v3h6v-3h6v-3h1.5v12h-21v-12zM4.5 13.5h-1.5v6h18v-6h-4.5v3h-9v-3z"/></>),
  'trend-down': icon(<><path d="M1.5 6h1.5v1.5h1.5v1.5h1.5v1.5h3v-1.5h1.5v-1.5h1.5v-1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v1.5h1.5v-3h3v9h-9v-3h4.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-3v-1.5h-1.5v-1.5h-1.5v-1.5h-1.5z"/></>),
  'trend-up': icon(<><path d="M13.5 6h9v9h-3v-3h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v1.5h-1.5v-1.5h-1.5v-1.5h-1.5v-1.5h-3v1.5h-1.5v1.5h-1.5v1.5h-1.5v-3h1.5v-1.5h1.5v-1.5h1.5v-1.5h3v1.5h1.5v1.5h1.5v1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h1.5v-1.5h-4.5z"/></>),
  more: icon(<><path d="M3 10.5h3v3h-3zM10.5 10.5h3v3h-3zM18 10.5h3v3h-3z"/></>),
  reset: icon(<><path d="M1.5 1.5h3v3h1.5v-1.5h3v-1.5h7.5v1.5h3v1.5h1.5v3h1.5v7.5h-1.5v3h-1.5v1.5h-3v1.5h-9v-1.5h-3v-1.5h-1.5v-3h-1.5v-3h3v3h1.5v1.5h1.5v1.5h9v-1.5h1.5v-1.5h1.5v-7.5h-1.5v-1.5h-1.5v-1.5h-7.5v1.5h-1.5v1.5h3v1.5h-9z"/></>),
};
