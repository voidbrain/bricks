import { expect, test, type Page } from '@playwright/test';

/**
 * B-096-T03: the past arrives while the reader scrolls. WebKit scrolls on a thread of its own and has no scroll
 * anchoring: a scroll position set at that moment threw the reader far up. Every painted frame is read, in Chromium
 * and in WebKit.
 */
const SIZES = [
  [1440, 900],
  [390, 844],
] as const;
/** One wheel step, and how many of them. */
const STEP = 10;
/** How long after the past arrived, in ms, the page gets busy: as the river's own wait ends. */
const BUSY_FROM = 140;

async function open(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await page.goto('/?theme=base');
  const river = page.locator('section[data-bx-theme="base"] [data-testid="river-late"]');
  await river.scrollIntoViewIfNeeded();
  await expect(river.locator('[data-zone="running"] bx-batch-band').first()).toBeVisible();
  await page.waitForTimeout(400);
  await river.locator('.bx-rv-scroll').hover();
}

/**
 * Scrolls `steps` wheel steps down and presses the example's button `late` after `before` of them; `busy`: how long, in
 * ms, the page then does nothing else, as on a slow machine, with the wheel step sent in the middle of it.
 */
async function scrollAs(page: Page, late: string, steps: number, before: number, busy = 0) {
  await page.evaluate(() => {
    const river = document.querySelector(
      'section[data-bx-theme="base"] [data-testid="river-late"]',
    )!;
    const area = river.querySelector('.bx-rv-scroll')!;
    const seen: number[] = [];
    let on = true;
    const read = () => {
      seen.push(
        river.querySelector('.bx-rv-now')!.getBoundingClientRect().top -
          area.getBoundingClientRect().top,
      );
      if (on) requestAnimationFrame(() => setTimeout(read));
    };
    read();
    Object.assign(window, { stopReading: () => ((on = false), seen) });
  });
  const rows = page.locator(
    'section[data-bx-theme="base"] [data-testid="river-late"] button.bx-rv-past-row',
  );
  const had = await rows.count();
  for (let i = 0; i <= steps; i++) {
    const wheel = i < steps && !busy ? page.mouse.wheel(0, STEP) : null;
    if (i === before)
      await page.evaluate(
        ([late, busy, BUSY_FROM]) => {
          document
            .querySelector<HTMLElement>(`section[data-bx-theme="base"] [data-late="${late}"]`)!
            .click();
          if (busy)
            setTimeout(() => {
              const end = performance.now() + busy;
              while (performance.now() < end);
            }, BUSY_FROM);
        },
        [late, busy, BUSY_FROM] as const,
      );
    if (busy && i < steps) {
      await new Promise((done) => setTimeout(done, BUSY_FROM + busy / 2));
      await page.mouse.wheel(0, STEP);
    }
    await wheel;
  }
  // What was put off until the reader rests is done.
  await page.waitForTimeout(900);
  const seen = await page.evaluate(() =>
    (window as unknown as { stopReading: () => number[] }).stopReading(),
  );
  return {
    arrived: (await rows.count()) - had,
    up: Math.max(...seen) - seen[0]!,
    down: seen[0]! - Math.min(...seen),
    end: seen[0]! - seen.at(-1)!,
  };
}

for (const [width, height] of SIZES)
  test.describe(`the past arrives under a wheel at ${width} px (B-096-T03)`, () => {
    for (const [what, first, late, count] of [
      ['the first load of 400 trains', null, 'many', 400],
      ['a refresh with one train more', 'past', 'lands', 1],
    ] as const)
      for (const steps of [1, 12])
        test(`${what}, ${steps === 1 ? 'one step' : 'scrolling on'}: the river goes as far as the wheel, at every frame`, async ({
          page,
        }) => {
          // The moment differs from run to run.
          for (const before of steps === 1 ? [0, 0, 0, 1] : [2, 5, 8]) {
            await open(page, width, height);
            if (first) {
              await page
                .locator(`section[data-bx-theme="base"] [data-late="${first}"]`)
                .evaluate((b) => (b as HTMLElement).click());
              await page.waitForTimeout(900);
            }
            const { arrived, up, down, end } = await scrollAs(page, late, steps, before);
            expect(arrived).toBe(count);
            const far = steps * STEP;
            expect(up, `after ${before}: up`).toBeLessThanOrEqual(1);
            expect(down, `after ${before}: down`).toBeLessThanOrEqual(far + 1);
            expect(Math.abs(end - far), `after ${before}: at the end`).toBeLessThanOrEqual(1);
          }
        });

    test('a page too busy to see the wheel as the past arrives: the river goes as far as the wheel, at every frame', async ({
      page,
    }) => {
      for (const busy of [150, 250, 400]) {
        await open(page, width, height);
        const { arrived, up, down, end } = await scrollAs(page, 'many', 1, 0, busy);
        expect(arrived).toBe(400);
        expect.soft(up, `busy ${busy}: up`).toBeLessThanOrEqual(1);
        expect.soft(down, `busy ${busy}: down`).toBeLessThanOrEqual(STEP + 1);
        expect.soft(Math.abs(end - STEP), `busy ${busy}: at the end`).toBeLessThanOrEqual(1);
      }
    });
  });
