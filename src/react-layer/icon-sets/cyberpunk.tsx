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

/** 面取りした直線と残像。 */
export const cyberpunkIcons: IconSet = {
  check: icon(<><path data-layer="tone" opacity=".45" d="M14.7 10l2.5-2.5M8.3 14l3 3l3-3"/><path d="M5 12.5l4.5 4.5l9.5-9.5"/></>),
  minus: icon(<><path d="M5 12h14"/></>),
  plus: icon(<><path data-layer="tone" opacity=".45" d="M10.2 6.5v3.5M13.8 14v3.5"/><path d="M12 5v14M5 12h14"/></>),
  close: icon(<><path data-layer="tone" opacity=".45" d="M4.7 6.5l3.5 3.5M15.7 6.5l-3.5 3.5M15.8 14l3.5 3.5M11.8 14l-3.5 3.5"/><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></>),
  'chevron-down': icon(<><path data-layer="tone" opacity=".45" d="M17.2 8.5l-1.5 1.5M4.7 10l-1.5-1.5M15.3 14l-1.5 1.5l-1.5-1.5"/><path d="M19 8.5l-7 7l-7-7"/></>),
  'chevron-left': icon(<><path data-layer="tone" opacity=".45" d="M8.7 10l3.5-3.5M15.8 17.5l-3.5-3.5"/><path d="M15.5 19l-7-7l7-7"/></>),
  'chevron-right': icon(<><path data-layer="tone" opacity=".45" d="M8.2 6.5l3.5 3.5M15.3 14l-3.5 3.5"/><path d="M8.5 5l7 7l-7 7"/></>),
  'arrow-up': icon(<><path data-layer="tone" opacity=".45" d="M10.2 10v-3.5M4.2 10l3.5-3.5M12.7 6.5l3.5 3.5M13.8 17.5v-3.5"/><path d="M12 20v-16M5 11l7-7l7 7"/></>),
  'arrow-down': icon(<><path data-layer="tone" opacity=".45" d="M10.2 6.5v3.5M13.8 14v3.5M19.8 14l-3.5 3.5M11.3 17.5l-3.5-3.5"/><path d="M12 4v16M19 13l-7 7l-7-7"/></>),
  sort: icon(<><path data-layer="tone" opacity=".45" d="M5.2 9l2.5-2.5M12.7 6.5l2.5 2.5M18.8 15l-2.5 2.5M11.3 17.5l-2.5-2.5"/><path d="M7 9l5-5l5 5M17 15l-5 5l-5-5"/></>),
  search: icon(<><path data-layer="tone" opacity=".45" d="M15.2 6.5l1 1v2.5M2.2 10v-2.5l1-1M19.8 14v.5l-3 3M8.8 17.5l-3-3v-.5M19.3 17.5l-1.55-1.55"/><path d="M7.5 4h7l3.5 3.5v7l-3.5 3.5h-7l-3.5-3.5v-7zM20 20l-4.05-4.05"/></>),
  info: icon(<><path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M9.2 8h2M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5M13.8 14v2.5"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM12 11.5v5M11 8h2"/></>),
  success: icon(<><path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M13.74 10l.46-.5M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5M11.5 14l1.1 1.1l1.02-1.1"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM8 12.3l2.8 2.8l5.2-5.6"/></>),
  warning: icon(<><path data-layer="tone" opacity=".45" d="M13.06 6.5l2.02 3.5M5.32 10l2.02-3.5M10.2 9v1M21 14l1.5 2.6l-.51 .9M5.61 17.5l-.51-.9l1.5-2.6M12.8 16h2"/><path d="M10.3 4.5h3.4l7 12.1l-1.7 3h-14l-1.7-3zM12 9v3.5M11 16h2"/></>),
  danger: icon(<><path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M6.7 8.5l1.5 1.5M13.7 8.5l-1.5 1.5M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5M15.8 14l1.5 1.5M11.8 14l-1.5 1.5"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM8.5 8.5l7 7M15.5 8.5l-7 7"/></>),
  menu: icon(<><path d="M4 6h16M4 12h16M4 18h10"/></>),
  sun: icon(<><path data-layer="tone" opacity=".45" d="M8.2 8h4l2 2l-6-2M4.7 6.5l.2 .2M15.5 6.7l.2-.2M17.8 14l-2 2h-4l-2-2M19.1 17.3l.2 .2M8.3 17.5l.2-.2"/><path d="M10 8h4l2 2v4l-2 2h-4l-2-2v-4zM12 3v1.5M12 19.5v1.5M3 12h1.5M19.5 12h1.5M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/></>),
  moon: icon(<><path data-layer="tone" opacity=".45" d="M2.85 10l.17-2.02l2.11-1.48M8.52 6.5l-.24 3.3l.2 .2M21.45 14l-2.45 3.5M8.64 17.5l-2.62-2.62l.08-.88"/><path d="M20 13.5l-3.98 5.68l-6.9 .6l-4.9-4.9l.6-6.9l5.68-3.98l-.42 5.8l4.12 4.12l5.8-.42z"/></>),
  copy: icon(<><path data-layer="tone" opacity=".45" d="M10.2 9h5l1 1M9.2 10l1-1M2.2 10v-3l.5-.5M21.8 14v3l-.5 .5M11.3 17.5l-.5-.5v-3M7.8 15l-1-1"/><path d="M12 9h5l3 3v5l-3 3h-5l-3-3v-5l3-3zM6 15l-2-2v-6l3-3h6l2 2"/></>),
  download: icon(<><path data-layer="tone" opacity=".45" d="M10.2 6.5v3.5M13.8 14v1M12.8 14l1 1l1-1M5.8 16v1l.5 .5M21.3 17.5l.5-.5v-1"/><path d="M12 4v11M7 10l5 5l5-5M4 16v1l3 3h10l3-3v-1"/></>),
  upload: icon(<><path data-layer="tone" opacity=".45" d="M10.2 10v-3.5M5.2 9l2.5-2.5M12.7 6.5l2.5 2.5M13.8 15v-1M5.8 16v1l.5 .5M21.3 17.5l.5-.5v-1"/><path d="M12 15v-11M7 9l5-5l5 5M4 16v1l3 3h10l3-3v-1"/></>),
  settings: icon(<><path data-layer="tone" opacity=".45" d="M15.7 6.5v1.75l-1.25 1.25h-2.5l-1.25-1.25v-1.75M2.2 7h8.5M15.7 7h2.5M9.55 14.5h2.5l1.25 1.25v1.75M8.3 17.5v-1.75l1.25-1.25M5.8 17h2.5M13.3 17h8.5"/><path d="M13.75 4.5h2.5l1.25 1.25v2.5l-1.25 1.25h-2.5l-1.25-1.25v-2.5zM7.75 14.5h2.5l1.25 1.25v2.5l-1.25 1.25h-2.5l-1.25-1.25v-2.5zM4 7h8.5M17.5 7h2.5M4 17h2.5M11.5 17h8.5"/></>),
  trash: icon(<><path data-layer="tone" opacity=".45" d="M4.2 6.5l.24 3.5M15.96 10l.24-3.5M8.31 14l.24 3.5M19.05 17.5l.24-3.5M11.8 14v2.5M15.8 14v2.5"/><path d="M4 6.5h16M9 6.5v-1.5l2-2h2l2 2v1.5M6 6.5l.8 11.7l3 2.8h4.4l3-2.8l.8-11.7M10 11v5.5M14 11v5.5"/></>),
  grid: icon(<><path data-layer="tone" opacity=".45" d="M8.2 6.5v2l-1.5 1.5l-4.5-1.5v-2M18.2 6.5v2l-1.5 1.5l-4.5-1.5v-2M10.3 14l1.5 1.5v2M5.8 17.5v-2l1.5-1.5M20.3 14l1.5 1.5v2M15.8 17.5v-2l1.5-1.5"/><path d="M5.5 4h3l1.5 1.5v3l-1.5 1.5h-3l-1.5-1.5v-3l1.5-1.5zM15.5 4h3l1.5 1.5v3l-1.5 1.5h-3l-1.5-1.5v-3l1.5-1.5zM5.5 14h3l1.5 1.5v3l-1.5 1.5h-3l-1.5-1.5v-3l1.5-1.5zM15.5 14h3l1.5 1.5v3l-1.5 1.5h-3l-1.5-1.5v-3l1.5-1.5z"/></>),
  bell: icon(<><path data-layer="tone" opacity=".45" d="M4.2 9l1.04-2.5M15.16 6.5l1.04 2.5l.14 1M4.06 10l.14-1M21 14l.6 1l-.7 1.5h-14.2l-.7-1.5l.6-1"/><path d="M6 9l1.76-4.24l4.24-1.76l4.24 1.76l1.76 4.24l.56 3.94l1.24 2.06l-.7 1.5h-14.2l-.7-1.5l1.24-2.06l.56-3.94zM10 20h4"/></>),
  user: icon(<><path data-layer="tone" opacity=".45" d="M14.2 6.5v3l-.5 .5M6.7 10l-.5-.5v-3M8.51 17.5l.63-1.1l4.66-1.4l4.66 1.4l.63 1.1"/><path d="M10 3.5h4l2 2v4l-2 2h-4l-2-2v-4zM5 20.5l2.34-4.1l4.66-1.4l4.66 1.4l2.34 4.1"/></>),
  calendar: icon(<><path data-layer="tone" opacity=".45" d="M16.7 6.5l1.5 1.5v2M2.2 10v-2l1.5-1.5M6.7 6.5v.5M13.7 6.5v.5M21.8 14v3.5M5.8 17.5v-3.5M8.8 15h2M12.8 15h2M16.8 15h2"/><path d="M7 5h10l3 3v10l-3 3h-10l-3-3v-10l3-3zM4 10h16M8.5 3v4M15.5 3v4M7 15h2M11 15h2M15 15h2"/></>),
  clock: icon(<><path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M10.2 7v3M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM12 7v5l3.5 2"/></>),
  'external-link': icon(<><path data-layer="tone" opacity=".45" d="M18.2 6.5v3.5M15.7 6.5l-3.5 3.5M2.2 10v-1l2.5-2.5M19.8 14v3l-.5 .5M6.3 17.5l-.5-.5v-3"/><path d="M14 4h6v6M20 4l-9 9M18 14v3l-3 3h-8l-3-3v-8l3-3h3"/></>),
  file: icon(<><path data-layer="tone" opacity=".45" d="M16.1 6.5l.2 .2l.9 2.1v1.2M3.2 10v-3.5M11.2 6.5v.5l2 2h4M20.8 14v3.5M6.8 17.5v-3.5"/><path d="M8 3h5.2l2.1 .9l2.8 2.8l.9 2.1v9.2l-3 3h-8l-3-3v-12l3-3zM13 3v4l2 2h4"/></>),
  folder: icon(<><path data-layer="tone" opacity=".45" d="M1.2 8l1.5-1.5M9.7 6.5l.5 .5h6l3 3M1.2 10v-2M22.8 14v2l-1.5 1.5M6.3 17.5l-1.5-1.5v-2"/><path d="M3 8l3-3h2.8l2.1 .9l1.1 1.1h6l3 3v6l-3 3h-12l-3-3z"/></>),
  inbox: icon(<><path data-layer="tone" opacity=".45" d="M3.21 10l1.19-3.5M16 6.5l1.19 3.5M21.8 14v3l-.5 .5M6.3 17.5l-.5-.5v-3M10.9 14l.3 .6l1.3 .9h2.6l1.3-.9l.3-.6"/><path d="M4 13l2.4-7.1l2.7-1.9h5.8l2.7 1.9l2.4 7.1v4l-3 3h-10l-3-3zM4 13h4l.9 .6l.5 1l1.3 .9h2.6l1.3-.9l.5-1l.9-.6h4"/></>),
  'trend-down': icon(<><path data-layer="tone" opacity=".45" d="M1.2 7l3 3M10.2 10l1-1l1 1M19.8 14l3 3M16.8 17h6v-3"/><path d="M3 7l6 6l4-4l8 8M15 17h6v-6"/></>),
  'trend-up': icon(<><path data-layer="tone" opacity=".45" d="M16.2 10l3-3M13.2 7h6v3M4.8 17l3-3M13.8 14l1 1l1-1"/><path d="M3 17l6-6l4 4l8-8M15 7h6v6"/></>),
};
