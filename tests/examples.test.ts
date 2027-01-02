import { describe, expect, it } from 'vitest';
import { EXAMPLES, tagName, USAGE } from '../src/guidelines';

describe('部品の見本', () => {
  it.each(Object.keys(USAGE))('%s に、説明と両方の形式の見本がある', (name) => {
    const example = EXAMPLES[name]!;
    expect(example.summary).toMatch(/。$/);
    expect(example.react).toContain(name === 'Toast' ? 'toast(' : `<${name}`);
    expect(example.element ?? example.elementCode).toContain(example.element ? `<${tagName(name)}` : 'import');
  });
});
