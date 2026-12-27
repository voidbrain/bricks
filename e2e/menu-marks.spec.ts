import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { MODES, VARIANT_THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

test('F-094-T08: a menu item shows its colour mark before its words in every theme and mode, axe clean, 320 px', async ({
  page,
}) => {
  await openTheme(page, 'variant', 'menu');
  await page.setViewportSize({ width: 320, height: 800 });
  const demo = page.locator('[data-testid="variant-preview"] [data-testid="menu-marks-demo"]');
  for (const theme of VARIANT_THEMES)
    for (const mode of MODES) {
      const at = `${theme}·${mode}`;
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await demo.getByRole('button', { name: 'Sites' }).click();
      const menu = demo.getByRole('menu');
      await expect(menu).toBeVisible();
      const drawn = await menu.evaluate((el) => {
        const colour = (token: string) => {
          const probe = document.createElement('i');
          probe.style.color = `var(${token})`;
          el.append(probe);
          const { color } = getComputedStyle(probe);
          probe.remove();
          return color;
        };
        const items = [...el.querySelectorAll('[role="menuitem"]')];
        const tokens = ['--bx-series-orange', '--bx-series-green', '--bx-series-blue'];
        return items.map((item, i) => {
          const mark = item.querySelector('.bx-menu-mark');
          if (!mark) return 'no mark';
          const box = mark.getBoundingClientRect();
          const words = document.createRange();
          words.selectNodeContents(item);
          words.setStartAfter(mark);
          const text = [...words.getClientRects()].find((r) => r.width > 0)!;
          return {
            colour: getComputedStyle(mark).backgroundColor === colour(tokens[i]!),
            round: Math.abs(box.width - box.height) < 0.5 && box.width >= 8,
            before:
              box.right <= text.left && box.top >= text.top - 1 && box.bottom <= text.bottom + 1,
          };
        });
      });
      const marked = { colour: true, round: true, before: true };
      expect(drawn, at).toEqual([marked, marked, marked, 'no mark']);
      const box = (await menu.boundingBox())!;
      expect(box.x + box.width, at).toBeLessThanOrEqual(320);
      const { violations } = await new AxeBuilder({ page })
        .include('[data-testid="variant-preview"] [data-testid="menu-marks-demo"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        violations.map((v) => v.id),
        at,
      ).toEqual([]);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }
});
