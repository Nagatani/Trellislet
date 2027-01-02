import { describe, expect, it } from 'vitest';
import { Container, Grid, Inline, Stack } from '../src/components';
import '../src/web-components';
import { $, mount, render } from './helpers';

describe('並びと余白', () => {
  it('ul にすると一覧として読まれ、ほかの要素では役割を足さない', () => {
    const { container } = render(<><Stack as="ul"><li>1</li></Stack><Inline as="nav" aria-label="操作" /><Grid /><Container as="main" /></>);
    expect([...container.children].map((el) => `${el.localName} ${el.getAttribute('role')}`)).toEqual(['ul list', 'nav null', 'div null', 'main null']);
    expect($('nav').getAttribute('aria-label')).toBe('操作');
  });

  it('Web Components 版は、中身をそのまま子に残し、役割を足さない', () => {
    const host = mount<HTMLElementTagNameMap['tl-stack']>('<tl-stack gap="2"><h2>見出し</h2><p>文</p></tl-stack>');
    expect([...host.children].map((el) => el.localName)).toEqual(['h2', 'p']);
    expect($('.tl-stack', host.shadowRoot!).dataset).toMatchObject({ gap: '2', align: 'stretch' });
    expect(host.shadowRoot!.querySelector('[role]')).toBeNull();
  });
});
