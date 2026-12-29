import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

for (const theme of THEMES)
  for (const colorScheme of ['light', 'dark'] as const)
    test(`the board's pen draws a stroke, undo and the eraser take strokes off; axe clean (F-082-T01) in ${theme}, ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await openTheme(page, theme, 'surfaces');
      const card = page
        .locator(`section.theme[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ has: page.getByText(`Relay network (${theme})`, { exact: true }) })
        .first();
      const board = card.locator('svg.bx-board-card-board');
      const strokes = card.locator('.bx-board-card-ink');
      await board.scrollIntoViewIfNeeded();
      await expect(strokes).toHaveCount(1);
      await expect(strokes).toHaveAccessibleName('Stroke: Checked');

      const pen = card.getByRole('button', { name: 'Pen (P)' });
      await pen.click();
      await expect(pen).toHaveAttribute('aria-pressed', 'true');

      // Across a card: the pen draws there and moves nothing.
      const hub = card.locator('[data-board-id="hub"] rect');
      const x = await hub.getAttribute('x');
      const at = (await hub.boundingBox())!;
      const middle = at.y + at.height / 2;
      const draw = async () => {
        await page.mouse.move(at.x + 10, middle);
        await page.mouse.down();
        await page.mouse.move(at.x + 40, middle + 12, { steps: 6 });
        await page.mouse.move(at.x + 80, middle, { steps: 6 });
        await page.mouse.up();
      };
      await draw();
      await expect(strokes).toHaveCount(2);
      await expect(hub).toHaveAttribute('x', x!);
      const drawn = card.locator('[data-board-id="stroke-1"]');
      await expect(drawn).toHaveAccessibleName('Stroke 2');
      const ink = (await drawn.locator('.bx-board-card-stroke').boundingBox())!;
      expect(Math.abs(ink.x - (at.x + 10))).toBeLessThan(8);
      expect(Math.abs(ink.x + ink.width - (at.x + 80))).toBeLessThan(8);

      const results = await new AxeBuilder({ page })
        .include(
          `section.theme[data-bx-theme="${theme}"] bx-board-card:has([data-board-id="tick"])`,
        )
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);

      await page.keyboard.press('Control+z');
      await expect(strokes).toHaveCount(1);

      // The eraser by its key: it passes over the new stroke only.
      await draw();
      await expect(strokes).toHaveCount(2);
      await page.keyboard.press('e');
      await expect(card.getByRole('button', { name: 'Eraser (E)' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await page.mouse.move(at.x + 40, middle - 20);
      await page.mouse.down();
      await page.mouse.move(at.x + 40, middle + 30, { steps: 4 });
      await page.mouse.up();
      await expect(strokes).toHaveCount(1);
      await expect(card.locator('[data-board-id="tick"]')).toHaveCount(1);
    });
