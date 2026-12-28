import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

const DEMO = '[data-testid="usage-meters"]';

/** Axe on this sample only: section-wide runs are slow under load (B-036). */
async function axe(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(DEMO)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map((v) => v.id);
}

test.describe('bx-usage-meter (F-057-T02)', () => {
  test('says each state in a word and its tone, as a bar and as a ring; an unknown value is an empty meter', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'usage-meter');
    const demo = page.locator(DEMO);
    for (const suffix of ['', ', ring'])
      for (const [label, value, state, token] of [
        ['CPU', '42 %', 'ok', '--bx-ok'],
        ['Memory', '25.6 of 32 GB', 'high', '--bx-warn'],
        ['Disk', '465 of 500 GB', 'full', '--bx-danger'],
      ] as const) {
        const name = label + suffix;
        const tile = demo.getByRole('group', { name, exact: true });
        await expect(tile.locator('.bx-stat-value')).toHaveText(value);
        await expect(tile.locator('bx-badge')).toHaveText(state);
        const meter = tile.getByRole('meter', { name, exact: true });
        await expect(meter).toHaveAttribute('aria-valuetext', `${value}, ${state}`);
        const drawn = await meter.evaluate((el, prop) => {
          const probe = document.createElement('span');
          probe.style.color = `var(${prop})`;
          el.append(probe);
          const tone = getComputedStyle(probe).color;
          probe.remove();
          const arc = el.querySelector('.bx-ring-meter-arc');
          const bar = el.querySelector('.bx-meter-fill');
          return {
            tone,
            fill: arc ? getComputedStyle(arc).stroke : getComputedStyle(bar!).backgroundColor,
          };
        }, token);
        expect(drawn.fill, name).toBe(drawn.tone);
      }

    const bar = demo.getByRole('group', { name: 'GPU', exact: true });
    await expect(bar.locator('.bx-stat-value')).toHaveText('not available');
    await expect(bar.locator('bx-badge')).toHaveCount(0);
    expect((await bar.locator('.bx-meter-fill').boundingBox())?.width ?? 0).toBe(0);
    const ring = demo.getByRole('group', { name: 'GPU, ring', exact: true });
    await expect(ring.locator('.bx-stat-value')).toHaveText('not available');
    await expect(ring.locator('.bx-ring-meter-arc')).toHaveCount(0);
  });

  test('draws the trend under the bar and beside the ring', async ({ page }) => {
    await openTheme(page, 'base', 'usage-meter');
    const demo = page.locator(DEMO);
    const boxes = async (name: string) => {
      const tile = demo.getByRole('group', { name, exact: true });
      const trend = tile.getByRole('img', { name: `${name}, recent`, exact: true });
      return {
        meter: (await tile.getByRole('meter').boundingBox())!,
        trend: (await trend.boundingBox())!,
      };
    };
    const bar = await boxes('CPU');
    expect(bar.trend.y).toBeGreaterThanOrEqual(bar.meter.y + bar.meter.height);
    expect(Math.abs(bar.trend.width - bar.meter.width)).toBeLessThanOrEqual(1);
    const ring = await boxes('CPU, ring');
    expect(ring.trend.x).toBeGreaterThanOrEqual(ring.meter.x + ring.meter.width);
    expect(ring.trend.width).toBeGreaterThan(40);
  });

  for (const theme of THEMES)
    test(`axe passes in ${theme}, light and dark`, async ({ page }) => {
      await openTheme(page, 'variant', 'usage-meter');
      await page.selectOption('#variant-theme', theme);
      for (const mode of ['light', 'dark']) {
        await page.selectOption('#variant-mode', mode);
        await expect(page.locator(DEMO).getByRole('meter')).toHaveCount(8);
        expect(await axe(page), `${theme} ${mode}`).toEqual([]);
      }
    });

  test('fits a 320 px phone', async ({ page }) => {
    await openTheme(page, 'base', 'usage-meter');
    await page.setViewportSize({ width: 320, height: 800 });
    const demo = page.locator(DEMO);
    await expect(demo).toBeVisible();
    expect(await demo.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  });
});
