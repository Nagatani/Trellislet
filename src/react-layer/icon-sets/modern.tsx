// src/components から `npm run generate` で生成。直接編集しない。
// Glyphlet の modern セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ReactNode } from 'react';
import type { IconProps, IconSet } from '../lib/icons';

const icon = (children: ReactNode) =>
  function Icon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
        {children}
      </svg>
    );
  };

/** ガラス板のような、細い線とずらした面。 */
export const modernIcons: IconSet = {
  check: icon(<><path d="M5 12.5l4.5 4.5L19 7.5"/></>),
  minus: icon(<><path d="M5 12h14"/></>),
  plus: icon(<><path d="M12 5v14"/><path d="M5 12h14"/></>),
  close: icon(<><path d="M6.5 6.5l11 11"/><path d="M17.5 6.5l-11 11"/></>),
  'chevron-down': icon(<><path d="M19 8.5l-7 7-7-7"/></>),
  'chevron-left': icon(<><path d="M15.5 19l-7-7 7-7"/></>),
  'chevron-right': icon(<><path d="M8.5 5l7 7-7 7"/></>),
  'arrow-up': icon(<><path d="M12 20V4"/><path d="M5 11l7-7 7 7"/></>),
  'arrow-down': icon(<><path d="M12 4v16"/><path d="M19 13l-7 7-7-7"/></>),
  sort: icon(<><path d="M7 9l5-5 5 5"/><path d="M17 15l-5 5-5-5"/></>),
  search: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="11" cy="11" r="7"/></g><g transform="translate(-.75 -.75)"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.05-4.05"/></g></>),
  info: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M12 11.5v5"/><path d="M12 8h.01"/></g></>),
  success: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16 9.5"/></g></>),
  warning: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M10.3 4.5a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/></g><g transform="translate(-.75 -.75)"><path d="M10.3 4.5a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z"/><path d="M12 9v3.5"/><path d="M12 16h.01"/></g></>),
  danger: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M8.5 8.5l7 7"/><path d="M15.5 8.5l-7 7"/></g></>),
  menu: icon(<><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/></>),
  sun: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="4"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="4"/><path d="M12 3v1.5"/><path d="M12 19.5V21"/><path d="M3 12h1.5"/><path d="M19.5 12H21"/><path d="M5.6 5.6l1.1 1.1"/><path d="M17.3 17.3l1.1 1.1"/><path d="M5.6 18.4l1.1-1.1"/><path d="M17.3 6.7l1.1-1.1"/></g></>),
  moon: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M20 13.5A8.2 8.2 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></g><g transform="translate(-.75 -.75)"><path d="M20 13.5A8.2 8.2 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></g></>),
  copy: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><rect x="9" y="9" width="11" height="11" rx="3"/></g><g transform="translate(-.75 -.75)"><rect x="9" y="9" width="11" height="11" rx="3"/><path d="M6 15a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3h6a2 2 0 0 1 2 2"/></g></>),
  download: icon(<><path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M4 16v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1"/></>),
  upload: icon(<><path d="M12 15V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1"/></>),
  settings: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/></g><g transform="translate(-.75 -.75)"><circle cx="15" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/><path d="M4 7h8.5"/><path d="M17.5 7H20"/><path d="M4 17h2.5"/><path d="M11.5 17H20"/></g></>),
  trash: icon(<><path d="M4 6.5h16"/><path d="M9 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M6 6.5l.8 11.7a3 3 0 0 0 3 2.8h4.4a3 3 0 0 0 3-2.8L18 6.5"/><path d="M10 11v5.5"/><path d="M14 11v5.5"/></>),
  grid: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></g><g transform="translate(-.75 -.75)"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></g></>),
  bell: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M6 9a6 6 0 0 1 12 0c0 3.5.9 5 1.8 6a.9.9 0 0 1-.7 1.5H4.9a.9.9 0 0 1-.7-1.5C5.1 14 6 12.5 6 9z"/></g><g transform="translate(-.75 -.75)"><path d="M6 9a6 6 0 0 1 12 0c0 3.5.9 5 1.8 6a.9.9 0 0 1-.7 1.5H4.9a.9.9 0 0 1-.7-1.5C5.1 14 6 12.5 6 9z"/><path d="M10 20a2.6 2.6 0 0 0 4 0"/></g></>),
  user: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="7.5" r="4"/><path d="M5 20.5c.5-3.6 3.4-5.5 7-5.5s6.5 1.9 7 5.5z"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="7.5" r="4"/><path d="M5 20.5c.5-3.6 3.4-5.5 7-5.5s6.5 1.9 7 5.5"/></g></>),
  calendar: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><rect x="4" y="5" width="16" height="16" rx="3"/></g><g transform="translate(-.75 -.75)"><rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16"/><path d="M8.5 3v4"/><path d="M15.5 3v4"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15h.01"/></g></>),
  clock: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><circle cx="12" cy="12" r="9"/></g><g transform="translate(-.75 -.75)"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></g></>),
  'external-link': icon(<><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v3a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h3"/></>),
  file: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M8 3h5.2a3 3 0 0 1 2.1.9l2.8 2.8a3 3 0 0 1 .9 2.1V18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/></g><g transform="translate(-.75 -.75)"><path d="M8 3h5.2a3 3 0 0 1 2.1.9l2.8 2.8a3 3 0 0 1 .9 2.1V18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/><path d="M13 3v4a2 2 0 0 0 2 2h4"/></g></>),
  folder: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M3 8a3 3 0 0 1 3-3h2.8a3 3 0 0 1 2.1.9L12 7h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/></g><g transform="translate(-.75 -.75)"><path d="M3 8a3 3 0 0 1 3-3h2.8a3 3 0 0 1 2.1.9L12 7h6a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z"/></g></>),
  inbox: icon(<><g data-layer="tone" transform="translate(1.25 1.25)" fill="currentColor" stroke="none" opacity=".25"><path d="M4 13l2.4-7.1A2.8 2.8 0 0 1 9.1 4h5.8a2.8 2.8 0 0 1 2.7 1.9L20 13v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/></g><g transform="translate(-.75 -.75)"><path d="M4 13l2.4-7.1A2.8 2.8 0 0 1 9.1 4h5.8a2.8 2.8 0 0 1 2.7 1.9L20 13v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M4 13h4a1 1 0 0 1 .9.6l.5 1a1.5 1.5 0 0 0 1.3.9h2.6a1.5 1.5 0 0 0 1.3-.9l.5-1a1 1 0 0 1 .9-.6h4"/></g></>),
  'trend-down': icon(<><path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/></>),
  'trend-up': icon(<><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></>),
};
