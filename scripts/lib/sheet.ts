/** 部品の見本を並べた画面を、実際のブラウザで開く。見た目の検査とアクセシビリティの検査が使う。 */
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright-core';
import { build, preview, type PreviewServer } from 'vite';
import { OPENERS } from '../../visual/plan.ts';
import type { Scene } from '../../visual/scene.ts';

export const root = join(import.meta.dirname, '../..');
export const work = join(root, '.visual');

export async function buildSheet(dir: string, name: string): Promise<string> {
  const outDir = join(work, name);
  await build({
    root: join(dir, 'visual'),
    configFile: join(dir, 'vite.config.ts'),
    logLevel: 'error',
    build: { outDir, emptyOutDir: true, chunkSizeWarningLimit: 10_000 },
  });
  return outDir;
}

export const serve = (outDir: string): Promise<PreviewServer> =>
  preview({ root: outDir, configFile: false, logLevel: 'error', build: { outDir }, preview: { port: 0, host: '127.0.0.1' } });

/** 1 つのブラウザに集めると、画像を作る所などで順番待ちになるので、分けて開く。 */
export const launchBrowsers = (): Promise<Browser[]> =>
  Promise.all(
    Array.from({ length: Math.min(4, availableParallelism()) }, () =>
      // GPU で描くと、角丸や線のにじみ方が描くたびに数点ずつ変わる
      chromium.launch({ channel: process.env.TRELLISLET_BROWSER ?? 'chrome', args: ['--disable-gpu'] }),
    ),
  );

export async function openSheet(browser: Browser, server: PreviewServer): Promise<Page> {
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

/** 場面を表示し、押して開く部品は開いた状態にする。 */
export async function showScene(page: Page, scene: Scene): Promise<{ width: number; height: number }> {
  const size = scene.narrow ? { width: 360, height: 800 } : scene.open ? { width: 800, height: 600 } : { width: 1280, height: 800 };
  if (page.viewportSize()!.width !== size.width) await page.setViewportSize(size);
  await page.mouse.move(0, 0);
  await page.evaluate((target) => window.visual.show(target), scene);
  if (scene.open) {
    const { target, action, opened } = OPENERS[scene.id]!;
    await page.locator('.vx-cell').locator(target).first()[action]();
    // 開く前に調べると、崩れを見逃す。開かなければ、ここで失敗する
    await page.locator(opened).filter({ visible: true }).first().waitFor({ timeout: 5000 });
    await page.evaluate(() => window.visual.settle());
  }
  return size;
}
