/** 画面に表示する実ファイルの中身。量が多いので、この単位で遅延読み込みする。 */
const raw = import.meta.glob<string>(
  ['../components/**/*.{ts,tsx,css}', '../react-layer/**/*.{ts,tsx,css}', '../web-components/*.ts', '../web-components/lib/*.ts', '../theme/tokens.css'],
  { query: '?raw', import: 'default', eager: true },
);

/** キーは `components/Button.tsx` のような src からの相対パス。 */
export const sources: Record<string, string> = Object.fromEntries(
  Object.entries(raw).map(([path, text]) => [path.replace('../', ''), text]),
);
