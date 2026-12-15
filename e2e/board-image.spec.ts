import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';

test.describe('board image item (F-080-T01)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('the picture draws in its box, named by its alt text, moves by arrow keys; axe in every theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      const card = page.locator(`section[data-bx-theme="${theme}"] bx-board-card`, {
        hasText: 'Trip mood',
      });
      await card.scrollIntoViewIfNeeded();
      const item = card.locator('[data-board-id="ridge"]');
      await expect(item).toHaveAttribute('role', 'button');
      await expect(item).toHaveAttribute(
        'aria-label',
        'Image: A green ridge under a pale sun, Morning light',
      );
      const picture = item.locator('image.picture');
      const box = await picture.boundingBox();
      expect(box!.width, theme).toBeGreaterThan(20);
      expect(box!.height, theme).toBeGreaterThan(20);
      const x = Number(await picture.getAttribute('x'));
      await item.focus();
      await page.keyboard.press('ArrowRight');
      await expect(picture).toHaveAttribute('x', String(x + 10));
      await expect(card.locator('.connections')).toContainText('Morning light → Start before dawn');
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] bx-board-card`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
        theme,
      ).toEqual([]);
    }
  });
});
