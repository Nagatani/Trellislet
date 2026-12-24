// Glyphlet の modern セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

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
};
