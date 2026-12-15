import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';

/** Axe on one sample only: section-wide runs are slow under load (B-036). */
async function axe(page: Page, selector: string): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(selector)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

test.describe('bx-nav-links in the app header (F-079-T01)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section.theme')).toHaveCount(THEMES.length);
  });

  test('a named navigation, the current link marked by aria-current and not by colour alone, keyboard reachable; axe in every theme', async ({
    page,
  }) => {
    for (const theme of THEMES) {
      expect(
        await axe(page, `section[data-bx-theme="${theme}"] [data-testid="nav-links"]`),
      ).toEqual([]);
    }
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="nav-links"]');
    const nav = demo.getByRole('navigation', { name: 'Sections (base)' });
    await expect(nav).toBeVisible();
    const trips = nav.getByRole('link', { name: 'Trips' });
    const spots = nav.getByRole('link', { name: 'Spots' });
    await expect(trips).toHaveAttribute('aria-current', 'page');
    await expect(spots).not.toHaveAttribute('aria-current', /.*/);

    // Not colour alone: the current link is bold with an underline bar the others lack.
    const look = (l: typeof trips) =>
      l.evaluate((a) => {
        const s = getComputedStyle(a);
        return {
          weight: Number(s.fontWeight),
          bar: parseFloat(s.borderBottomWidth),
          barColour: s.borderBottomColor,
        };
      });
    const on = await look(trips);
    const off = await look(spots);
    expect(on.weight).toBeGreaterThan(off.weight);
    expect(on.bar).toBeGreaterThan(0);
    expect(off.barColour).toBe('rgba(0, 0, 0, 0)');

    // Tab moves from link to link; Enter follows the focused one (the demo marks it current).
    await trips.focus();
    await page.keyboard.press('Tab');
    await expect(spots).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(spots).toHaveAttribute('aria-current', 'page');
    await expect(trips).not.toHaveAttribute('aria-current', /.*/);
  });

  test('the links wrap on a 320 px phone, never scrolling sideways', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const nav = page.locator('section[data-bx-theme="base"] [data-testid="nav-links"] nav');
    await nav.scrollIntoViewIfNeeded();
    const fits = await nav.evaluate((el) => el.scrollWidth <= el.clientWidth + 1);
    expect(fits).toBe(true);
    const box = await nav.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  });
});
