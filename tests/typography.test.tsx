import { describe, expect, it } from 'vitest';
import * as modulesLib from '../src/components';
import * as layerLib from '../src/react-layer';
import '../src/web-components';
import { mount, render } from './helpers';

const host = (html: string) => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};
const base = (element: HTMLElement) => element.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;

describe.each([['modules', modulesLib], ['layer', layerLib]])('React（%s）', (_, lib) => {
  it('見出しは階層で要素と大きさが決まり、大きさだけも変えられる', () => {
    render(<><lib.Heading level={1}>A</lib.Heading><lib.Heading level={3} size="sm" eyebrow="B">C</lib.Heading></>);
    expect(document.querySelector('h1')!.dataset.size).toBe('3xl');
    expect(document.querySelector('h3')!.dataset.size).toBe('sm');
    expect(document.querySelector('h3')!.textContent).toBe('BC');
  });

  it('文中の Text は、周りの文字を引き継ぐ印が付く', () => {
    render(<lib.Text lines={2}>a<lib.Text as="span" decoration="dots">b</lib.Text></lib.Text>);
    const [outer, inner] = [document.querySelector('p')!, document.querySelector('p span') as HTMLElement];
    expect(outer.style.getPropertyValue('--_lines')).toBe('2');
    expect(outer.dataset.inline).toBeUndefined();
    expect(inner.dataset.inline).toBe('true');
    expect(inner.dataset.decoration).toBe('dots');
  });
});

describe('Web Components', () => {
  it('tl-heading は読み上げの階層を持ち、範囲外の値を丸める', () => {
    const heading = host('<tl-heading level="3" eyebrow="<b>">A</tl-heading>');
    expect(base(heading).getAttribute('aria-level')).toBe('3');
    expect(base(heading).dataset.size).toBe('xl');
    expect(base(heading).querySelector('b')).toBeNull();
    heading.setAttribute('level', '9');
    expect(base(heading).getAttribute('aria-level')).toBe('6');
  });

  it('tl-text は、inline のときだけ段落でなくなる', () => {
    const text = host('<tl-text tone="muted">A</tl-text>');
    expect(base(text).getAttribute('role')).toBe('paragraph');
    expect(base(text).dataset.tone).toBe('muted');
    text.setAttribute('inline', '');
    expect(base(text).hasAttribute('role')).toBe(false);
  });

  it('tl-prose のスタイルは、置かれた文書に一度だけ加わる', () => {
    const count = () => document.adoptedStyleSheets?.length || [...document.querySelectorAll('style')].filter((style) => style.textContent.includes('tl-prose')).length;
    mount('<tl-prose><p>A</p></tl-prose>');
    const first = count();
    expect(first).toBeGreaterThan(0);
    mount('<tl-prose drop-cap><p>B</p></tl-prose>');
    expect(count()).toBe(first);
  });
});
