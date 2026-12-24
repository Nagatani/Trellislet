// Glyphlet の cyberpunk セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${body}</svg>`;

/** 面取りした直線と残像。`setIcons(cyberpunkIcons)` で使う。 */
export const cyberpunkIcons: ElementIconSet = {
  check: svg(
    '<path data-layer="tone" opacity=".45" d="M14.7 10l2.5-2.5M8.3 14l3 3l3-3"/><path d="M5 12.5l4.5 4.5l9.5-9.5"/>',
  ),
  minus: svg(
    '<path d="M5 12h14"/>',
  ),
  plus: svg(
    '<path data-layer="tone" opacity=".45" d="M10.2 6.5v3.5M13.8 14v3.5"/><path d="M12 5v14M5 12h14"/>',
  ),
  close: svg(
    '<path data-layer="tone" opacity=".45" d="M4.7 6.5l3.5 3.5M15.7 6.5l-3.5 3.5M15.8 14l3.5 3.5M11.8 14l-3.5 3.5"/><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  ),
  'chevron-down': svg(
    '<path data-layer="tone" opacity=".45" d="M17.2 8.5l-1.5 1.5M4.7 10l-1.5-1.5M15.3 14l-1.5 1.5l-1.5-1.5"/><path d="M19 8.5l-7 7l-7-7"/>',
  ),
  info: svg(
    '<path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M9.2 8h2M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5M13.8 14v2.5"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM12 11.5v5M11 8h2"/>',
  ),
  success: svg(
    '<path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M13.74 10l.46-.5M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5M11.5 14l1.1 1.1l1.02-1.1"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM8 12.3l2.8 2.8l5.2-5.6"/>',
  ),
  warning: svg(
    '<path data-layer="tone" opacity=".45" d="M13.06 6.5l2.02 3.5M5.32 10l2.02-3.5M10.2 9v1M21 14l1.5 2.6l-.51 .9M5.61 17.5l-.51-.9l1.5-2.6M12.8 16h2"/><path d="M10.3 4.5h3.4l7 12.1l-1.7 3h-14l-1.7-3zM12 9v3.5M11 16h2"/>',
  ),
  danger: svg(
    '<path data-layer="tone" opacity=".45" d="M18.2 6.5l1 1v2.5M1.2 10v-2.5l1-1M6.7 8.5l1.5 1.5M13.7 8.5l-1.5 1.5M22.8 14v2.5l-1 1M5.8 17.5l-1-1v-2.5M15.8 14l1.5 1.5M11.8 14l-1.5 1.5"/><path d="M7.5 3h9l4.5 4.5v9l-4.5 4.5h-9l-4.5-4.5v-9zM8.5 8.5l7 7M15.5 8.5l-7 7"/>',
  ),
  inbox: svg(
    '<path data-layer="tone" opacity=".45" d="M3.21 10l1.19-3.5M16 6.5l1.19 3.5M21.8 14v3l-.5 .5M6.3 17.5l-.5-.5v-3M10.9 14l.3 .6l1.3 .9h2.6l1.3-.9l.3-.6"/><path d="M4 13l2.4-7.1l2.7-1.9h5.8l2.7 1.9l2.4 7.1v4l-3 3h-10l-3-3zM4 13h4l.9 .6l.5 1l1.3 .9h2.6l1.3-.9l.5-1l.9-.6h4"/>',
  ),
  'trend-up': svg(
    '<path data-layer="tone" opacity=".45" d="M16.2 10l3-3M13.2 7h6v3M4.8 17l3-3M13.8 14l1 1l1-1"/><path d="M3 17l6-6l4 4l8-8M15 7h6v6"/>',
  ),
  'trend-down': svg(
    '<path data-layer="tone" opacity=".45" d="M1.2 7l3 3M10.2 10l1-1l1 1M19.8 14l3 3M16.8 17h6v-3"/><path d="M3 7l6 6l4-4l8 8M15 17h6v-6"/>',
  ),
};
