import { describe, expect, it } from 'vitest';
import { ENTRIES } from '../src/docs/registry';
import { MANUAL_CHECKS } from '../src/guidelines/verification';
import { PAGE_RULES, REVIEWED } from '../visual/a11y';

describe('アクセシビリティの確認の記録', () => {
  it('手動の記録は、実在する部品について、いつ・どの版を確かめたかを示す', () => {
    const names = ENTRIES.map(({ name }) => name);
    for (const [name, checks] of Object.entries(MANUAL_CHECKS)) {
      expect(names).toContain(name);
      for (const check of checks) {
        expect(check.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(check.commit).toMatch(/^[0-9a-f]{7,40}$/);
        if (check.result === 'problem') expect(check.note).toBeTruthy();
      }
    }
  });

  it('人が確かめた箇所は、実在する部品の、調べている規則にだけ書く', () => {
    const ids = ENTRIES.map(({ id }) => id);
    for (const key of Object.keys(REVIEWED)) {
      const [id, rule] = key.split(' / ');
      expect(ids).toContain(id);
      expect(PAGE_RULES).not.toContain(rule);
    }
  });
});
