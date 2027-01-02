import { describe, expect, it } from 'vitest';
import { COVERAGE, renderChecklist, renderCoverage } from '../src/guidelines/checklist.ts';
import { CRITERIA } from '../src/guidelines/criteria.ts';
import { SCREEN_RULES } from '../src/guidelines/inspect.ts';
import { RULES, type Rule } from '../src/guidelines/rules.ts';

// WCAG 2.2 の、ガイドラインごとの A と AA の数（4.1.1 は廃止）
const COUNTS = { '1.1': 1, '1.2': 5, '1.3': 5, '1.4': 9, '2.1': 3, '2.2': 2, '2.3': 1, '2.4': 8, '2.5': 6, '3.1': 2, '3.2': 5, '3.3': 6, '4.1': 2 };

describe('達成基準の対応表', () => {
  it('A と AA の全達成基準に、受け持ちがある', () => {
    const counts: Record<string, number> = {};
    for (const { id, part, code, screen, you } of COVERAGE) {
      const guideline = id.slice(0, 3);
      counts[guideline] = (counts[guideline] ?? 0) + 1;
      expect([part, you, ...code, ...screen].some(Boolean), id).toBe(true);
    }
    expect(counts).toEqual(COUNTS);
    expect(new Set(CRITERIA.map(({ id }) => id)).size).toBe(CRITERIA.length);
  });

  it('WCAG を根拠にする規則は、すべて表に出る', () => {
    const table = renderCoverage();
    for (const [name, rule] of Object.entries<Rule>({ ...RULES, ...SCREEN_RULES })) {
      for (const id of [rule.ref.criterion, ...(rule.also ?? [])]) {
        if (!id) continue;
        const criterion = CRITERIA.find((item) => item.id === id);
        expect(criterion, `${name}: ${id}`).toBeDefined();
        if (criterion!.level !== 'AAA') expect(table.split('\n').find((line) => line.startsWith(`| [${id} `)), name).toContain(`\`${name}\``);
      }
    }
  });

  it('準拠を保証しないことを、表にもチェックリストにも書く', () => {
    for (const text of [renderCoverage(), renderChecklist()]) expect(text).toContain('準拠は保証しません');
  });
});
