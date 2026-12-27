import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/**
 * F-033-T69: with more queues than fit the river scrolls sideways. The head of the steps in no batch, with its Group by
 * and its Flow or List switch, stays in the width in view, and the side where more lies shows it.
 */
// With scrollbars that take room, as on most desktops.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

for (const theme of LAYOUT_THEMES)
  for (const width of [700, 1000])
    test(`the pool's head stays in view while the river scrolls sideways, in ${theme}, at ${width} px (F-033-T69) @one-theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      await openTheme(page, theme, 'river-live-size');
      const river = page.locator(
        `section[data-bx-theme="${theme}"] [data-testid="river-pool-lines"]`,
      );
      await river.evaluate((el, w) => {
        el.style.display = 'block';
        el.style.inlineSize = `${w}px`;
        // Wider least columns stand for more queues than fit.
        for (const token of ['--bx-river-column', '--bx-river-column-min'])
          el.style.setProperty(token, `${w * 0.7}px`);
      }, width);
      await river.scrollIntoViewIfNeeded();
      const look = () =>
        river.evaluate((el) => {
          const area = el.querySelector('.bx-rv-scroll')!;
          const view = area.getBoundingClientRect();
          const end = view.left + area.clientWidth;
          const parts = [...el.querySelectorAll('.bx-rv-pool-head > *, .bx-rv-views button')].map(
            (e) => e.getBoundingClientRect(),
          );
          return {
            inView:
              parts.length > 3 && parts.every((r) => r.left >= view.left - 1 && r.right <= end + 1),
            left: area.hasAttribute('data-more-left'),
            right: area.hasAttribute('data-more-right'),
            // Drawn, though the pointer is not over it: a hidden one is transparent.
            bar: !getComputedStyle(area).scrollbarColor.startsWith('rgba(0, 0, 0, 0)'),
          };
        });
      const over = await river.evaluate((el) => {
        const area = el.querySelector('.bx-rv-scroll')!;
        return area.scrollWidth - area.clientWidth;
      });
      expect(over).toBeGreaterThan(100);
      await expect.poll(look).toEqual({ inView: true, left: false, right: true, bar: true });
      const to = (left: number) =>
        river.evaluate((el, x) => el.querySelector('.bx-rv-scroll')!.scrollTo({ left: x }), left);
      await to(Math.round(over / 2));
      await expect.poll(look).toEqual({ inView: true, left: true, right: true, bar: true });
      await to(over);
      await expect.poll(look).toEqual({ inView: true, left: true, right: false, bar: true });
      const { violations } = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="river-pool-lines"]`)
        .analyze();
      expect(violations).toEqual([]);
    });

test('a river whose queues fit shows nothing at its sides (F-033-T69) @one-theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await openTheme(page, 'base', 'river-live-size');
  const area = page.locator(
    'section[data-bx-theme="base"] [data-testid="river-pool-lines"] .bx-rv-scroll',
  );
  await area.evaluate((el) => (el.style.maxBlockSize = '300px'));
  await area.scrollIntoViewIfNeeded();
  await expect(area).toBeVisible();
  expect(
    await area.evaluate((el) => (el as HTMLElement).offsetWidth - el.clientWidth),
  ).toBeGreaterThan(5);
  expect(await area.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  await expect(area).not.toHaveAttribute('data-more-left');
  await expect(area).not.toHaveAttribute('data-more-right');
});
