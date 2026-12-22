import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';

// F-054-T06: one test per theme, on that theme's page alone (B-084-T02).
test.describe('board arrow colours (F-054-T06)', () => {
  for (const theme of THEMES)
    test(`arrows coloured by kind, said in a legend and in the list, set by keyboard, 3:1 on the board; axe in ${theme} at 1440 and 390 px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/?theme=${theme}`);
      const selector = `section[data-bx-theme="${theme}"] bx-board-card[data-sample="Map of parts"]`;
      const card = page
        .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ hasText: 'Map of parts' });
      await card.scrollIntoViewIfNeeded();
      await card.evaluate((el) => el.setAttribute('data-sample', 'Map of parts'));
      const legend = card.getByRole('list', { name: 'Legend' });
      await expect(legend.getByRole('listitem')).toHaveText([
        'Rules for each part',
        'Shared screens (dashed: planned)',
        'Runs each part',
      ]);
      const arrow = card.locator('line[data-link-id="notes"]');
      const plain = await arrow.evaluate((el) => getComputedStyle(el).stroke);

      await card.locator('summary').focus();
      await page.keyboard.press('Enter');
      const colour = card
        .getByRole('group', { name: 'Garden → Notes, solid' })
        .getByRole('combobox', { name: 'Colour' });
      // Every colour of the closed list, on the line and its head, at 3:1 or more on the board (WCAG 1.4.11).
      const seen = new Set([plain]);
      for (const name of ['green', 'orange', 'blue', 'violet', 'neutral', 'red']) {
        await card.locator('[data-link-row="notes"] [data-field="color"]').selectOption(name);
        await expect(arrow).toHaveAttribute('data-color', name);
        const read = await arrow.evaluate((el) => {
          const board = el.closest('svg')!;
          const head = board.querySelector(el.getAttribute('marker-end')!.slice(4, -1) + ' path')!;
          const ctx = document.createElement('canvas').getContext('2d')!;
          const lum = (c: string) => {
            ctx.fillStyle = c;
            ctx.fillRect(0, 0, 1, 1);
            const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data]
              .map((v) => v / 255)
              .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const stroke = getComputedStyle(el).stroke;
          const [hi, lo] = [lum(stroke), lum(getComputedStyle(board).backgroundColor)].sort(
            (a, b) => b - a,
          );
          return { stroke, head: getComputedStyle(head).fill, ratio: (hi! + 0.05) / (lo! + 0.05) };
        });
        expect(read.head, name).toBe(read.stroke);
        expect(read.ratio, name).toBeGreaterThanOrEqual(3);
        seen.add(read.stroke);
      }
      expect(seen.size, 'six colours, none the plain one').toBe(7);

      // By keyboard: a colour gets its meaning, and the list says it.
      const meaning = card.getByRole('textbox', { name: 'red means' });
      await meaning.focus();
      await page.keyboard.type('Leaves notes');
      await page.keyboard.press('Tab');
      await expect(legend.getByRole('listitem')).toHaveCount(4);
      await expect(
        card.getByRole('group', { name: 'Garden → Notes, solid, Leaves notes' }),
      ).toBeVisible();
      await expect(colour).toHaveCount(0);

      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const fits = await card.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return [...el.querySelectorAll('.bx-board-card-legend li, [data-link-row], input')].every(
            (r) => r.getBoundingClientRect().right <= box.right + 1,
          );
        });
        expect(fits, `${width} px`).toBe(true);
        const results = await new AxeBuilder({ page })
          .include(selector)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          `${width} px`,
        ).toEqual([]);
      }
    });
});
