import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** F-033-T71 (for 𖣂 NERV:F-181-T45): four queues at 1440 px have bands of 232 px; at the least, 208 px, both numbers stay. */
for (const theme of LAYOUT_THEMES)
  test(`a waiting band in a narrow column says its steps while its hours have room, in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, theme, 'river-landing-board');
    const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-fit"]`);
    // The demo opens every card; a band that is open says its steps on its fold.
    await page
      .locator(`section[data-bx-theme="${theme}"] [data-stack-all]`)
      .evaluate((b: HTMLElement) => b.click());
    await expect(demo.locator('bx-batch-band [aria-pressed="true"]')).toHaveCount(0);
    for (const [width, says] of [
      [232, /^\d+ steps$/],
      [208, /^0\/\d+$/],
    ] as const) {
      const seen = await demo.evaluate((el, inline) => {
        // Those whose full count says steps: one with a single step keeps "0/1".
        const waiting = [...el.querySelectorAll<HTMLElement>('bx-batch-band')].filter((b) =>
          /steps$/.test(b.querySelector('.bx-bb-count > span')!.textContent!.trim()),
        );
        return waiting.map((band) => {
          band.style.inlineSize = `${inline}px`;
          const box = (at: string) => band.querySelector(at)!.getBoundingClientRect();
          const count = band.querySelector('.bx-bb-count')!;
          const long = count.querySelector('span')!;
          const label = band.querySelector('.bx-bb-label')!;
          return {
            says:
              getComputedStyle(long).display === 'none'
                ? getComputedStyle(count, '::before').content.replaceAll('"', '')
                : long.textContent!.trim(),
            hoursDrawn: box('.bx-bb-hours').top <= box('.bx-bb-count').top + 2,
            countInside: box('.bx-bb-count').right <= box('.bx-bb-meta').right + 0.5,
            labelWhole: label.scrollWidth <= label.clientWidth,
          };
        });
      }, width);
      expect(seen.length).toBeGreaterThan(0);
      for (const band of seen)
        expect(band, `${width} px`).toEqual({
          says: expect.stringMatching(says),
          hoursDrawn: true,
          countInside: true,
          labelWhole: true,
        });
    }
  });
