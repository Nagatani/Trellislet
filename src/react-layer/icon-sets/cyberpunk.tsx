// src/components から `npm run generate` で生成。直接編集しない。
// Glyphlet の cyberpunk セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ReactNode } from 'react';
import type { IconProps, IconSet } from '../lib/icons';

const icon = (children: ReactNode) =>
  function Icon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
        {children}
      </svg>
    );
  };

/** 直線だけの角張った形。 */
export const cyberpunkIcons: IconSet = {
  check: icon(<><path d="M4 12l5.5 5.5L20 7"/></>),
  minus: icon(<><path fill="currentColor" stroke="none" d="M3.5 10.7h16l1 1v1.6h-16l-1-1z"/></>),
  plus: icon(<><path fill="currentColor" stroke="none" d="M10.7 3.5h1.6l1 1v6.2h6.2l1 1v1.6h-7.2v7.2h-1.6l-1-1v-6.2H4.5l-1-1v-1.6h7.2z"/></>),
  close: icon(<><path fill="currentColor" stroke="none" d="M5 5h3l4 5 4-5h3l-5.5 7 5.5 7h-3l-4-5-4 5H5l5.5-7z"/></>),
  'chevron-down': icon(<><path fill="currentColor" stroke="none" d="M4 8h4l4 4 4-4h4l-8 8z"/></>),
  'chevron-left': icon(<><path fill="currentColor" stroke="none" d="M16 4v4l-4 4 4 4v4l-8-8z"/></>),
  'chevron-right': icon(<><path fill="currentColor" stroke="none" d="M8 4v4l4 4-4 4v4l8-8z"/></>),
  'arrow-up': icon(<><path d="M12 21v-3M12 16v-6"/><path fill="currentColor" stroke="none" d="M5 11h14l-7-8z"/></>),
  'arrow-down': icon(<><path d="M12 3v3M12 8v6"/><path fill="currentColor" stroke="none" d="M5 13h14l-7 8z"/></>),
  sort: icon(<><path fill="currentColor" stroke="none" d="M5 10.5h4l3-3 3 3h4l-7-7zM5 13.5h4l3 3 3-3h4l-7 7z"/></>),
  search: icon(<><path d="M7 3h6l4 4v6l-4 4H7l-4-4V7zM15 15l6 6"/></>),
  info: icon(<><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/><path fill="currentColor" stroke="none" d="M11 6.5h2v2h-2zM11 10.5h2v7h-2z"/></>),
  success: icon(<><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM7.5 12l3 3 6-6"/></>),
  warning: icon(<><path d="M10.5 4h3L21 17.5 19 20H5l-2-2.5z"/><path fill="currentColor" stroke="none" d="M11 8.5h2V14h-2zM11 15.5h2v2h-2z"/></>),
  danger: icon(<><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM8.5 8.5l7 7M15.5 8.5l-7 7"/></>),
  menu: icon(<><path d="M3 6h18M3 12h12M3 18h18"/><path fill="currentColor" stroke="none" d="M17.5 11H21v2h-3.5z"/></>),
  sun: icon(<><path d="M10 8h4l2 2v4l-2 2h-4l-2-2v-4zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></>),
  moon: icon(<><path d="M11 3L5 7l-2 6 4 6 6 2 5-3 3-5-6 2-5-5z"/></>),
  copy: icon(<><path d="M8 8h13v10l-3 3H8zM5.5 16H3V3h13v2.5"/></>),
  download: icon(<><path d="M12 3v8M4 15v5h13l3-3v-2"/><path fill="currentColor" stroke="none" d="M6 10h12l-6 7z"/></>),
  upload: icon(<><path d="M12 17V9M4 15v5h13l3-3v-2"/><path fill="currentColor" stroke="none" d="M6 10h12l-6-7z"/></>),
  settings: icon(<><path d="M3 7h9M17 7h4M3 17h4M12 17h9"/><path fill="currentColor" stroke="none" d="M12 4h5v6h-5zM7 14h5v6H7z"/></>),
  trash: icon(<><path d="M3 6h18M9 6V3h6v3M5 6v15h11l3-3V6M10 10v7M14 10v7"/></>),
  grid: icon(<><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path fill="currentColor" stroke="none" d="M13 13h8v5l-3 3h-5z"/></>),
  bell: icon(<><path d="M6 15V8l4-4h4l4 4v7l2.5 3h-17z"/><path fill="currentColor" stroke="none" d="M9 20h6l-2 2h-2z"/></>),
  user: icon(<><path d="M9.5 3h5L17 5.5v3L14.5 11h-5L7 8.5v-3zM4 21v-4l3-3h10l3 3v4z"/></>),
  calendar: icon(<><path d="M3 5h18v13l-3 3H3zM8 2v5M16 2v5M3 10h18"/><path fill="currentColor" stroke="none" d="M7 13h3v3H7zM12 13h3v3h-3z"/></>),
  clock: icon(<><path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 7v5h4.5"/></>),
  'external-link': icon(<><path d="M10 5H4v15h12l3-3v-3M11 13l6-6"/><path fill="currentColor" stroke="none" d="M12 3h9v9z"/></>),
  file: icon(<><path d="M5 3h9l5 5v13H8l-3-3z"/><path fill="currentColor" stroke="none" d="M13 3l6 6h-6z"/></>),
  folder: icon(<><path d="M3 4h6l3 3h9v10l-3 3H3z"/><path fill="currentColor" stroke="none" d="M13 14h5v2.5h-5z"/></>),
  inbox: icon(<><path d="M6 4h12l3 9v7H3v-7zM3 13h5l2 3h4l2-3h5"/></>),
  'trend-down': icon(<><path d="M3 7l6 6 4-4 6 6"/><path fill="currentColor" stroke="none" d="M13 19h8v-8z"/></>),
  'trend-up': icon(<><path d="M3 17l6-6 4 4 6-6"/><path fill="currentColor" stroke="none" d="M13 5h8v8z"/></>),
  more: icon(<><path fill="currentColor" stroke="none" d="M3.5 10.5h3v3h-3zM10.5 10.5h3v3h-3zM17.5 10.5h3v3h-3z"/></>),
  reset: icon(<><path d="M4 13v3l4 4h8l4-4V8l-4-4H9L6 7"/><path fill="currentColor" stroke="none" d="M3 3v8h8z"/></>),
};
