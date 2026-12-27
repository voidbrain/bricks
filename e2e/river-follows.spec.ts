import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** F-033-T66 (owner of NERV, 2026-12-26, on two batches of one queue): "why 292 and 293 so tight?" */
for (const [theme, width] of [...THEMES.map((t) => [t, 1440] as const), ['base', 390] as const])
  for (const mode of ['light', 'dark'])
    test(`two batches of one queue that follow each other keep the river's gap in ${theme}, ${mode}, at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTheme(page, theme, 'river-queue-status');
      await page
        .locator(`section[data-bx-theme="${theme}"]`)
        .evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      const river = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-follows"]`);
      await river.scrollIntoViewIfNeeded();
      await expect(river.locator('[data-batch-id="quiet-f1-5"]')).toBeVisible();
      await page.waitForTimeout(300);
      const seen = await river.evaluate((el) => {
        const box = (id: string) =>
          el.querySelector(`[data-batch-id="quiet-${id}"] .bx-bb-frame`)!.getBoundingClientRect();
        const probe = document.createElement('i');
        probe.style.cssText = 'position:absolute;block-size:var(--bx-river-gap)';
        el.append(probe);
        const gap = probe.getBoundingClientRect().height;
        probe.remove();
        const between = (a: string, b: string) => box(b).top - box(a).bottom;
        return {
          gap,
          sameDay: between('f1-2', 'f1-3'),
          nextDay: between('f1-4', 'f1-5'),
        };
      });
      expect(seen.gap).toBeGreaterThan(20);
      expect(seen.sameDay).toBeGreaterThanOrEqual(seen.gap - 1);
      expect(seen.nextDay).toBeGreaterThanOrEqual(seen.gap - 1);
      if (process.env['BRICKS_SHOTS'])
        await river.screenshot({
          path: `${process.env['BRICKS_SHOTS']}/${theme}-${mode}-${width}.png`,
        });
      const axe = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-follows"]`)
        .analyze();
      expect(axe.violations).toEqual([]);
    });
