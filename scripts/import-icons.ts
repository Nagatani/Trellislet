/**
 * Glyphlet のアイコンセットから、部品が使う分だけを取り込む。
 *
 *   node scripts/import-icons.ts ../glyphlet && npm run generate
 *
 * 取り込んだファイルはコミットする。実行時にも配布先にも Glyphlet は要らない。
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const glyphlet = resolve(process.argv[2] ?? '../glyphlet');
const src = join(import.meta.dirname, '../src');

/** 部品の中での名前 → Glyphlet の名前。 */
const NAMES: Record<string, string> = {
  check: 'check', minus: 'minus', plus: 'plus', close: 'x',
  'chevron-down': 'chevron-down', 'chevron-left': 'chevron-left', 'chevron-right': 'chevron-right',
  'arrow-up': 'arrow-up', 'arrow-down': 'arrow-down', sort: 'chevrons-up-down', search: 'search',
  info: 'info', success: 'check-circle', warning: 'alert-triangle', danger: 'x-circle',
  menu: 'menu', sun: 'sun', moon: 'moon', copy: 'copy', download: 'download', upload: 'upload',
  settings: 'sliders', trash: 'trash', grid: 'grid', bell: 'bell', user: 'user',
  calendar: 'calendar', clock: 'clock', 'external-link': 'external-link', file: 'file', folder: 'folder',
  inbox: 'inbox', 'trend-down': 'trending-down', 'trend-up': 'trending-up',
};
/** Web Components 版の部品が使うもの。 */
const ELEMENT_NAMES = ['check', 'minus', 'plus', 'close', 'chevron-down', 'info', 'success', 'warning', 'danger', 'inbox', 'trend-up', 'trend-down'];

const ROOT: Record<string, string> = {
  modern: 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"',
  organic: 'fill="currentColor" stroke="currentColor" stroke-width="0.6" stroke-linejoin="round"',
  retro: 'fill="currentColor"',
  cyberpunk: 'fill="none" stroke="currentColor" stroke-width="2"',
};
const NOTE: Record<string, string> = {
  modern: 'ガラス板のような、細い線とずらした面',
  organic: '筆で描いたような、太さのゆらぐ線',
  retro: '8 ビット機のドット絵',
  cyberpunk: '面取りした直線と残像',
};

const toJsx = (markup: string) => markup.replace(/ ([a-z]+)-([a-z])([a-z]+)="/g, (whole, a: string, b: string, c: string) =>
  a === 'data' || a === 'aria' ? whole : ` ${a}${b.toUpperCase()}${c}="`);
const key = (name: string) => (/^\w+$/.test(name) ? name : `'${name}'`);

for (const set of Object.keys(ROOT)) {
  const source = readFileSync(join(glyphlet, `src/lib/svg/sets/${set}.ts`), 'utf8');
  const bodies = new Map([...source.matchAll(/^ {2}'([\w-]+)':\n {4}'(.*)',$/gm)].map((match) => [match[1]!, match[2]!]));
  const body = (name: string) => {
    const found = bodies.get(NAMES[name]!);
    if (!found) throw new Error(`${set}: ${NAMES[name]} がありません`);
    return found;
  };
  const header = `// Glyphlet の ${set} セットから scripts/import-icons.ts で取り込んだもの。直接編集しない。\n`;

  mkdirSync(join(src, 'components/icon-sets'), { recursive: true });
  writeFileSync(
    join(src, `components/icon-sets/${set}.tsx`),
    `${header}import type { ReactNode } from 'react';
import type { IconProps, IconSet } from '../lib/icons';

const icon = (children: ReactNode) =>
  function Icon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" ${toJsx(ROOT[set]!.replace(set === 'organic' ? / stroke-width="[\d.]+"/ : /$^/, ''))} {...props}${set === 'retro' || set === 'organic' ? ` strokeWidth={${set === 'retro' ? 'undefined' : '0.6'}}` : ''}>
        {children}
      </svg>
    );
  };

/** ${NOTE[set]}。 */
export const ${set}Icons: IconSet = {
${Object.keys(NAMES).map((name) => `  ${key(name)}: icon(<>${toJsx(body(name))}</>),`).join('\n')}
};
`,
  );
  mkdirSync(join(src, 'web-components/icon-sets'), { recursive: true });
  writeFileSync(
    join(src, `web-components/icon-sets/${set}.ts`),
    `${header}import type { ElementIconSet } from '../tl-base';

const svg = (body: string) => \`<svg viewBox="0 0 24 24" ${ROOT[set]}>\${body}</svg>\`;

/** ${NOTE[set]}。\`setIcons(${set}Icons)\` で使う。 */
export const ${set}Icons: ElementIconSet = {
${ELEMENT_NAMES.map((name) => `  ${key(name)}: svg(\n    '${body(name)}',\n  ),`).join('\n')}
};
`,
  );
}
console.log('icon-sets/ を更新しました');
