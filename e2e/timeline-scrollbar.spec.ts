import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

// F-058-T02: scrollbars that take up space (Windows, most Linux, a Mac with a mouse); Playwright hides them, and lets
// only a whole file show them.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test('F-058-T02: an opened row stays put when its late details bring the scrollbar', async ({
  page,
}) => {
  await openTheme(page, 'base', 'timeline');
  const demo = page.locator('section[data-bx-theme="base"] [data-testid="timeline-live"]');
  const list = demo.locator('.bx-tl-list').first();
  await list.scrollIntoViewIfNeeded();
  // The start of a job: the list has room for every row. Details come from the server: a row opens empty.
  await page.addStyleTag({
    content: `[data-testid="timeline-live"] .bx-tl-list { max-block-size: 460px; }
      .bx-tl-list details > :not(summary) { display: none; }`,
  });
  const scrolls = () => list.evaluate((el) => el.scrollHeight > el.clientHeight);
  expect(await scrolls()).toBe(false);
  const row = list.locator('bx-timeline-item').last();
  await row.locator('summary').click();
  await expect(row.locator('details')).toHaveAttribute('open');
  await page.waitForTimeout(900);
  expect(await scrolls()).toBe(false);
  const top = () => row.evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const kept = await top();
  await row.locator('details').evaluate((el) => {
    const text = document.createElement('div');
    text.style.cssText = 'display: block !important; block-size: 700px';
    el.append(text);
  });
  await expect(demo.getByRole('button', { name: 'Jump to latest' })).toBeVisible();
  expect(
    await list.evaluate((el) => (el as HTMLElement).offsetWidth - el.clientWidth),
  ).toBeGreaterThan(5);
  expect(await top()).toBe(kept);
});
