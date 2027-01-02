import { describe, expect, it } from 'vitest';
import { ENTRIES } from '../src/docs/registry';
import { THEMES } from '../src/docs/state';
import { DIFFERENT } from '../visual/parity';
import { OPENERS, planScenes, sceneName, THEMES as PLANNED } from '../visual/plan';
import { renderSummary, type Finding } from '../visual/report';

const entries = ENTRIES.map(({ id, element }) => ({ id, element: Boolean(element) }));

describe('見た目の検査の場面', () => {
  it('すべての部品を、すべてのテーマと明暗で撮る', () => {
    expect(PLANNED).toEqual(THEMES.map(({ value }) => value));
    const names = planScenes(entries).map(sceneName);
    expect(new Set(names).size).toBe(names.length);
    for (const { id } of entries) {
      for (const theme of PLANNED) expect(names).toEqual(expect.arrayContaining([`${id} / modules / ${theme} / light`, `${id} / modules / ${theme} / dark`]));
    }
  });

  it('部品の名前を変えたら、開き方と違いの一覧も直す', () => {
    const ids = entries.map(({ id }) => id);
    expect(ids).toEqual(expect.arrayContaining([...Object.keys(OPENERS), ...Object.keys(DIFFERENT)]));
  });
});

describe('結果のまとめ', () => {
  const finding = (patch: Partial<Finding>): Finding => ({ group: '変更', scene: 'button / modules', label: '既定', kind: 'changed', pixels: 3, peak: 9, ...patch });
  const info = { baseCommit: '0123456789', count: 2, allowed: false };

  it('変わった状態と、承認の方法を示す', () => {
    const text = renderSummary([finding({}), finding({ label: 'size=lg', kind: 'added' })], info);
    expect(text).toContain('- button / modules：`既定`、`size=lg`（増えた）');
    expect(text).toContain('「見た目の変更」ラベル');
    expect(renderSummary([], info)).toContain('違いはありません');
  });

  it('形式どうしの違いだけなら、ラベルを勧めない', () => {
    expect(renderSummary([finding({ group: '形式の違い' })], info)).not.toContain('ラベル');
  });
});
