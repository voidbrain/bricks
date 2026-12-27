import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

/**
 * B-106-T06: with more queues than fit the river scrolls sideways anyway, so its gaps keep room for three dependency
 * lines (46 px); where the queues fit, they are as before.
 */
for (const queues of [4, 5, 6])
  test(`${queues} queues in 1060 px: the gaps ${queues > 4 ? 'keep room for three lines, and the river scrolls' : 'stay as they were, and nothing scrolls'} (B-106-T06) @one-theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await openTheme(page, 'base');
    const section = page.locator('section[data-bx-theme="base"]');
    const river = section.locator('[data-testid="river-many-queues"]');
    await section.locator(`[data-many-queues="${queues}"]`).click();
    await river.evaluate((el) => {
      el.style.display = 'block';
      el.style.inlineSize = '1060px';
    });
    await river.scrollIntoViewIfNeeded();
    const look = () =>
      river.evaluate((el) => {
        const heads = [...el.querySelectorAll('.bx-rv-head')].map((h) => h.getBoundingClientRect());
        const area = el.querySelector('.bx-rv-scroll')!;
        return {
          gaps: [...new Set(heads.slice(1).map((h, i) => Math.round(h.left - heads[i]!.right)))],
          columns: heads.length,
          scrolls: area.scrollWidth > area.clientWidth + 1,
          lines: el.querySelectorAll('.bx-rv-need').length,
        };
      });
    await expect.poll(look).toEqual({
      gaps: [queues > 4 ? 46 : 36],
      columns: queues,
      scrolls: queues > 4,
      // One line from each queue to the next.
      lines: queues - 1,
    });
  });
