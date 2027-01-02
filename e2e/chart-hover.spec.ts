import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test.describe('charts under the pointer', () => {
  test('hovering or focusing a datum in any chart does not shift the legend or content below (B-008-T01)', async ({
    page,
  }) => {
    await openTheme(page, 'eva', 'charts');
    const eva = page.locator('section[data-bx-theme="eva"]');
    const charts = [
      { name: 'bar', loc: eva.locator('bx-bar-chart').first(), datum: 'g.bx-chart-datum' },
      {
        name: 'stacked-bar',
        loc: eva.locator('bx-stacked-bar-chart').first(),
        datum: 'g.bx-chart-datum',
      },
      { name: 'donut', loc: eva.locator('bx-donut-chart').first(), datum: 'g.bx-chart-datum' },
      { name: 'line', loc: eva.locator('bx-line-chart').first(), datum: 'g.bx-chart-datum' },
      {
        name: 'sunburst',
        loc: eva.locator('bx-sunburst-chart').first(),
        datum: 'g.bx-chart-datum',
      },
    ];
    for (const c of charts) {
      const measure = () =>
        c.loc.evaluate((chart) => {
          const disc = chart.querySelector('bx-disclosure')!;
          const cr = chart.getBoundingClientRect();
          const dr = disc.getBoundingClientRect();
          return {
            offsetTop: Math.round((dr.top - cr.top) * 10) / 10,
            height: Math.round(cr.height * 10) / 10,
          };
        });
      // Drawn in its own width first: until it is measured a chart stands in 800 px, and is taller.
      await expect
        .poll(() =>
          c.loc.evaluate((chart) => {
            const svg = chart.querySelector<SVGSVGElement>('svg.bx-chart-svg')!;
            const own = svg.viewBox.baseVal.width;
            return chart.matches('bx-donut-chart, bx-sunburst-chart') || own === svg.clientWidth;
          }),
        )
        .toBe(true);
      const before = await measure();
      await c.loc.locator(c.datum).first().focus();
      await expect(c.loc.locator('.bx-chart-frame-readout')).not.toHaveText('');
      const after = await measure();
      expect(after.offsetTop, `${c.name} disclosure offset`).toBe(before.offsetTop);
      expect(after.height, `${c.name} chart height`).toBe(before.height);
      await c.loc.locator(c.datum).first().blur();
    }
  });
});
