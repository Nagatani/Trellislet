import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { collectFiles } from '../src/docs/lib/files';
import { html, jsx, raw } from '../src/docs/lib/markup';
import { createZip } from '../src/docs/lib/zip';
import * as modulesLib from '../src/components';
import * as layerLib from '../src/react-layer';
import { ENTRIES } from '../src/docs/registry';
import '../src/web-components';
import { mount, render } from './helpers';

// Vitest は CSS の ?raw を文字列で返さないので、ディスクから読む
const sources = Object.fromEntries(
  globSync('src/{components,web-components,theme}/**/*.{ts,tsx,css}').map((path) => [
    path.replaceAll('\\', '/').replace('src/', ''),
    readFileSync(path, 'utf8'),
  ]),
);

describe('collectFiles', () => {
  it('import をたどって必要なファイルだけを集める', () => {
    expect(collectFiles(['components/Button.tsx'], sources).toSorted()).toEqual([
      'components/Button.module.css',
      'components/Button.tsx',
      'components/lib/cx.ts',
      'components/lib/icons.tsx',
      'theme/base.css',
      'theme/tokens.css',
    ]);
    expect(collectFiles(['web-components/tl-button.ts'], sources)).toEqual([
      'web-components/tl-button.ts',
      'web-components/tl-base.ts', 'web-components/lib/locale.ts',
      'theme/tokens.css',
      'theme/base.css',
    ]);
  });
});

describe('コード例の組み立て', () => {
  it('JSX と HTML の属性の書き方に従う', () => {
    expect(jsx('Button', { loading: true, disabled: false, size: 'lg', onClick: raw('save') }, '保存')).toBe(
      '<Button loading disabled={false} size="lg" onClick={save}>保存</Button>',
    );
    expect(html('tl-button', { loading: true, disabled: false, fullWidth: true }, '保存')).toBe(
      '<tl-button loading full-width>保存</tl-button>',
    );
  });

  it('入力された文字で例を壊さない', () => {
    expect(jsx('A', { label: '"x"' })).toBe('<A label={"\\"x\\""} />');
    expect(html('tl-a', { label: '"><script>' })).toBe('<tl-a label="&quot;&gt;&lt;script&gt;"></tl-a>');
  });
});

it('createZip は標準の構造と正しい CRC を持つ', async () => {
  const blob = createZip({ 'a/あ.txt': '123456789', 'b.txt': '' });
  const view = new DataView(await blob.arrayBuffer());
  expect(view.getUint32(0, true)).toBe(0x04034b50);
  expect(view.getUint32(14, true)).toBe(0xcbf43926); // CRC-32 の検査値
  const end = view.byteLength - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  expect(view.getUint16(end + 10, true)).toBe(2);
  expect(view.getUint32(view.getUint32(end + 16, true), true)).toBe(0x02014b50);
});

describe.each(ENTRIES)('$name のページ', (entry) => {
  const values = Object.fromEntries(entry.controls.map(({ prop, value }) => [prop, value]));

  it('React の 2 形式で描画でき、コード例が作れる', () => {
    for (const lib of [modulesLib, layerLib]) expect(render(entry.render(values, lib)).container.innerHTML).not.toBe('');
    expect(entry.code({}, values)).toContain(`<${entry.name}`);
  });

  it.runIf(entry.element)('Web Components のコード例が、登録済みの要素だけでできている', () => {
    const container = mount(`<div>${entry.element?.html({}, values)}</div>`);
    const tags = [...container.querySelectorAll('*')].map((el) => el.localName).filter((tag) => tag.startsWith('tl-'));
    expect(tags).toContain(entry.element?.file);
    expect(tags.filter((tag) => !customElements.get(tag))).toEqual([]);
  });
});
