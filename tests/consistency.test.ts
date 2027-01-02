import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dir = join(import.meta.dirname, '../src/components');
const sheets = readdirSync(dir)
  .filter((name) => name.endsWith('.module.css'))
  .map((name) => ({ name: name.replace('.module.css', ''), css: readFileSync(join(dir, name), 'utf8') }));
const css = (name: string) => sheets.find((sheet) => sheet.name === name)!.css;

describe('部品どうしの一貫性', () => {
  it.each(['TextInput', 'Textarea', 'Select', 'Combobox', 'DatePicker', 'DateRangePicker', 'NumberInput', 'TagInput'])(
    '%s の左右の余白は、共通のトークンから取る',
    (name) => {
      for (const size of ['sm', 'md', 'lg']) expect(css(name)).toContain(`--_pad: var(--tl-control-pad-${size});`);
    },
  );

  it('フォーカスの枠の位置は、決めた 3 通りだけを使う', () => {
    const allowed = ['2px', '-1px', 'calc(-1 * var(--tl-focus-width))'];
    const exceptions: Record<string, string> = {
      Calendar: '1px',
      Stepper: '-4px',
      Tabs: '4px',
      DocumentSheet: 'calc(var(--tl-space-3) * -1)', // フォーカスではなく、用紙の飾り罫
    };
    const odd = sheets.flatMap(({ name, css }) =>
      [...css.matchAll(/outline-offset: ([^;]+);/g)]
        .map((match) => match[1]!)
        .filter((value) => !allowed.includes(value) && exceptions[name] !== value)
        .map((value) => `${name}: ${value}`),
    );
    expect(odd).toEqual([]);
  });

  it.each([
    ['Select', ".option[data-active] {"],
    ['Combobox', ".option[data-active] {"],
    ['CommandPalette', ".item[aria-selected='true'] {"],
    ['Menu', '.item:focus-visible {'],
  ])('%s の選んでいる項目は、背景色だけでなく枠でも示す', (name, selector) => {
    const rule = css(name).split(selector)[1]!.split('}')[0];
    expect(rule).toContain('outline: var(--tl-focus-width) solid var(--tl-focus);');
  });

  it('Modal と Drawer の見出しは、同じ大きさにする', () => {
    const size = (name: string) => /\.title \{[^}]*font-size: ([^;]+);/.exec(css(name))?.[1];
    expect(size('Drawer')).toBe(size('Modal'));
  });

  it('縦に並べたタブは、文字を左にそろえる', () => {
    expect(readFileSync('src/components/Tabs.module.css', 'utf8')).toMatch(/\[data-orientation='vertical'\] \.tab \{\s*justify-content: flex-start/);
  });

  it('フォーカスの枠には、必ず位置を書く', () => {
    const missing = sheets.flatMap(({ name, css }) =>
      [...css.matchAll(/\{[^{}]*outline: var\(--tl-focus-width\)[^{}]*\}/g)]
        .filter((match) => !match[0].includes('outline-offset'))
        .map(() => name),
    );
    expect(missing).toEqual([]);
  });

  it('使えない状態の濃さは、共通のトークンから取る', () => {
    const odd = sheets.flatMap(({ name, css }) =>
      [...css.matchAll(/([^{}]*disabled[^{}]*)\{([^{}]*)\}/g)]
        .filter((match) => /opacity: 0\./.test(match[2]!) && name !== 'Calendar')
        .map((match) => `${name}: ${match[1]!.trim()}`),
    );
    expect(odd).toEqual([]);
  });

  it('Card の見出しと操作は、狭い幅で折り返す', () => {
    const rule = (selector: string) => css('Card').split(`\n${selector} {`)[1]!.split('}')[0];
    expect(rule('.header')).toContain('flex-wrap: wrap;');
    expect(rule('.titles')).toMatch(/flex: 1 1 \d+rem;[^}]*min-width: 0;/);
  });
});
