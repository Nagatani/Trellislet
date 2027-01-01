// src/components から `npm run generate` で生成。直接編集しない。
// Glyphlet の modern セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ReactNode } from 'react';
import type { IconProps, IconSet } from '../lib/icons';

const icon = (children: ReactNode) =>
  function Icon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
        {children}
      </svg>
    );
  };

/** 丸みのある細い線と、淡く添える線。 */
export const modernIcons: IconSet = {
  check: icon(<><path d="M5 13c1.8.8 3.2 2 4.5 4C12 12.5 15 9 19.5 6.5"/></>),
  minus: icon(<><path d="M5 12h14"/></>),
  plus: icon(<><path d="M12 5v14M5 12h14"/></>),
  close: icon(<><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></>),
  'chevron-down': icon(<><path d="M6 9c2.5 1.3 4.5 3.3 6 6 1.5-2.7 3.5-4.7 6-6"/></>),
  'chevron-left': icon(<><path d="M15 6c-1.3 2.5-3.3 4.5-6 6 2.7 1.5 4.7 3.5 6 6"/></>),
  'chevron-right': icon(<><path d="M9 6c1.3 2.5 3.3 4.5 6 6-2.7 1.5-4.7 3.5-6 6"/></>),
  'arrow-up': icon(<><path d="M12 20V4M6.5 9.5C8.5 8.3 10.5 6.5 12 4c1.5 2.5 3.5 4.3 5.5 5.5"/></>),
  'arrow-down': icon(<><path d="M12 4v16M6.5 14.5c2 1.2 4 3 5.5 5.5 1.5-2.5 3.5-4.3 5.5-5.5"/></>),
  sort: icon(<><path d="M7.5 9.5C9.3 8.5 10.8 7 12 5c1.2 2 2.7 3.5 4.5 4.5M7.5 14.5c1.8 1 3.3 2.5 4.5 4.5 1.2-2 2.7-3.5 4.5-4.5"/></>),
  search: icon(<><path data-layer="tone" opacity=".45" d="M7 10.5c.2-1.8 1.5-3 3.2-3.2"/><path d="M18 10.8a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zM21 21l-4.5-4.5"/></>),
  info: icon(<><path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM12 11v5.5M12 7.5h.01"/></>),
  success: icon(<><path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM8 12.5c1.2.5 2 1.2 2.8 2.5 1.4-2.6 3-4.5 5.2-6"/></>),
  warning: icon(<><path d="M12 3.5c1 0 1.7.5 2.3 1.5l6 10.6c1.3 2.4.2 4.4-2.5 4.4H6.2c-2.7 0-3.8-2-2.5-4.4L9.7 5c.6-1 1.3-1.5 2.3-1.5zM12 9v4M12 16.5h.01"/></>),
  danger: icon(<><path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM9 9l6 6M15 9l-6 6"/></>),
  menu: icon(<><path d="M4 6.5h16M4 12h10M4 17.5h16"/></>),
  sun: icon(<><path data-layer="tone" opacity=".45" d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1"/><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"/></>),
  moon: icon(<><path data-layer="tone" opacity=".45" d="M17 4.5v3M15.5 6h3"/><path d="M11 3.5c-9.5 1-10.3 14.5-.5 16.8 4.5 1 8.5-1.3 10-5.3-6.5 2.5-12.5-4.5-9.5-11.5z"/></>),
  copy: icon(<><path data-layer="tone" opacity=".45" d="M5 15.5c-1.5-.8-2-2.5-2-6C3 4 4 3 9.5 3c3.5 0 5.2.5 6 2"/><path d="M14.5 8.5c5.5 0 6.5 1 6.5 6.3S20 21 14.5 21 8 20 8 14.8s1-6.3 6.5-6.3z"/></>),
  download: icon(<><path data-layer="tone" opacity=".45" d="M4 16c0 3.5 1 4.5 4.5 4.5h7c3.5 0 4.5-1 4.5-4.5"/><path d="M12 3v12.5M7 11c2.2 1 3.8 2.5 5 4.5 1.2-2 2.8-3.5 5-4.5"/></>),
  upload: icon(<><path data-layer="tone" opacity=".45" d="M4 16c0 3.5 1 4.5 4.5 4.5h7c3.5 0 4.5-1 4.5-4.5"/><path d="M12 15.5v-12M7 8c2.2-1 3.8-2.5 5-4.5C13.2 5.5 14.8 7 17 8"/></>),
  settings: icon(<><path d="M4 7.5h8M17 7.5h3M4 16.5h3M12 16.5h8M17 7.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM12 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/></>),
  trash: icon(<><path data-layer="tone" opacity=".45" d="M9 6c.2-2 .8-2.8 3-2.8S14.8 4 15 6M10 11v5.5M14 11v5.5"/><path d="M4 6.5h16M6 6.5l.7 10c.2 3.5 1 4.5 4.3 4.5h2c3.3 0 4.1-1 4.3-4.5l.7-10"/></>),
  grid: icon(<><path data-layer="tone" opacity=".45" d="M17.2 3.5c2.6 0 3.3.7 3.3 3.3s-.7 3.3-3.3 3.3-3.3-.7-3.3-3.3.7-3.3 3.3-3.3zM6.8 13.9c2.6 0 3.3.7 3.3 3.3s-.7 3.3-3.3 3.3-3.3-.7-3.3-3.3.7-3.3 3.3-3.3z"/><path d="M6.8 3.5c2.6 0 3.3.7 3.3 3.3s-.7 3.3-3.3 3.3-3.3-.7-3.3-3.3.7-3.3 3.3-3.3zM17.2 13.9c2.6 0 3.3.7 3.3 3.3s-.7 3.3-3.3 3.3-3.3-.7-3.3-3.3.7-3.3 3.3-3.3z"/></>),
  bell: icon(<><path data-layer="tone" opacity=".45" d="M9.5 20c1.3 1.3 3.7 1.3 5 0"/><path d="M12 3c-4 0-6 2.7-6 6.2 0 3.3-2 4.4-2 6.3 0 1 .8 1.5 2 1.5h12c1.2 0 2-.5 2-1.5 0-1.9-2-3-2-6.3C18 5.7 16 3 12 3z"/></>),
  user: icon(<><path data-layer="tone" opacity=".45" d="M12 14.5c4.5 0 7 1.2 7 3.3S16.5 21 12 21s-7-1.1-7-3.2 2.5-3.3 7-3.3z"/><path d="M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"/></>),
  calendar: icon(<><path data-layer="tone" opacity=".45" d="M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/><path d="M12 4.5c7.5 0 9 1 9 8.2S19.5 21 12 21s-9-1-9-8.3 1.5-8.2 9-8.2zM8 3v3.5M16 3v3.5"/></>),
  clock: icon(<><path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM12 7.5V12c1 1 2 1.7 3.2 2.2"/></>),
  'external-link': icon(<><path data-layer="tone" opacity=".45" d="M11 5c-6 0-7 1-7 7.5S5 20 11.5 20s7.5-1 7.5-7"/><path d="M11.5 12.5L20 4M14.5 4c2 .3 3.7.3 5.5 0-.3 1.8-.3 3.5 0 5.5"/></>),
  file: icon(<><path data-layer="tone" opacity=".45" d="M13.5 3.5V6c0 2 .8 2.8 2.7 2.8h2.3"/><path d="M5 10c0-6 1-7 6.5-7 1.8 0 2.8.4 4 1.7l1.8 1.9C18.6 8 19 9 19 11v3c0 6-1 7-7 7s-7-1-7-7z"/></>),
  folder: icon(<><path data-layer="tone" opacity=".45" d="M13.5 11.5H17"/><path d="M3 9c0-4 .8-5 4-5 2 0 2.7.4 3.7 1.7.8 1 1.4 1.3 3 1.3h1.8c4.5 0 5.5 1 5.5 6s-1 7-6 7H9c-5 0-6-1.2-6-6z"/></>),
  inbox: icon(<><path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM3 13h3.5c1.2 0 1.7.4 2.2 1.5.7 1.5 1.5 2 3.3 2s2.6-.5 3.3-2c.5-1.1 1-1.5 2.2-1.5H21"/></>),
  'trend-down': icon(<><path d="M3 7c2.5 4 4 6 6 6s2.5-3.5 4.5-3.5S18 13 20.5 17M15 17h5.5v-5.5"/></>),
  'trend-up': icon(<><path d="M3 17c2.5-4 4-6 6-6s2.5 3.5 4.5 3.5S18 11 20.5 7M15 7h5.5v5.5"/></>),
  more: icon(<><path d="M6.8 12a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0zM13.8 12a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0zM20.8 12a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0z"/></>),
  reset: icon(<><path d="M4.2 13.5c.8 4 3.8 6.5 7.8 6.5 4.8 0 8-3.2 8-8s-3.2-8-8-8C9 4 6.5 5.3 4.7 8M4 3.5c-.2 1.8-.1 3.4.4 5 1.6.4 3.2.5 5 .2"/></>),
};
