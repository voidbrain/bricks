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

async function open(page: Page, width: number, height: number): Promise<void> {
  await page.setViewportSize({ width, height });
  await page.goto('/?theme=base');
  const river = page.locator('section[data-bx-theme="base"] [data-testid="river-late"]');
  await river.scrollIntoViewIfNeeded();
  await expect(river.locator('[data-zone="running"] bx-batch-band').first()).toBeVisible();
  await page.waitForTimeout(400);
  await river.locator('.bx-rv-scroll').hover();
}

/** Scrolls `steps` wheel steps down and presses the example's button `late` after `before` of them. */
async function scrollAs(page: Page, late: string, steps: number, before: number) {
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
    const wheel = i < steps ? page.mouse.wheel(0, STEP) : null;
    if (i === before)
      await page.evaluate(
        (late) =>
          document
            .querySelector<HTMLElement>(`section[data-bx-theme="base"] [data-late="${late}"]`)!
            .click(),
        late,
      );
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
  });
