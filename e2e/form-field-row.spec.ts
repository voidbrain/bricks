import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test('F-003-T11: a long Italian label that wraps keeps the controls of the row aligned at the bottom', async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await openTheme(page, 'base', 'form-field');
    const row = page.locator('section[data-bx-theme="base"] [data-testid="form-fields-wrapping"]');
    const long = await row.locator('.bx-form-field-text').first().boundingBox();
    const short = await row.locator('.bx-form-field-text').nth(1).boundingBox();
    // The long label wraps onto more lines than the short one.
    expect(long!.height, `wrapped at ${width}`).toBeGreaterThan(short!.height * 1.5);
    const input = await row.getByRole('textbox').boundingBox();
    const select = await row.getByRole('combobox').boundingBox();
    expect(select!.height, `height at ${width}`).toBe(input!.height);
    expect(select!.y + select!.height, `bottoms at ${width}`).toBeCloseTo(
      input!.y + input!.height,
      0,
    );
    const results = await new AxeBuilder({ page })
      .include('section[data-bx-theme="base"] [data-testid="form-fields-wrapping"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  }
});
