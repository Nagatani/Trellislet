/**
 * 部品の見た目を、比べる元のコミットと、今の作業内容とで描き比べる。
 *
 *   npm run test:visual                     main から分かれた所と比べる
 *   npm run test:visual -- --base HEAD~1    比べる元を指定する
 *   npm run test:visual -- --only button,card
 *   npm run test:visual -- --allow-changes  違いを報告するだけで、失敗にしない
 *
 * 画像は保存しておかず、毎回同じ環境で両方を描く。書体やブラウザの版が違っても、誤って失敗しない。
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium, type Browser, type Page } from 'playwright-core';
import { build, preview, type PreviewServer } from 'vite';
import { compareShots, type CellDiff, type Shot } from '../visual/compare.ts';
import { DIFFERENT, PARITY_STATES } from '../visual/parity.ts';
import { OPENERS, planScenes, sceneName } from '../visual/plan.ts';
import type { Scene } from '../visual/scene.ts';
import { renderReport, renderSummary, type Finding } from '../visual/report.ts';

const { values: options } = parseArgs({
  options: {
    base: { type: 'string' },
    only: { type: 'string' },
    'allow-changes': { type: 'boolean', default: false },
  },
});

const root = join(import.meta.dirname, '..');
const work = join(root, '.visual');
const report = join(work, 'report');
/** GPU で描くと、角丸や線のにじみ方が描くたびに数点ずつ変わる。 */
const FLAGS = ['--disable-gpu'];
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const startedAt = Date.now();
const log = (text: string) => console.log(`[${((Date.now() - startedAt) / 1000).toFixed(1)}s] ${text}`);

/** 元のコミットのファイルを、作業中のフォルダに触れずに取り出す。 */
function checkoutBase(commit: string): string {
  const dir = join(work, 'base');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const archive = execFileSync('git', ['archive', '--format=tar', commit, 'src', 'vite.config.ts', 'package.json', 'tsconfig.json'], { cwd: root, maxBuffer: 2 ** 30 });
  execFileSync('tar', ['-x', '-C', dir], { input: archive });
  // 撮り方は両方でそろえる
  cpSync(join(root, 'visual'), join(dir, 'visual'), { recursive: true });
  return dir;
}

async function buildSheet(dir: string, name: string): Promise<string> {
  const outDir = join(work, name);
  await build({
    root: join(dir, 'visual'),
    configFile: join(dir, 'vite.config.ts'),
    logLevel: 'error',
    build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 10_000 },
  });
  return outDir;
}

const sameFiles = (a: string, b: string): boolean => {
  const list = (dir: string) => globSync('**/*.*', { cwd: dir }).toSorted();
  const files = list(a);
  return files.join() === list(b).join() && files.every((file) => readFileSync(join(a, file)).equals(readFileSync(join(b, file))));
};

const serve = (outDir: string): Promise<PreviewServer> =>
  preview({ root: outDir, configFile: false, logLevel: 'error', build: { outDir }, preview: { port: 0, host: '127.0.0.1' } });

async function openSheet(browser: Browser, server: PreviewServer): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'ja-JP', timezoneId: 'Asia/Tokyo', reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    console.error(error);
    process.exitCode = 1;
  });
  // カレンダーの「今日」を動かさない
  await page.clock.setFixedTime(new Date('2026-04-15T10:00:00+09:00'));
  await page.goto(server.resolvedUrls!.local[0]!);
  await page.waitForFunction(() => 'visual' in window);
  return page;
}

async function capture(page: Page, scene: Scene): Promise<Shot> {
  const size = scene.narrow ? { width: 360, height: 800 } : scene.open ? { width: 800, height: 600 } : { width: 1280, height: 800 };
  if (page.viewportSize()!.width !== size.width) await page.setViewportSize(size);
  await page.mouse.move(0, 0);
  await page.evaluate((target) => window.visual.show(target), scene);
  if (scene.open) {
    const { target, action, opened } = OPENERS[scene.id]!;
    await page.locator('.vx-cell').locator(target).first()[action]();
    // 開く前に撮ると、崩れを見逃す。開かなければ、ここで失敗する
    await page.locator(opened).filter({ visible: true }).first().waitFor({ timeout: 5000 });
    await page.evaluate(() => window.visual.settle());
    const png = await page.screenshot();
    return { png: png.toString('base64'), cells: [{ label: '画面', x: 0, y: 0, ...size }] };
  }
  const png = await page.locator('.vx-sheet').screenshot();
  return { png: png.toString('base64'), cells: await page.evaluate(() => window.visual.cells()) };
}

/** 違っていたら、もう一度だけ撮り直す。本当の違いなら、2 回目も必ず出る。 */
async function compareTwice(blank: Page, take: () => Promise<[Shot, Shot]>): Promise<CellDiff[]> {
  let diffs: CellDiff[] = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const [before, after] = await take();
    if (before.png === after.png && JSON.stringify(before.cells) === JSON.stringify(after.cells)) return [];
    diffs = await blank.evaluate(compareShots, [before, after] as [Shot, Shot]);
    if (diffs.length === 0) return [];
  }
  return diffs;
}

