// Glyphlet の modern セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** 丸みのある細い線と、淡く添える線。`setIcons(modernIcons)` で使う。 */
export const modernIcons: ElementIconSet = {
  check: svg(
    '<path d="M5 13c1.8.8 3.2 2 4.5 4C12 12.5 15 9 19.5 6.5"/>',
  ),
  minus: svg(
    '<path d="M5 12h14"/>',
  ),
  plus: svg(
    '<path d="M12 5v14M5 12h14"/>',
  ),
  close: svg(
    '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  ),
  'chevron-down': svg(
    '<path d="M6 9c2.5 1.3 4.5 3.3 6 6 1.5-2.7 3.5-4.7 6-6"/>',
  ),
  info: svg(
    '<path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM12 11v5.5M12 7.5h.01"/>',
  ),
  success: svg(
    '<path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM8 12.5c1.2.5 2 1.2 2.8 2.5 1.4-2.6 3-4.5 5.2-6"/>',
  ),
  warning: svg(
    '<path d="M12 3.5c1 0 1.7.5 2.3 1.5l6 10.6c1.3 2.4.2 4.4-2.5 4.4H6.2c-2.7 0-3.8-2-2.5-4.4L9.7 5c.6-1 1.3-1.5 2.3-1.5zM12 9v4M12 16.5h.01"/>',
  ),
  danger: svg(
    '<path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM9 9l6 6M15 9l-6 6"/>',
  ),
  inbox: svg(
    '<path d="M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9zM3 13h3.5c1.2 0 1.7.4 2.2 1.5.7 1.5 1.5 2 3.3 2s2.6-.5 3.3-2c.5-1.1 1-1.5 2.2-1.5H21"/>',
  ),
  'trend-up': svg(
    '<path d="M3 17c2.5-4 4-6 6-6s2.5 3.5 4.5 3.5S18 11 20.5 7M15 7h5.5v5.5"/>',
  ),
  'trend-down': svg(
    '<path d="M3 7c2.5 4 4 6 6 6s2.5-3.5 4.5-3.5S18 13 20.5 17M15 17h5.5v-5.5"/>',
  ),
  'chevron-left': svg(
    '<path d="M15 6c-1.3 2.5-3.3 4.5-6 6 2.7 1.5 4.7 3.5 6 6"/>',
  ),
  'chevron-right': svg(
    '<path d="M9 6c1.3 2.5 3.3 4.5 6 6-2.7 1.5-4.7 3.5-6 6"/>',
  ),
  'arrow-up': svg(
    '<path d="M12 20V4M6.5 9.5C8.5 8.3 10.5 6.5 12 4c1.5 2.5 3.5 4.3 5.5 5.5"/>',
  ),
  'arrow-down': svg(
    '<path d="M12 4v16M6.5 14.5c2 1.2 4 3 5.5 5.5 1.5-2.5 3.5-4.3 5.5-5.5"/>',
  ),
  sort: svg(
    '<path d="M7.5 9.5C9.3 8.5 10.8 7 12 5c1.2 2 2.7 3.5 4.5 4.5M7.5 14.5c1.8 1 3.3 2.5 4.5 4.5 1.2-2 2.7-3.5 4.5-4.5"/>',
  ),
  search: svg(
    '<path data-layer="tone" opacity=".45" d="M7 10.5c.2-1.8 1.5-3 3.2-3.2"/><path d="M18 10.8a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zM21 21l-4.5-4.5"/>',
  ),
  calendar: svg(
    '<path data-layer="tone" opacity=".45" d="M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/><path d="M12 4.5c7.5 0 9 1 9 8.2S19.5 21 12 21s-9-1-9-8.3 1.5-8.2 9-8.2zM8 3v3.5M16 3v3.5"/>',
  ),
  'external-link': svg(
    '<path data-layer="tone" opacity=".45" d="M11 5c-6 0-7 1-7 7.5S5 20 11.5 20s7.5-1 7.5-7"/><path d="M11.5 12.5L20 4M14.5 4c2 .3 3.7.3 5.5 0-.3 1.8-.3 3.5 0 5.5"/>',
  ),
  file: svg(
    '<path data-layer="tone" opacity=".45" d="M13.5 3.5V6c0 2 .8 2.8 2.7 2.8h2.3"/><path d="M5 10c0-6 1-7 6.5-7 1.8 0 2.8.4 4 1.7l1.8 1.9C18.6 8 19 9 19 11v3c0 6-1 7-7 7s-7-1-7-7z"/>',
  ),
  folder: svg(
    '<path data-layer="tone" opacity=".45" d="M13.5 11.5H17"/><path d="M3 9c0-4 .8-5 4-5 2 0 2.7.4 3.7 1.7.8 1 1.4 1.3 3 1.3h1.8c4.5 0 5.5 1 5.5 6s-1 7-6 7H9c-5 0-6-1.2-6-6z"/>',
  ),
  upload: svg(
    '<path data-layer="tone" opacity=".45" d="M4 16c0 3.5 1 4.5 4.5 4.5h7c3.5 0 4.5-1 4.5-4.5"/><path d="M12 15.5v-12M7 8c2.2-1 3.8-2.5 5-4.5C13.2 5.5 14.8 7 17 8"/>',
  ),
  reset: svg(
    '<path d="M4.2 13.5c.8 4 3.8 6.5 7.8 6.5 4.8 0 8-3.2 8-8s-3.2-8-8-8C9 4 6.5 5.3 4.7 8M4 3.5c-.2 1.8-.1 3.4.4 5 1.6.4 3.2.5 5 .2"/>',
  ),
};
