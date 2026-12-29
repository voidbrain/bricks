import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

const box = (el: Element) => {
  const { left, right, top, width } = el.getBoundingClientRect();
  return { left, right, top, width };
};

for (const mode of ['light', 'dark'])
  test(`the blueprint report and drawing pages: no empty cell in the title block, heading names without their number, a measure on its own patch; axe clean (F-053-T02) in ${mode}`, async ({
    page,
  }) => {
    await openTheme(page, 'blueprint', 'blueprint-pages');
    const section = page.locator('section.theme[data-bx-theme="blueprint"]');
    await section.evaluate((el, m) => el.setAttribute('data-bx-mode', m), mode);
    const report = section.getByTestId('blueprint-report');
    const block = report.locator('.bx-title-block');
    await expect(block).toBeVisible();

    for (const width of [1440, 700, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const outer = await block.evaluate(box);
      const rows = new Map<number, { left: number; right: number }[]>();
      for (const cell of await block.locator(':scope > div').all()) {
        const b = await cell.evaluate(box);
        rows.set(Math.round(b.top), [...(rows.get(Math.round(b.top)) ?? []), b]);
      }
      expect(rows.size).toBeGreaterThan(1);
      for (const row of rows.values()) {
        // Each row runs from edge to edge, with a hairline between cells: the ruling colour never shows as a slab.
        expect(row[0]!.left - outer.left, `${width} px`).toBeLessThan(4);
        expect(outer.right - row.at(-1)!.right, `${width} px`).toBeLessThan(4);
        for (let i = 1; i < row.length; i++)
          expect(row[i]!.left - row[i - 1]!.right, `${width} px`).toBeLessThan(3);
      }
    }

    // The number is drawn, and is not part of the heading's name.
    await expect(report.getByRole('heading', { name: 'Scope', exact: true })).toBeVisible();
    await expect(report.getByRole('heading', { name: 'Results', exact: true })).toBeVisible();

    // The dimension line is broken only behind its measure.
    const mark = section.locator('.bx-dimension').first();
    const patch = await mark.evaluate((el) => parseFloat(getComputedStyle(el, '::after').width));
    expect(patch).toBeGreaterThan(20);
    expect(patch).toBeLessThan(90);

    // A measure longer than its line stays on one line, between the two arrowheads (8 px each).
    const long = await mark.evaluate((el) => {
      const was = el.getAttribute('data-bx-measure')!;
      el.setAttribute('data-bx-measure', '120 mm between the two outer holes, '.repeat(12));
      const after = getComputedStyle(el, '::after');
      const now = {
        measure: parseFloat(after.width),
        element: el.clientWidth,
        height: parseFloat(after.height),
        line: parseFloat(after.lineHeight),
        wrap: after.whiteSpace,
      };
      el.setAttribute('data-bx-measure', was);
      return now;
    });
    expect(long.measure).toBeLessThan(long.element - 16);
    expect(long.height).toBe(long.line);
    expect(long.wrap).toBe('nowrap');

    // The ruling lines and the dimension marks keep 3:1 against the sheet.
    const ratios = await section.evaluate((el) => {
      const probe = document.createElement('span');
      el.append(probe);
      const lum = (token: string) => {
        probe.style.color = `var(${token})`;
        const [r, g, b] = getComputedStyle(probe)
          .color.match(/[\d.]+/g)!
          .slice(0, 3)
          .map((v) => {
            const x = Number(v) / 255;
            return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const ratio = (token: string) => {
        const [hi, lo] = [lum(token), lum('--bx-surface')].sort((p, q) => q - p);
        return (hi! + 0.05) / (lo! + 0.05);
      };
      const out = { line: ratio('--bx-border'), mark: ratio('--bx-text-muted') };
      probe.remove();
      return out;
    });
    expect(ratios.line, 'lines').toBeGreaterThanOrEqual(3);
    expect(ratios.mark, 'marks').toBeGreaterThanOrEqual(3);

    const results = await new AxeBuilder({ page })
      .include('section.theme[data-bx-theme="blueprint"] [data-testid="blueprint-report"]')
      .include('section.theme[data-bx-theme="blueprint"] [data-testid="blueprint-drawing"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