const baseCommit = git('rev-parse', `${options.base ?? git('merge-base', 'HEAD', 'origin/main')}^{commit}`);
rmSync(report, { recursive: true, force: true });
mkdirSync(join(report, 'images'), { recursive: true });
const [baseDir, headDir] = await Promise.all([buildSheet(checkoutBase(baseCommit), 'base-dist'), buildSheet(root, 'head-dist')]);
const unchanged = sameFiles(baseDir, headDir);
log(`${baseCommit.slice(0, 7)} と比べる${unchanged ? '（描くコードは同じなので、形式どうしだけを比べる）' : ''}`);

const servers = await Promise.all([serve(baseDir), serve(headDir)]);
// 1 つのブラウザに集めると、画像を作る所で順番待ちになる
const browsers = await Promise.all(
  Array.from({ length: Math.min(4, availableParallelism()) }, () => chromium.launch({ channel: process.env.TRELLISLET_BROWSER ?? 'chrome', args: FLAGS })),
);
const findings: Finding[] = [];
/** 違いの一覧に載っているのに、もう違わない部品。 */
const settled: string[] = [];
let count = 0;
try {
  const workers = await Promise.all(
    browsers.map(async (browser) => ({
      base: await openSheet(browser, servers[0]),
      head: await openSheet(browser, servers[1]),
      blank: await browser.newPage(),
    })),
  );
  const list = (page: Page) => page.evaluate(() => window.visual.entries());
  const only = options.only?.split(',');
  const entries = (await list(workers[0]!.head)).filter(({ id }) => !only || only.includes(id));
  const old = new Map((await list(workers[0]!.base)).map((entry) => [entry.id, entry]));

  for (const id of old.keys()) {
    if (!only && !entries.some((entry) => entry.id === id)) findings.push({ group: '変更', scene: id, label: '', kind: 'removed', pixels: 0, peak: 0 });
  }
  const record = (group: Finding['group'], scene: string, diffs: CellDiff[]) => {
    for (const { image, ...diff } of diffs) {
      const file = `images/${findings.length}.png`;
      writeFileSync(join(report, file), Buffer.from(image, 'base64'));
      findings.push({ group, scene, ...diff, image: file });
    }
  };

  // 部品ごとにまとめて渡すと、テーマを変えるだけの場面で描き直さずに済む
  const jobs = entries.map((entry) => async ({ base, head, blank }: (typeof workers)[number]) => {
    if (!unchanged) {
      for (const scene of planScenes([entry])) {
        const before = old.get(entry.id);
        if (!before || (scene.format === 'elements' && !before.element)) continue;
        count++;
        const diffs = await compareTwice(blank, () => Promise.all([capture(base, scene), capture(head, scene)]));
        record('変更', sceneName(scene), diffs);
      }
    }
    // 3 つの形式の見た目が同じか
    const shoot = (format: Scene['format']) => capture(head, { ...PARITY_STATES, id: entry.id, format });
    for (const format of entry.element ? (['layer', 'elements'] as const) : (['layer'] as const)) {
      count++;
      const diffs = await compareTwice(blank, async () => [await shoot('modules'), await shoot(format)]);
      if (format === 'elements' && entry.id in DIFFERENT) {
        if (diffs.length === 0) settled.push(entry.id);
      } else {
        record('形式の違い', `${entry.id} / ${format}`, diffs);
      }
    }
  });
  await Promise.all(
    workers.map(async (worker) => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job(worker);
    }),
  );
} finally {
  await Promise.all(browsers.map((browser) => browser.close()));
  await Promise.all(servers.map((server) => server.close()));
}

const broken = findings.filter(({ group }) => group === '形式の違い');
const changed = findings.filter(({ group, kind }) => group === '変更' && kind !== 'added');
writeFileSync(join(report, 'index.html'), renderReport(findings, baseCommit));
const summary = renderSummary(findings, { baseCommit, count, allowed: options['allow-changes'] });
writeFileSync(join(report, 'summary.md'), summary);
if (process.env.GITHUB_STEP_SUMMARY && existsSync(process.env.GITHUB_STEP_SUMMARY)) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
log(`${count} 場面を比べた`);
console.log(`\n${summary}`);
if (findings.length > 0) console.log(`画像：${join(report, 'index.html')}`);
if (settled.length > 0) {
  console.log(`見た目がそろいました。visual/parity.ts の DIFFERENT から外してください：${settled.join('、')}`);
  process.exitCode = 1;
}
// 形式どうしの違いは、承認しても許さない
if (broken.length > 0 || (changed.length > 0 && !options['allow-changes'])) process.exitCode = 1;
