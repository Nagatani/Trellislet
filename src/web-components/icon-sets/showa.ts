// Glyphlet の showa セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。
import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => `<svg viewBox="0 0 24 24" fill="none" fill-rule="evenodd" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

/** ホーロー看板のような、太く丸い線と右下の影。`setIcons(showaIcons)` で使う。 */
export const showaIcons: ElementIconSet = {
  check: svg(
    '<g opacity=".3"><path fill="currentColor" d="M5.36 12.8L10.2 17.45L20.24 6.29L10.2 19.78z"/><path d="M5.36 13.73L10.2 18.85L20.24 7.22"/></g><path d="M3.76 12.13L8.6 17.25L18.64 5.62"/><path fill="currentColor" d="M3.76 11.2L8.6 15.85L18.64 4.69L8.6 18.18z"/>',
  ),
  minus: svg(
    '<g opacity=".3"><path fill="currentColor" d="M5.36 12.15L20.24 12.15L20.24 13.45L5.36 13.45z"/></g><path fill="currentColor" d="M3.76 10.55L18.64 10.55L18.64 11.85L3.76 11.85z"/>',
  ),
  plus: svg(
    '<g opacity=".3"><path fill="currentColor" d="M12.15 5.36L13.45 5.36L13.45 20.24L12.15 20.24z"/><path fill="currentColor" d="M5.36 12.15L20.24 12.15L20.24 13.45L5.36 13.45z"/></g><path fill="currentColor" d="M10.55 3.76L11.85 3.76L11.85 18.64L10.55 18.64z"/><path fill="currentColor" d="M3.76 10.55L18.64 10.55L18.64 11.85L3.76 11.85z"/>',
  ),
  close: svg(
    '<g opacity=".3"><path fill="currentColor" d="M17.99 6.74L18.86 7.61L7.61 18.86L6.74 17.99z"/><path fill="currentColor" d="M7.61 6.74L18.86 17.99L17.99 18.86L6.74 7.61z"/></g><path fill="currentColor" d="M16.39 5.14L17.26 6.01L6.01 17.26L5.14 16.39z"/><path fill="currentColor" d="M6.01 5.14L17.26 16.39L16.39 17.26L5.14 6.01z"/>',
  ),
  'chevron-down': svg(
    '<g opacity=".3"><path fill="currentColor" d="M6.29 9.08L12.8 15.59L19.31 9.08L12.8 16.99z"/><path d="M6.29 9.82L12.8 16.33L19.31 9.82"/></g><path d="M4.69 8.22L11.2 14.73L17.71 8.22"/><path fill="currentColor" d="M4.69 7.48L11.2 13.99L17.71 7.48L11.2 15.39z"/>',
  ),
  info: svg(
    '<g opacity=".3"><path fill="currentColor" stroke="none" d="M3.69 12.8A9.11 9.11 0 1 0 21.91 12.8A9.11 9.11 0 1 0 3.69 12.8zM9.62 6.83A1.58 1.58 0 1 0 12.78 6.83A1.58 1.58 0 1 0 9.62 6.83zM8.88 9.62L12.6 9.62L12.6 14.92L13.99 14.92L13.99 17.06L8.69 17.06L8.69 14.92L10.08 14.92L10.08 11.76L8.88 11.76z"/></g><path fill="currentColor" stroke="none" d="M2.09 11.2A9.11 9.11 0 1 0 20.31 11.2A9.11 9.11 0 1 0 2.09 11.2zM9.62 6.83A1.58 1.58 0 1 0 12.78 6.83A1.58 1.58 0 1 0 9.62 6.83zM8.88 9.62L12.6 9.62L12.6 14.92L13.99 14.92L13.99 17.06L8.69 17.06L8.69 14.92L10.08 14.92L10.08 11.76L8.88 11.76z"/>',
  ),
  success: svg(
    '<g opacity=".3"><path fill="currentColor" stroke="none" d="M3.69 12.8A9.11 9.11 0 1 0 21.91 12.8A9.11 9.11 0 1 0 3.69 12.8zM5.62 11.67L7.48 9.81L9.99 12.32L15.11 6.74L16.97 8.5L10.08 16.04z"/></g><path fill="currentColor" stroke="none" d="M2.09 11.2A9.11 9.11 0 1 0 20.31 11.2A9.11 9.11 0 1 0 2.09 11.2zM5.62 11.67L7.48 9.81L9.99 12.32L15.11 6.74L16.97 8.5L10.08 16.04z"/>',
  ),
  warning: svg(
    '<g opacity=".3"><path fill="currentColor" stroke="none" d="M12.8 3.69C13.64 3.69 14.38 4.15 14.85 4.89L21.82 17.82C22.75 19.5 21.64 21.45 19.68 21.45L5.92 21.45C3.96 21.45 2.85 19.5 3.78 17.82L10.75 4.89C11.22 4.15 11.96 3.69 12.8 3.69zM11.2 7.2L11.2 7.2A1.21 1.21 0 0 1 12.41 8.41L12.41 12.13A1.21 1.21 0 0 1 11.2 13.34L11.2 13.34A1.21 1.21 0 0 1 9.99 12.13L9.99 8.41A1.21 1.21 0 0 1 11.2 7.2zM9.81 16.04A1.4 1.4 0 1 0 12.6 16.04A1.4 1.4 0 1 0 9.81 16.04z"/></g><path fill="currentColor" stroke="none" d="M11.2 2.09C12.04 2.09 12.78 2.55 13.25 3.3L20.22 16.22C21.15 17.9 20.04 19.85 18.08 19.85L4.32 19.85C2.36 19.85 1.25 17.9 2.18 16.22L9.15 3.3C9.62 2.55 10.36 2.09 11.2 2.09zM11.2 7.2L11.2 7.2A1.21 1.21 0 0 1 12.41 8.41L12.41 12.13A1.21 1.21 0 0 1 11.2 13.34L11.2 13.34A1.21 1.21 0 0 1 9.99 12.13L9.99 8.41A1.21 1.21 0 0 1 11.2 7.2zM9.81 16.04A1.4 1.4 0 1 0 12.6 16.04A1.4 1.4 0 1 0 9.81 16.04z"/>',
  ),
  danger: svg(
    '<g opacity=".3"><path fill="currentColor" stroke="none" d="M3.69 12.8A9.11 9.11 0 1 0 21.91 12.8A9.11 9.11 0 1 0 3.69 12.8zM14.22 6.34L16.06 8.18L13.04 11.2L16.06 14.22L14.22 16.06L11.2 13.04L8.18 16.06L6.34 14.22L9.36 11.2L6.34 8.18L8.18 6.34L11.2 9.36z"/></g><path fill="currentColor" stroke="none" d="M2.09 11.2A9.11 9.11 0 1 0 20.31 11.2A9.11 9.11 0 1 0 2.09 11.2zM14.22 6.34L16.06 8.18L13.04 11.2L16.06 14.22L14.22 16.06L11.2 13.04L8.18 16.06L6.34 14.22L9.36 11.2L6.34 8.18L8.18 6.34L11.2 9.36z"/>',
  ),
  inbox: svg(
    '<g opacity=".3"><path fill="currentColor" d="M7.69 5.82L17.92 5.82L21.17 13.73L21.17 18.38A1.86 1.86 0 0 1 19.31 20.24L6.29 20.24A1.86 1.86 0 0 1 4.43 18.38L4.43 13.73z"/><path fill="currentColor" d="M4.43 14.2L9.08 14.2L10.48 16.52L15.13 16.52L16.52 14.2L21.17 14.2L21.17 18.38A1.86 1.86 0 0 1 19.31 20.24L6.29 20.24A1.86 1.86 0 0 1 4.43 18.38z"/></g><path d="M6.09 4.22L16.32 4.22L19.57 12.13L19.57 16.78A1.86 1.86 0 0 1 17.71 18.64L4.69 18.64A1.86 1.86 0 0 1 2.83 16.78L2.83 12.13z"/><path fill="currentColor" d="M2.83 12.6L7.48 12.6L8.88 14.92L13.52 14.92L14.92 12.6L19.57 12.6L19.57 16.78A1.86 1.86 0 0 1 17.71 18.64L4.69 18.64A1.86 1.86 0 0 1 2.83 16.78z"/>',
  ),
  'trend-up': svg(
    '<g opacity=".3"><path fill="currentColor" d="M20.71 7.22L20.71 12.8L15.13 7.22z"/><path d="M4.89 16.99L10.01 11.87L13.27 15.13L17.45 10.94"/></g><path d="M3.3 15.39L8.41 10.27L11.67 13.52L15.85 9.34"/><path fill="currentColor" d="M19.11 5.62L19.11 11.2L13.52 5.62z"/>',
  ),
  'trend-down': svg(
    '<g opacity=".3"><path fill="currentColor" d="M20.71 18.38L20.71 12.8L15.13 18.38z"/><path d="M4.89 8.62L10.01 13.73L13.27 10.48L17.45 14.66"/></g><path d="M3.3 7.02L8.41 12.13L11.67 8.88L15.85 13.06"/><path fill="currentColor" d="M19.11 16.78L19.11 11.2L13.52 16.78z"/>',
  ),
};
