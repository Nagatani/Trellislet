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
  // Trellislet の settings は調整スライダー（Glyphlet の sliders）を使う。歯車アイコンと区別するため意図的に固定
  settings: 'sliders', trash: 'trash', grid: 'grid', bell: 'bell', user: 'user',
  calendar: 'calendar', clock: 'clock', 'external-link': 'external-link', file: 'file', folder: 'folder',
  inbox: 'inbox', 'trend-down': 'trending-down', 'trend-up': 'trending-up', more: 'more-horizontal', reset: 'rotate-ccw',
};
/** Web Components 版の部品が使うもの。 */
const ELEMENT_NAMES = ['check', 'minus', 'plus', 'close', 'chevron-down', 'info', 'success', 'warning', 'danger', 'inbox', 'trend-up', 'trend-down',
  'chevron-left', 'chevron-right', 'arrow-up', 'arrow-down', 'sort', 'search', 'calendar', 'external-link', 'file', 'folder', 'upload', 'reset'];

const ROOT: Record<string, string> = {
  modern: 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"',
  organic: 'fill="currentColor" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"',
  retro: 'fill="currentColor" shape-rendering="crispEdges"',
  cyberpunk: 'fill="none" stroke="currentColor" stroke-width="2"',
  wa: 'fill="currentColor" fill-rule="evenodd"',
  showa: 'fill="none" fill-rule="evenodd" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"',
};
/** 部品が指定する線幅を使わず、この値に固定するセット。 */
const FIXED_WIDTH: Record<string, string> = { organic: '1.3', retro: 'undefined', wa: 'undefined', showa: '2.25' };
const NOTE: Record<string, string> = {
  modern: '丸みのある細い線と、淡く添える線',
  organic: '筆で描いたような、太さのゆらぐ線',
  retro: '16×16 のドット絵。1 ドットが整数の画素になるよう、大きさを 16px の倍数にそろえる',
  cyberpunk: '直線だけの角張った形',
  wa: '切り絵や家紋のような、塗りつぶした形',
  showa: 'ホーロー看板のような、太く丸い線と右下の影',
};

/** ドット絵の 1 ドットを、必ず整数の画素にする。 */
const SNAP = 'max(16px, round(1em, 16px))';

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
      <svg viewBox="0 0 24 24" ${toJsx(ROOT[set]!.replace(set in FIXED_WIDTH ? / stroke-width="[\d.]+"/ : /$^/, ''))} {...props}${set in FIXED_WIDTH ? ` strokeWidth={${FIXED_WIDTH[set]}}` : ''}${set === 'retro' ? ` style={{ width: '${SNAP}', height: '${SNAP}', ...props.style }}` : ''}>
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

const svg = (body: string) => \`<svg viewBox="0 0 24 24" ${ROOT[set]}${set === 'retro' ? ` style="width:${SNAP};height:${SNAP}"` : ''}>\${body}</svg>\`;

/** ${NOTE[set]}。\`setIcons(${set}Icons)\` で使う。 */
export const ${set}Icons: ElementIconSet = {
${ELEMENT_NAMES.map((name) => `  ${key(name)}: svg(\n    '${body(name)}',\n  ),`).join('\n')}
};
`,
  );
}
console.log('icon-sets/ を更新しました');
