import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** F-033-T57 (seen in F-033-T44's demo at 6 queues): a long batch label ran over its status and the next band. */
for (const theme of LAYOUT_THEMES)
  for (const width of [1440, 390])
    test(`a long batch label is cut with an ellipsis; its status and its count stay inside the band in ${theme} at ${width} px (F-033-T57)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTheme(page, theme, 'river-queue-status');
      const root = page.locator('[data-testid="river-queue-status"]');
      await root.getByRole('button', { name: 'Queues: 6' }).click();
      const bands = root.locator('bx-batch-band');
      await expect(bands).toHaveCount(width === 390 ? 1 : 6);
      const seen = await bands.evaluateAll((all) =>
        all.map((band) => {
          const label = band.querySelector('.bx-bb-label')!;
          const short = label.scrollWidth <= label.clientWidth;
          label.textContent = 'Night maintenance of the shared shelves 1·1';
          const box = (at: string) => band.querySelector(at)!.getBoundingClientRect();
          const [name, badge, count] = [box('.bx-bb-label'), box('bx-badge'), box('.bx-bb-count')];
          const end = box('.bx-bb-head').right + 0.5;
          return {
            shortIsWhole: short,
            cut: label.scrollWidth > label.clientWidth,
            ellipsis: getComputedStyle(label).textOverflow,
            readable: name.width > 40,
            badgeAfterLabel: badge.left >= name.right - 1.5,
            badgeInside: badge.right <= end,
            countInside: count.right <= end,
          };
        }),
      );
      for (const band of seen)
        expect(band).toEqual({
          shortIsWhole: true,
          cut: true,
          ellipsis: 'ellipsis',
          readable: true,
          badgeAfterLabel: true,
          badgeInside: true,
          countInside: true,
        });
    });
