import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test("landing board (F-033-T72): a PR's words open its details: 24 px, its focus ring seen, a failed check on the same line @one-theme", async ({
  page,
}) => {
  await openTheme(page, 'base', 'river-landing-board');
  const river = page.locator('section[data-bx-theme="base"] [data-testid="river-landing-board"]');
  // F-033-T72: a PR's words that open its details: a 24 px target, by keyboard too.
  const opens = river.locator('.bx-lb-opens');
  expect((await opens.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await opens.press('Enter');
  // Its ring lies inside it: the words' box cuts what is outside.
  const ring = await opens.evaluate((b) => {
    const c = getComputedStyle(b);
    return {
      style: c.outlineStyle,
      out: parseFloat(c.outlineOffset) + parseFloat(c.outlineWidth),
    };
  });
  expect(ring.style).toBe('solid');
  expect(ring.out).toBeLessThanOrEqual(0);
  // A failed check after it stands on the same line of text.
  const tops = await opens.evaluate((b) => {
    const top = (e: Element) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return [...r.getClientRects()].at(-1)!.bottom;
    };
    return [
      top(b.querySelector(':scope > [aria-hidden]')!),
      top(b.parentElement!.querySelector('.bx-lb-checked')!),
    ];
  });
  expect(Math.abs(tops[0]! - tops[1]!)).toBeLessThan(1);
  await expect(
    page.locator('section[data-bx-theme="base"] [role="status"]', { hasText: 'Opened: #972' }),
  ).toBeVisible();
});
