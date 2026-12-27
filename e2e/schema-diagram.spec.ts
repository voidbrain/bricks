import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

for (const theme of LAYOUT_THEMES)
  test(`F-006-T34: a schema's tables and keys are drawn, named on focus and picked by keyboard, axe clean in theme ${theme}`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'schema-diagram');
    const at = `section[data-bx-theme="${theme}"] [data-testid="schema-diagram"]`;
    const demo = page.locator(at);
    const head = demo.locator('button.bx-sd-head').first();
    const name = (await head.textContent())!.trim();
    const picked = page.locator(`section[data-bx-theme="${theme}"] [data-testid="schema-picked"]`);
    for (const key of ['Enter', 'Space']) {
      await demo.locator('button.bx-sd-head').nth(1).click();
      await head.press(key);
      await expect(picked).toHaveText(`picked: ${name}`);
    }

    // A line starts at its column's row and ends at the row it refers to, whatever the theme's borders are.
    const column = demo.locator('.bx-sd-col-fk').first();
    await column.focus();
    const line = demo.locator('.bx-sd-line-active');
    await expect(line).toHaveCount(1);
    await expect(demo.locator('.bx-sd-readout')).toContainText('→');
    const off = await column.evaluate((li, id) => {
      const stage = li.closest('.bx-sd-stage')!.getBoundingClientRect();
      const row = li.getBoundingClientRect();
      const [, y] = document
        .querySelector(`${id} .bx-sd-line-active`)!
        .getAttribute('d')!
        .match(/^M [\d.]+ ([\d.]+)/)!;
      return Math.abs(stage.top + Number(y) - (row.top + row.height / 2));
    }, at);
    expect(off).toBeLessThan(3);

    const axe = async () =>
      (
        await new AxeBuilder({ page })
          .include(at)
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations.map((v) => v.id);
    expect(await axe()).toEqual([]);
    await column.blur();
    expect(await axe()).toEqual([]);

    await page.setViewportSize({ width: 390, height: 800 });
    const frame = demo.locator('.bx-sd-scroll');
    expect((await frame.boundingBox())!.width).toBeLessThanOrEqual(390);
    expect(await frame.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  });
