import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

/** F-033-T59 (owner 2026-12-23): "Stack all" removed every band's progress bar; the bar stays in both views. */
for (const width of [1440, 390])
  for (const mode of ['light', 'dark'])
    test(`Stack all keeps each band's thin bar under its head, in ${mode} at ${width} px (F-033-T59) @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await openTheme(page, 'simple', 'river-landing-board');
      const section = page.locator('section.theme[data-bx-theme="simple"]');
      await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
      const river = section.locator('[data-testid="river-fit"] bx-river');
      await river.scrollIntoViewIfNeeded();
      const all = section.locator('[data-stack-all]');
      /** Each band's bar: its place under the head, its size and how full it is. */
      const bars = () =>
        river.locator('bx-batch-band').evaluateAll((bands) =>
          bands.map((band) => {
            const meter = band.querySelector('bx-meter');
            if (!meter) return `${band.getAttribute('data-batch-id')}: no bar`;
            const head = band.querySelector('.bx-bb-head')!.getBoundingClientRect();
            const box = meter.getBoundingClientRect();
            const fill = meter.querySelector('.bx-meter-fill')!.getBoundingClientRect();
            return {
              id: band.getAttribute('data-batch-id'),
              under: Math.round(box.top - head.bottom),
              width: Math.round(box.width),
              height: Math.round(box.height),
              full: Math.round((fill.width / box.width) * 100),
              colour: getComputedStyle(meter.querySelector('.bx-meter-fill')!).backgroundColor,
            };
          }),
        );
      await expect(all).toHaveAttribute('aria-pressed', 'true');
      const stacked = await bars();
      await expect(river.locator('.bx-bb-stack').first()).toBeVisible();
      await expect(river.locator('.bx-bb-steps')).toHaveCount(0);
      const results = await new AxeBuilder({ page })
        .include('section.theme[data-bx-theme="simple"] [data-testid="river-fit"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
      await all.click();
      await expect(river.locator('.bx-bb-stack')).toHaveCount(0);
      const folded = await bars();
      expect(folded.length).toBeGreaterThan(0);
      expect(JSON.stringify(folded)).not.toContain('no bar');
      expect(stacked).toEqual(folded);
    });
