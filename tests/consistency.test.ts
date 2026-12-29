import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const dir = join(import.meta.dirname, '../src/components');
const sheets = readdirSync(dir)
  .filter((name) => name.endsWith('.module.css'))
  .map((name) => ({ name: name.replace('.module.css', ''), css: readFileSync(join(dir, name), 'utf8') }));
const css = (name: string) => sheets.find((sheet) => sheet.name === name)!.css;

describe('部品どうしの一貫性', () => {
  it.each(['TextInput', 'Textarea', 'Select', 'Combobox', 'DatePicker', 'NumberInput', 'TagInput'])(
    '%s の左右の余白は、共通のトークンから取る',
    (name) => {
      for (const size of ['sm', 'md', 'lg']) expect(css(name)).toContain(`--_pad: var(--tl-control-pad-${size});`);
    },
  );

  it('フォーカスの枠の位置は、決めた 3 通りだけを使う', () => {
    const allowed = ['2px', '-1px', '-2px', 'calc(-1 * var(--tl-focus-width))']; // -2px は、ハイコントラスト表示用の透明な枠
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
});
