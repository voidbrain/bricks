import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test('B-130: bx-message-log keeps the newest message in view as its own height changes, and a reader who scrolled up stays', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTheme(page, 'base', 'message-log-and-composer');
  const log = page.locator('section[data-bx-theme="base"] [data-testid="message-log"]');
  await log.scrollIntoViewIfNeeded();
  /** The log at `height` px: how far it is scrolled, and how much is hidden below. */
  const at = async (height: number) => {
    await log.evaluate((el, h) => (el.style.maxBlockSize = `${h}px`), height);
    await page.waitForTimeout(100);
    return log.evaluate((el) => ({
      top: el.scrollTop,
      below: Math.round(el.scrollHeight - el.clientHeight - el.scrollTop),
    }));
  };
  await log.evaluate((el) => (el.scrollTop = el.scrollHeight));
  expect((await at(120)).below).toBeLessThanOrEqual(1);
  expect((await at(70)).below).toBeLessThanOrEqual(1);
  expect((await at(120)).below).toBeLessThanOrEqual(1);

  await log.evaluate((el) => (el.scrollTop = 10));
  await page.waitForTimeout(100);
  expect((await at(70)).top).toBe(10);
  expect((await at(120)).top).toBe(10);
});
