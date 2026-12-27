import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

// F-054-T06: one test per theme, on that theme's page alone (B-084-T02).
test.describe('board arrow colours (F-054-T06)', () => {
  for (const theme of THEMES)
    test(`arrows coloured by kind, said in a legend and in the list, set by keyboard, 3:1 on the board; axe in ${theme} at 1440 and 390 px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTheme(page, theme, 'surfaces');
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

// F-054-T07, T08: one test per theme, on that theme's page alone.
test.describe('the diagram look (F-054-T07, F-054-T08)', () => {
  for (const theme of THEMES)
    test(`right-angle arrows drawn apart, routed again on a drop; the whole board fits at 1440 px, readable and panned at 390 px; axe in ${theme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTheme(page, theme, 'surfaces');
      const card = page
        .locator(`section[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ hasText: 'Diagram of parts' });
      await card.scrollIntoViewIfNeeded();
      await card.evaluate((el) => {
        el.setAttribute('data-sample', 'diagram');
        // The catalogue's grid gives a sample one column: here it takes the page's width, as in a host.
        el.closest<HTMLElement>('.grid > div')!.style.gridColumn = '1 / -1';
      });
      const board = card.locator('svg.bx-board-card-board');
      await expect(card.locator('path[data-link-id]')).toHaveCount(19);
      const read = () =>
        board.evaluate((el) => {
          const svg = el as SVGSVGElement;
          const box = svg.getBoundingClientRect();
          const scale = svg.getScreenCTM()!.a;
          const view = svg.viewBox.baseVal;
          const overlaps = (a: DOMRect, b: DOMRect) =>
            a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          const title = svg.querySelector('.bx-board-card-group text')!.getBoundingClientRect();
          // Points along each arrow, on screen: none on the group's title.
          const onTitle = [...svg.querySelectorAll<SVGPathElement>('path[data-link-id]')].filter(
            (p) => {
              const m = p.getScreenCTM()!;
              for (let at = 0; at < p.getTotalLength(); at += 4) {
                const q = p.getPointAtLength(at).matrixTransform(m);
                if (overlaps(title, new DOMRect(q.x - 4, q.y - 4, 8, 8))) return true;
              }
              return false;
            },
          ).length;
          const names = [...svg.querySelectorAll('.bx-board-card-project strong')].map((s) => {
            const text = s.closest('.bx-board-card-text')!;
            return {
              size: parseFloat(getComputedStyle(s).fontSize) * scale,
              cut: text.scrollHeight > text.clientHeight || text.scrollWidth > text.clientWidth,
            };
          });
          return {
            scale,
            whole: view.width * scale <= box.width + 1 && view.height * scale <= box.height + 1,
            onTitle,
            smallest: Math.min(...names.map((n) => n.size)),
            cut: names.filter((n) => n.cut).length,
          };
        });
      const wide = await read();
      expect(wide.whole).toBe(true);
      expect(wide.onTitle).toBe(0);
      expect(wide.smallest).toBeGreaterThanOrEqual(11);
      expect(wide.cut).toBe(0);
      // The legend's sample has an arrow head in the arrow's colour.
      const sample = await card
        .locator('.bx-board-card-swatch')
        .first()
        .evaluate((el) => {
          const head = getComputedStyle(el, '::after');
          return [
            head.borderInlineStartColor,
            head.borderInlineStartWidth,
            getComputedStyle(el).color,
          ];
        });
      expect(sample).toEqual([sample[2], '8px', sample[2]]);

      const axe = async (width: number) => {
        const results = await new AxeBuilder({ page })
          .include(`section[data-bx-theme="${theme}"] bx-board-card[data-sample="diagram"]`)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(
          results.violations.map((v) => v.id),
          `${width} px`,
        ).toEqual([]);
      };
      await axe(1440);

      // A dragged card: its arrows wait, then meet it where it was dropped.
      const maps = card.locator('[data-board-id="atlas"]');
      const arrow = card.locator('path[data-link-id="d4"]');
      const before = await arrow.getAttribute('d');
      await maps.scrollIntoViewIfNeeded();
      const at = (await maps.locator('rect').boundingBox())!;
      await page.mouse.move(at.x + 10, at.y + 10);
      await page.mouse.down();
      await page.mouse.move(at.x + 10, at.y + 50 * wide.scale + 10, { steps: 3 });
      expect(await arrow.getAttribute('d')).toBe(before);
      await page.mouse.up();
      await expect(arrow).not.toHaveAttribute('d', before!);
      const top = Number(await maps.locator('rect').getAttribute('y'));
      expect(await arrow.getAttribute('d')).toMatch(new RegExp(` ${top}$`));

      // A phone shows the top middle at a size that can be read, and pans with the finger.
      await page.setViewportSize({ width: 390, height: 844 });
      await board.scrollIntoViewIfNeeded();
      const narrow = await read();
      expect(narrow.scale).toBeGreaterThanOrEqual(0.69);
      expect(narrow.smallest).toBeGreaterThanOrEqual(11);
      // There is page beside the board for a finger to scroll by.
      const frame = (await card.locator('.bx-board-card-frame').boundingBox())!;
      expect(frame.height).toBeLessThanOrEqual(844 * 0.6 + 1);
      // It opens at the top: the first card is whole.
      const first = await board.evaluate((el) =>
        Math.min(
          ...[...el.querySelectorAll('[data-board-id] rect')].map(
            (r) => r.getBoundingClientRect().y,
          ),
        ),
      );
      expect(first).toBeGreaterThanOrEqual(frame.y);
      const law = (await card.locator('[data-board-id="law"] rect').boundingBox())!;
      expect(Math.abs(law.x + law.width / 2 - (frame.x + frame.width / 2))).toBeLessThan(2);
      const left = () => board.evaluate((el) => (el as SVGSVGElement).viewBox.baseVal.x);
      const was = await left();
      const b = frame;
      await page.mouse.move(b.x + 20, b.y + 8);
      await page.mouse.down();
      await page.mouse.move(b.x + 90, b.y + 8, { steps: 3 });
      await page.mouse.up();
      expect(Math.abs(was - (await left()) - 70 / narrow.scale)).toBeLessThan(2);
      await axe(390);
    });
});
