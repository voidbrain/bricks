import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test('B-130: bx-message-log keeps the newest message in view as its own height changes, and a reader who scrolled up stays', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base', 'message-log-and-composer');
  const log = page.locator('section[data-bx-theme="base"] [data-testid="message-log"]');
  await log.scrollIntoViewIfNeeded();
  /** The log at `height` px, once its observer has run and its scroll is told: how far it is scrolled, what is hidden below. */
  const at = (height: number) =>
    log.evaluate(async (el, h) => {
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      const sized = new Promise<void>((done) => {
        const from = el.clientHeight;
        const seen = new ResizeObserver(() => {
          if (el.clientHeight === from) return;
          seen.disconnect();
          done();
        });
        seen.observe(el);
      });
      el.style.maxBlockSize = `${h}px`;
      await sized;
      await frame();
      await frame();
      return {
        top: el.scrollTop,
        below: Math.round(el.scrollHeight - el.clientHeight - el.scrollTop),
      };
    }, height);
  await log.evaluate((el) => (el.scrollTop = el.scrollHeight));
  expect((await at(120)).below).toBeLessThanOrEqual(1);
  expect((await at(70)).below).toBeLessThanOrEqual(1);
  expect((await at(120)).below).toBeLessThanOrEqual(1);

  await log.evaluate((el) => (el.scrollTop = 10));
  await page.waitForTimeout(100);
  expect((await at(70)).top).toBe(10);
  expect((await at(120)).top).toBe(10);
});

test('B-130-T01: bx-message-log stays at its end when it is scrolled there and gets another height in the same moment', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base', 'message-log-and-composer');
  const log = page.locator('section[data-bx-theme="base"] [data-testid="message-log"]');
  await log.scrollIntoViewIfNeeded();
  /** Scrolls to `top` and sets the height at once, so the scroll is told after the height has changed. */
  const both = (top: number, height: number) =>
    log.evaluate(
      async (el, [t, h]) => {
        const frame = () => new Promise((done) => requestAnimationFrame(done));
        const sized = new Promise<void>((done) => {
          const from = el.clientHeight;
          const seen = new ResizeObserver(() => {
            if (el.clientHeight === from) return;
            seen.disconnect();
            done();
          });
          seen.observe(el);
        });
        el.scrollTop = t!;
        el.style.maxBlockSize = `${h}px`;
        await sized;
        await frame();
        await frame();
        return {
          top: el.scrollTop,
          below: Math.round(el.scrollHeight - el.clientHeight - el.scrollTop),
        };
      },
      [top, height],
    );
  /** A reader who has scrolled up, and the log has been told. */
  const up = () =>
    log.evaluate(async (el) => {
      el.scrollTop = 0;
      for (let n = 0; n < 2; n++) await new Promise((done) => requestAnimationFrame(done));
    });
  for (const height of [120, 70, 120, 60, 100]) {
    await up();
    expect((await both(99_999, height)).below, `at ${height} px`).toBeLessThanOrEqual(1);
  }
  // a reader who scrolls up in that moment stays where they went
  expect((await both(10, 70)).top).toBe(10);
  expect((await both(5, 100)).top).toBe(5);
});

test('B-130-T01: bx-message-log with follow off moves nothing when its height changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base', 'message-log-and-composer');
  const log = page.locator('section[data-bx-theme="base"] [data-testid="message-log-still"]');
  await log.scrollIntoViewIfNeeded();
  /** Sets the height, lets two frames draw (the observer has run by then), and reads the scroll. */
  const scrollTopAt = (height: number) =>
    log.evaluate(
      (el, h) =>
        new Promise<number>((done) => {
          el.style.maxBlockSize = `${h}px`;
          requestAnimationFrame(() => requestAnimationFrame(() => done(el.scrollTop)));
        }),
      height,
    );
  // Scrolled to its end, with follow off, the log stays where it is as it gets less and more high.
  await scrollTopAt(120);
  await log.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const end = await log.evaluate((el) => el.scrollTop);
  expect(end).toBeGreaterThan(0);
  expect(await scrollTopAt(70)).toBe(end);
  expect(await scrollTopAt(120)).toBe(end);
});
