import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';

// F-054-T06: one test per theme, on that theme's page alone (B-084-T02).
test.describe('board arrow colours (F-054-T06)', () => {
  for (const theme of THEMES)
    test(`arrows coloured by kind, said in a legend and in the list, set by keyboard, 3:1 on the board; axe in ${theme} at 1440 and 390 px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/?theme=${theme}`);
      const selector = `section[data-bx-theme="${theme}"] bx-board-card[data-sample="Map of parts"]`;
      const card = page
        .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ hasText: 'Map of parts' });
      await card.scrollIntoViewIfNeeded();
      await card.evaluate((el) => el.setAttribute('data-sample', 'Map of parts'));
      const legend = card.getByRole('list', { name: 'Legend' });
      await expect(legend.getByRole('listitem')).toHaveText([
        'Rules for each part',
        'Shared screens (dashed: planned)',
        'Runs each part',
      ]);
      const arrow = card.locator('line[data-link-id="garden-notes"]');

      await card.locator('summary').focus();
      await page.keyboard.press('Enter');
      // Every colour of the closed list, in light and dark: the line and its head in one colour, 3:1 or more on the
      // board (WCAG 1.4.11), and no two colours near each other (OKLab distance; the closest pair is 0.073).
      const section = page.locator(`section[data-bx-theme="${theme}"]`);
      const own = await section.getAttribute('data-bx-mode');
      const names = await card
        .locator('[data-link-row="garden-notes"] [data-field="color"] option')
        .evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value).filter(Boolean));
      expect(names).toHaveLength(11);
      const seen: Record<string, { name: string; lab: number[] }[]> = { light: [], dark: [] };
      for (const name of names) {
        await card
          .locator('[data-link-row="garden-notes"] [data-field="color"]')
          .selectOption(name);
        await expect(arrow).toHaveAttribute('data-color', name);
        for (const mode of ['light', 'dark']) {
          await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
          const read = await arrow.evaluate((el) => {
            const board = el.closest('svg')!;
            const head = board.querySelector(
              el.getAttribute('marker-end')!.slice(4, -1) + ' path',
            )!;
            const ctx = document.createElement('canvas').getContext('2d')!;
            const linear = (c: string) => {
              ctx.fillStyle = c;
              ctx.fillRect(0, 0, 1, 1);
              return [...ctx.getImageData(0, 0, 1, 1).data]
                .slice(0, 3)
                .map((v) => v / 255)
                .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [
                number,
                number,
                number,
              ];
            };
            const light = ([r, g, b]: number[]) => 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
            const stroke = getComputedStyle(el).stroke;
            const [r, g, b] = linear(stroke);
            const [hi, lo] = [
              light([r, g, b]),
              light(linear(getComputedStyle(board).backgroundColor)),
            ].sort((x, y) => y - x);
            const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b);
            const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
            const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
            return {
              stroke,
              head: getComputedStyle(head).fill,
              ratio: (hi! + 0.05) / (lo! + 0.05),
              lab: [
                0.2105 * l + 0.7936 * m - 0.0041 * s,
                1.978 * l - 2.4286 * m + 0.4506 * s,
                0.0259 * l + 0.7828 * m - 0.8087 * s,
              ],
            };
          });
          expect(read.head, `${name}, ${mode}`).toBe(read.stroke);
          expect(read.ratio, `${name}, ${mode}`).toBeGreaterThanOrEqual(3);
          for (const other of seen[mode]!)
            expect(
              Math.hypot(...read.lab.map((v, n) => v - other.lab[n]!)),
              `${name} and ${other.name}, ${mode}`,
            ).toBeGreaterThan(0.07);
          seen[mode]!.push({ name, lab: read.lab });
        }
      }
      await section.evaluate(
        (el, m) => (m ? el.setAttribute('data-bx-mode', m) : el.removeAttribute('data-bx-mode')),
        own,
      );

      // By keyboard: a colour gets its meaning, and the list says it.
      const meaning = card.getByRole('textbox', { name: 'strong means' });
      await meaning.focus();
      await page.keyboard.type('Leaves notes');
      await page.keyboard.press('Tab');
      await expect(legend.getByRole('listitem')).toHaveCount(4);
      await expect(
        card.getByRole('group', { name: 'Garden → Notes, solid, Leaves notes' }),
      ).toBeVisible();

      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const fits = await card.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return [...el.querySelectorAll('.bx-board-card-legend li, [data-link-row], input')].every(
            (r) => r.getBoundingClientRect().right <= box.right + 1,
          );
        });
        expect(fits, `${width} px`).toBe(true);
        const results = await new AxeBuilder({ page })
          .include(selector)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          `${width} px`,
        ).toEqual([]);
      }
    });
});
