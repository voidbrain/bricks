import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

// F-104-T01: the week's ring inside the session's, both still meters of their own.
test('a ring stack draws the second ring in the middle of the first, and they do not touch', async ({
  page,
}) => {
  await openTheme(page, 'plain', 'ring-meter');
  const stack = page
    .locator('section[data-bx-theme="plain"] [data-testid="ring-stacks"] bx-ring-stack')
    .first();
  const [outer, inner] = await stack.getByRole('meter').evaluateAll((els) =>
    els.map((el) => {
      const box = el.getBoundingClientRect();
      const line = parseFloat(
        getComputedStyle(el.querySelector('.bx-ring-meter-track')!).strokeWidth,
      );
      const middle = (15 / 36) * box.width;
      const half = ((line / 2) * box.width) / 36;
      return {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
        from: middle - half,
        to: middle + half,
      };
    }),
  );
  expect(Math.abs(outer!.x - inner!.x) + Math.abs(outer!.y - inner!.y)).toBeLessThan(0.1);
  expect(outer!.from - inner!.to).toBeGreaterThan(1.5);
  await expect(stack.getByRole('meter', { name: /^Week, inner ring/ })).toHaveAttribute(
    'aria-valuenow',
    '26',
  );
});
