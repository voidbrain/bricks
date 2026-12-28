import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** Each bar as drawn: filled or not, all in the colour of the words they stand with. */
const look = (host: Element) => {
  const colour = getComputedStyle(host).color;
  const bars = [...host.querySelectorAll('rect')].map((r) => getComputedStyle(r));
  const box = host.getBoundingClientRect();
  return {
    filled: bars.map((b) => b.fill !== 'none'),
    oneColour: bars.every((b) => b.stroke === colour && (b.fill === 'none' || b.fill === colour)),
    small: box.width > 8 && box.width <= 16 && box.height > 6 && box.height <= 14,
  };
};

for (const theme of THEMES)
  test(`level bars on their own, the step card, the batch band and the pool chip (F-102-T01) in ${theme}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, theme, 'level-bars');
    const section = page.locator(`section.theme[data-bx-theme="${theme}"]`);
    const room = section.getByTestId('level-bars');
    const alone = room.getByTestId('level-alone').locator('bx-level-bars');
    await expect(alone).toHaveCount(3);
    for (const width of [1440, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const seen = [];
      for (const bars of await alone.all()) seen.push(await bars.evaluate(look));
      expect(seen).toEqual([
        { filled: [true, false, false], oneColour: true, small: true },
        { filled: [true, true, false], oneColour: true, small: true },
        { filled: [true, true, true], oneColour: true, small: true },
      ]);
      // Whole on each card, chip and band: inside what holds it, never over the words beside it.
      const placed = await room.locator('[data-place]').evaluateAll((all) =>
        all.map((place) => {
          const host = place.querySelector('bx-level-bars')!;
          const bars = host.getBoundingClientRect();
          const box = place.getBoundingClientRect();
          const over = [
            ...place.querySelectorAll('.bx-sc-id, .bx-sc-title, .bx-rv-chip-title, .bx-sc-cat'),
          ]
            // The full card's ID holds the marks, the bars among them.
            .filter((e) => {
              if (e.contains(host)) return false;
              const r = e.getBoundingClientRect();
              return (
                Math.min(r.right, bars.right) - Math.max(r.left, bars.left) > 0.5 &&
                Math.min(r.bottom, bars.bottom) - Math.max(r.top, bars.top) > 0.5
              );
            })
            .map((e) => e.className);
          const inside =
            bars.width > 8 &&
            bars.left >= box.left - 0.5 &&
            bars.right <= box.right + 0.5 &&
            bars.top >= box.top - 0.5 &&
            bars.bottom <= box.bottom + 0.5;
          return [place.getAttribute('data-place'), inside, over];
        }),
      );
      expect(placed, `${width} px`).toEqual(
        ['full', 'row', 'two lines', 'block', 'box', 'band', 'river'].map((p) => [p, true, []]),
      );
    }
    const axe = await new AxeBuilder({ page }).include('[data-testid="level-bars"]').analyze();
    expect(axe.violations).toEqual([]);
  });
