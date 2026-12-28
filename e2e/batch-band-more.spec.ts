import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** F-086-T01 (for 𖣂 NERV:F-238-T02): the second line under a band's note wraps whole, with its link, in English and Italian. */
for (const theme of LAYOUT_THEMES)
  test(`a band's second line wraps with no ellipsis and has its link, axe clean, at 390 and 1440 px in ${theme} (F-086-T01)`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'batch-band');
    const root = page.locator(`section[data-bx-theme="${theme}"]`);
    const box = root.locator('[data-testid="batch-bands-more"]');
    const lines = box.locator('.bx-bb-more');
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(lines).toHaveCount(2);
      const seen = await lines.evaluateAll((all) =>
        all.map((line) => {
          const link = line.querySelector('a, button')!.getBoundingClientRect();
          const own = line.getBoundingClientRect();
          const text = document.createRange();
          text.selectNodeContents(line.firstElementChild!);
          return {
            whole: line.scrollWidth <= line.clientWidth && line.scrollHeight <= line.clientHeight,
            wraps: new Set([...text.getClientRects()].map((r) => Math.round(r.top))).size > 1,
            linkInside: link.right <= own.right + 0.5 && link.bottom <= own.bottom + 0.5,
            target: link.height >= 24 && link.width >= 24,
          };
        }),
      );
      for (const line of seen) {
        expect(line, `${width} px`).toMatchObject({ whole: true, linkInside: true, target: true });
        if (width === 390) expect(line.wraps).toBe(true);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
      const results = await new AxeBuilder({ page })
        .include(`section[data-bx-theme="${theme}"] [data-testid="batch-bands-more"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        `${width} px`,
      ).toEqual([]);
    }
    await expect(
      box.getByRole('link', { name: 'Train #78 opens in a new tab', exact: true }),
    ).toHaveAttribute('target', '_blank');
    const open = box.getByRole('button', { name: 'Apri il treno', exact: true });
    await open.focus();
    await page.keyboard.press('Enter');
    await expect(root.locator('[data-testid="batch-events"]')).toHaveText('treno: q2-7');
  });
