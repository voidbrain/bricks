import { expect, test, type Page } from '@playwright/test';
import { openTheme } from './open-theme';

/** B-096-T04: a river scrolled to its end: the area keeps its height, and a refresh keeps the reader's place. */
const ROOT = 'section[data-bx-theme="base"]';
const AREA = `${ROOT} [data-testid="river-late"] .bx-rv-scroll`;
/** One wheel step. */
const STEP = 10;

/** The river with its past and its landers, `left` px before its end; `part`: how much higher it is, in px. */
async function open(
  page: Page,
  [width, height]: readonly [number, number],
  left: number,
  part = 0,
): Promise<void> {
  await page.setViewportSize({ width, height });
  await openTheme(page, 'base', 'river-landing-board');
  const area = page.locator(AREA);
  await expect(area.locator('[data-zone="running"] bx-batch-band').first()).toBeVisible({
    timeout: 30_000,
  });
  await area.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await area
    .locator('.bx-rv')
    .evaluate((river, part) => ((river as HTMLElement).style.paddingBlockEnd = `${part}px`), part);
  for (const late of ['past', 'landers']) {
    await press(page, late);
    await page.waitForTimeout(700);
  }
  await area.hover();
  for (const by of [5000, 5000, -left])
    if (by) {
      await page.mouse.wheel(0, by);
      await page.waitForTimeout(500);
    }
}

const press = (page: Page, late: string) =>
  page.locator(`${ROOT} [data-late="${late}"]`).evaluate((b) => (b as HTMLElement).click());

/** Reads, at every frame until stopped, where the now line is in the area. */
async function watch(page: Page): Promise<() => Promise<number[]>> {
  await page.evaluate((path) => {
    const area = document.querySelector(path)!;
    const seen: number[] = [];
    let on = true;
    const read = () => {
      seen.push(
        area.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
          area.getBoundingClientRect().top,
      );
      if (on) requestAnimationFrame(() => setTimeout(read));
    };
    read();
    Object.assign(window, { stopReading: () => ((on = false), seen) });
  }, AREA);
  return () =>
    page.evaluate(() => (window as unknown as { stopReading: () => number[] }).stopReading());
}

for (const size of [
  [1440, 900],
  [390, 844],
] as const)
  test.describe(`the end of the river at ${size[0]} px (B-096-T04)`, () => {
    // The browser rounds the height it scrolls: every part of a pixel is tried.
    for (const part of [0, 0.25, 0.5, 0.75])
      test(`120 wheel steps at the end of a river ${part} px higher leave the area as high as it was`, async ({
        page,
      }) => {
        await open(page, size, 0, part);
        const read = () =>
          page.locator(AREA).evaluate((a) => ({
            height: a.getBoundingClientRect().height,
            left: a.scrollHeight - a.clientHeight - a.scrollTop,
          }));
        const before = await read();
        expect(before.left).toBeLessThanOrEqual(1);
        for (let i = 0; i < 120; i++) await page.mouse.wheel(0, STEP);
        await page.waitForTimeout(600);
        const after = await read();
        expect(Math.abs(after.height - before.height)).toBeLessThanOrEqual(1);
        expect(after.left).toBeLessThanOrEqual(1);
      });

    for (const left of [0, 8, 30, 120])
      test(`a refresh at rest, ${left} px before the end: the now line stays`, async ({ page }) => {
        await open(page, size, left);
        const stop = await watch(page);
        await press(page, 'lands');
        await page.waitForTimeout(900);
        const seen = await stop();
        const moved = seen.map((y) => Math.abs(y - seen[0]!));
        expect(Math.max(...moved)).toBeLessThanOrEqual(1);
      });

    for (const [left, before] of [
      [0, 2],
      [60, 2],
      [60, 8],
      [130, 5],
    ] as const)
      test(`a refresh after ${before} of 12 wheel steps, from ${left} px before the end: the now line goes no further than the wheel`, async ({
        page,
      }) => {
        await open(page, size, left);
        const stop = await watch(page);
        for (let i = 0; i < 12; i++) {
          const wheel = page.mouse.wheel(0, STEP);
          if (i === before) await press(page, 'lands');
          await wheel;
        }
        await page.waitForTimeout(900);
        const seen = await stop();
        const down = seen.map((y) => seen[0]! - y);
        expect(Math.min(...down), 'back').toBeGreaterThanOrEqual(-1);
        expect(Math.max(...down), 'on').toBeLessThanOrEqual(12 * STEP + 1);
        // WebKit may lose the step sent in the very moment of the drawing (B-096-T03).
        expect(down.at(-1)!, 'at the end').toBeGreaterThanOrEqual(
          Math.min(left, 12 * STEP) - STEP - 1,
        );
      });
  });
