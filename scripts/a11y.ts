/**
 * 全部品を実際のブラウザで開き、axe でアクセシビリティを調べる。
 *
 *   npm run test:a11y
 *   npm run test:a11y -- --only button,card
 *
 * 自動で見つかるのは問題の一部だけ。読み上げの確認は人が行い、src/guidelines/verification.ts に記録する。
 */
import { appendFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import type { Page } from 'playwright-core';
import { COLOR_RULES, PAGE_RULES, REVIEWED } from '../visual/a11y.ts';
import { planScenes, sceneName } from '../visual/plan.ts';
import type { Scene } from '../visual/scene.ts';
import { buildSheet, launchBrowsers, openSheet, root, serve, showScene } from './lib/sheet.ts';

interface Found {
  rule: string;
  help: string;
  html: string;
  detail: string;
  /** axe が判断できず、人の確認が要る。 */
  unsure: boolean;
}

const { values: options } = parseArgs({ options: { only: { type: 'string' } } });
const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const startedAt = Date.now();
const log = (text: string) => console.log(`[${((Date.now() - startedAt) / 1000).toFixed(1)}s] ${text}`);

/** 1 つの場面を調べる。 */
async function inspect(page: Page, scene: Scene): Promise<Found[]> {
  await showScene(page, scene);
  const full = scene.theme === 'minimal' && scene.mode === 'light';
  return page.evaluate(
    async ([pageRules, colorRules]) => {
      const { axe } = window as unknown as { axe: typeof import('axe-core') };
      const result = await axe.run(
        { exclude: [['figcaption']] },
        {
          resultTypes: ['violations', 'incomplete'],
          elementRef: true,
          ...(colorRules
            ? { runOnly: colorRules }
            : { rules: { ...Object.fromEntries(pageRules.map((rule) => [rule, { enabled: false }])), 'target-size': { enabled: true } } }),
        },
      );
      /** 使えない状態の部品は、WCAG でもコントラストの対象外。Shadow DOM の外まで親をたどる。 */
      const isDisabled = (element: Element | undefined): boolean => {
        for (let node: Element | null | undefined = element; node; ) {
          // 値の表示は、入力欄の外にある
          if (node instanceof HTMLOutputElement && [...node.htmlFor].some((id) => (node!.getRootNode() as Document).getElementById(id)?.matches(':disabled'))) return true;
          if (node.matches('[data-disabled], [disabled], [aria-disabled="true"]')) return true;
          const parent: Element | null = node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
          node = parent;
        }
        return false;
      };
      return (['violations', 'incomplete'] as const).flatMap((kind) =>
        result[kind].flatMap(({ id, help, nodes }) =>
          nodes
            .filter(({ element }) => !(id === 'color-contrast' && isDisabled(element)))
            .map((node) => ({
              rule: id, help, html: node.html.replace(/\s+/g, ' ').slice(0, 160),
              detail: [...node.any, ...node.all, ...node.none].map(({ message }) => message).join(' / '),
              unsure: kind === 'incomplete',
            })),
        ),
      );
    },
    [PAGE_RULES, full ? null : COLOR_RULES] as const,
  );
}

const server = await serve(await buildSheet(root, 'a11y-dist'));
const browsers = await launchBrowsers();
/** 同じ部品・同じ規則の指摘は、最初の 1 件だけを示す。 */
const found = new Map<string, Found & { where: string; count: number }>();
const seen = new Set<string>();
let count = 0;
try {
  const pages = await Promise.all(
    browsers.map(async (browser) => {
      const page = await openSheet(browser, server);
      await page.evaluate(axeSource);
      return page;
    }),
  );
  const only = options.only?.split(',');
  const entries = (await pages[0]!.evaluate(() => window.visual.entries())).filter(({ id }) => !only || only.includes(id));
  const jobs = entries.map((entry) => planScenes([entry]));
  const work = async (page: Page) => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      for (const scene of job) {
        count++;
        for (const item of await inspect(page, scene)) {
          const key = `${scene.id} / ${item.rule}`;
          if (item.unsure && REVIEWED[key]) {
            seen.add(key);
            continue;
          }
          const id = `${key} / ${item.unsure}`;
          const known = found.get(id);
          if (known) known.count++;
          else found.set(id, { ...item, where: sceneName(scene), count: 1 });
        }
      }
    }
  };
  await Promise.all(pages.map(work));
} finally {
  await Promise.all(browsers.map((browser) => browser.close()));
  await server.close();
}

const lines = [...found.values()]
  .toSorted((a, b) => Number(a.unsure) - Number(b.unsure) || a.where.localeCompare(b.where))
  .map(({ rule, help, html, detail, unsure, where, count }) =>
    `- ${unsure ? '【人の確認が要る】' : ''}${where}：\`${rule}\` ${help}（${count} か所）\n  - \`${html}\`\n  - ${detail}`);
const stale = options.only ? [] : Object.keys(REVIEWED).filter((key) => !seen.has(key));
if (stale.length > 0) lines.push(`- もう出ない項目があります。visual/a11y.ts の REVIEWED から外してください：${stale.join('、')}`);
if (lines.some((line) => line.includes('【人の確認が要る】'))) lines.push('\n「人の確認が要る」ものは、画面で確かめ、問題がなければ visual/a11y.ts の REVIEWED に理由を書いてください。');
const summary = `## アクセシビリティの自動検査\n\n${lines.length > 0 ? lines.join('\n') : `問題は見つかりませんでした（${count} 場面）。`}\n`;
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
log(`${count} 場面を調べた`);
console.log(`\n${summary}`);
if (lines.length > 0) process.exitCode = 1;
