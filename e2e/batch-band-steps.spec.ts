import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** F-033-T71 (for 𖣂 NERV:F-181-T45): four queues at 1440 px have bands of 232 px, the least is 208 px. */
for (const theme of LAYOUT_THEMES)
  test(`a waiting band in a narrow column says its steps, whole, beside its whole label in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, theme, 'river-landing-board');
    const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="river-fit"]`);
    for (const width of [232, 208]) {
      const seen = await demo.evaluate((el, inline) => {
        const waiting = [...el.querySelectorAll('bx-batch-band')].filter(
          (b) => b.querySelector('bx-badge')?.textContent?.trim() === 'waiting',
        ) as HTMLElement[];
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
            countInside: box('.bx-bb-count').right <= box('.bx-bb-meta').right + 0.5,
            labelWhole: label.scrollWidth <= label.clientWidth,
          };
        });
      }, width);
      expect(seen.length).toBeGreaterThan(0);
      for (const band of seen)
        expect(band, `${width} px`).toEqual({
          says: expect.stringMatching(/^\d+ steps$/),
          countInside: true,
          labelWhole: true,
        });
    }
  });
