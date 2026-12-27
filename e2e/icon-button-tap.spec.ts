import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

test('an icon button still shows its tooltip on mouse hover after a two-finger touch (B-094)', async ({
  page,
}) => {
  await page.goto('/?theme=base');
  const bar = page.locator('section[data-bx-theme="base"]').getByTestId('icon-buttons');
  const button = bar.getByRole('button', { name: 'Collapse all' });
  const tip = bar.getByRole('tooltip', { name: 'Collapse all', includeHidden: true });
  await button.scrollIntoViewIfNeeded();
  const box = (await button.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  // Playwright's tap has one finger; the protocol sends two.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [
      { x: x - 8, y, id: 0 },
      { x: x + 8, y, id: 1 },
    ],
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(tip).toBeHidden();
  await page.mouse.move(1, 1);
  await page.mouse.move(x, y);
  await expect(tip).toBeVisible();
  await page.keyboard.press('Escape');
  await page.mouse.move(1, 1);
  await expect(tip).toBeHidden();
  await button.tap();
  await expect(tip).toBeVisible();
});

for (const theme of THEMES)
  test(`an icon button tooltip opens and closes on a tap at 390 px, stays when the cursor is elsewhere, and a tap outside closes it; axe clean (F-006-T25) in ${theme}`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'icon-buttons');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const bar = section.getByTestId('icon-buttons');
    const first = bar.getByRole('button', { name: 'Collapse all' });
    const tip = bar.getByRole('tooltip', { name: 'Collapse all', includeHidden: true });
    await first.tap();
    await expect(tip).toBeVisible();
    // The real cursor is elsewhere after a tap (Linux and Windows report it): the tooltip stays.
    await page.mouse.move(1, 1);
    await expect(tip).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="icon-buttons"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await first.tap();
    await expect(tip).toBeHidden();
    await first.tap();
    await expect(tip).toBeVisible();
    await section.getByRole('heading', { level: 2 }).first().tap();
    await expect(tip).toBeHidden();
  });
