import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-045-T03: a step's own content on its row: the ticks of the job that runs it. */
for (const theme of THEMES)
  for (const width of [1440, 390])
    test(`group panel: the job's ticks stand on the step's row and open the job, in ${theme} at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTheme(page, theme);
      const scope = `section[data-bx-theme="${theme}"] [data-testid="group-panel-ticks"]`;
      const rows = page.locator(`${scope} li`);
      await rows.first().scrollIntoViewIfNeeded();
      await expect(rows.locator('bx-timeline-ticks')).toHaveCount(2);
      for (const id of ['S-11', 'S-19']) {
        const row = rows.filter({ hasText: id });
        await row.scrollIntoViewIfNeeded();
        const box = (await row.boundingBox())!;
        const card = (await row.locator('bx-step-card').boundingBox())!;
        const ticks = (await row.locator('bx-timeline-ticks').boundingBox())!;
        // On the step's line, after it, with the title on most of the row.
        expect(ticks.width).toBeGreaterThan(20);
        expect(ticks.x).toBeGreaterThanOrEqual(card.x + card.width - 1);
        expect(ticks.x + ticks.width).toBeLessThanOrEqual(box.x + box.width + 1);
        expect(ticks.y + ticks.height).toBeLessThanOrEqual(card.y + card.height + 1);
        expect(card.width).toBeGreaterThan(box.width * 0.45);
        await row.getByRole('button', { name: `Open the job of ${id}` }).click();
        await expect(
          page.locator(`section[data-bx-theme="${theme}"] [data-testid="group-events"]`),
        ).toHaveText(`job: ${id}`);
      }
      for (const mode of ['light', 'dark']) {
        await page
          .locator(`section[data-bx-theme="${theme}"]`)
          .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
        const { violations } = await new AxeBuilder({ page })
          .include(scope)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          violations.map((v) => v.id),
          mode,
        ).toEqual([]);
      }
    });
