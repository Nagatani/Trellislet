/** 検査の結果を、人が見て判断できる形にする。 */
import type { CellDiff } from './compare.ts';

export interface Finding extends Omit<CellDiff, 'image'> {
  group: '変更' | '形式の違い';
  scene: string;
  /** 前・後・違いを並べた画像。 */
  image?: string;
}

const KIND = { changed: '変わった', added: '増えた', removed: 'なくなった' };
const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

/** 場面ごとにまとめ、変わった状態の名前を並べる。 */
function byScene(findings: Finding[]): Map<string, Finding[]> {
  const scenes = new Map<string, Finding[]>();
  for (const finding of findings) scenes.set(finding.scene, [...(scenes.get(finding.scene) ?? []), finding]);
  return new Map([...scenes].toSorted(([a], [b]) => a.localeCompare(b)));
}

export function renderSummary(findings: Finding[], { baseCommit, count, allowed }: { baseCommit: string; count: number; allowed: boolean }): string {
  const lines = ['## 見た目の検査', '', `\`${baseCommit.slice(0, 7)}\` と比べて、${count} 場面を確かめました。`, ''];
  if (findings.length === 0) return [...lines, '違いはありません。', ''].join('\n');
  for (const group of ['変更', '形式の違い'] as const) {
    const scenes = byScene(findings.filter((finding) => finding.group === group));
    if (scenes.size === 0) continue;
    lines.push(`### ${group === '変更' ? '見た目が変わった' : '形式によって見た目が違う'}（${scenes.size} 場面）`, '');
    for (const [scene, items] of [...scenes].slice(0, 40)) {
      const labels = items.slice(0, 5).map(({ label, kind }) => `\`${label || '部品'}\`${kind === 'changed' ? '' : `（${KIND[kind]}）`}`);
      lines.push(`- ${scene}：${labels.join('、')}${items.length > 5 ? ` ほか ${items.length - 5}` : ''}`);
    }
    if (scenes.size > 40) lines.push(`- ほか ${scenes.size - 40} 場面`);
    lines.push('');
  }
  if (findings.some(({ group, kind }) => group === '変更' && kind !== 'added')) {
    lines.push(allowed ? '見た目の変更は承認済みとして扱いました。' : '意図した変更なら、画像を確かめてから PR に「見た目の変更」ラベルを付けてください。', '');
  }
  if (findings.some(({ group }) => group === '形式の違い')) {
    lines.push('形式による違いは、部品を直すか、理由を付けて `visual/parity.ts` に書いてください。', '');
  }
  return lines.join('\n');
}

export function renderReport(findings: Finding[], baseCommit: string): string {
  const sections = [...byScene(findings)].map(
    ([scene, items]) => `<section><h2>${escape(scene)}</h2>${items
      .map(({ label, kind, pixels, peak, image }) =>
        `<figure><figcaption>${escape(label)}：${KIND[kind]}（${pixels} 点、差 ${peak}）</figcaption>${image ? `<img loading="lazy" src="${image}" alt="左から、前・後・違う場所">` : ''}</figure>`)
      .join('')}</section>`,
  );
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><title>見た目の検査</title>
<style>body{font:14px/1.6 system-ui;margin:2rem;background:#fff;color:#111}figure{margin:0 0 1.5rem}img{max-width:100%;border:1px solid #ccc}h2{font-size:1rem;border-bottom:1px solid #ccc}</style>
<h1>見た目の検査</h1><p>${baseCommit.slice(0, 7)} との違い。画像は左から、前・後・違う場所（赤）。</p>${sections.join('') || '<p>違いはありません。</p>'}</html>`;
}
