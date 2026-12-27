import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { MODES, THEMES, VARIANT_THEMES } from '../projects/bricks/themes/themes';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** Border-box width and height of an element, rounded to whole CSS pixels. */
const sizeOf = async (locator: Locator) => {
  const box = (await locator.boundingBox())!;
  return { width: Math.round(box.width), height: Math.round(box.height) };
};

/** Asserts that sm input, select and button share one height >= 24 px and the checkbox row is >= 24x24 px. */
async function expectCompactSizes(sample: Locator, context: string) {
  const row = sample.getByTestId('compact-row');
  const input = await sizeOf(row.locator('bx-input input'));
  const select = await sizeOf(row.locator('bx-select select'));
  const button = await sizeOf(row.locator('bx-button button'));
  const checkbox = await sizeOf(row.locator('bx-checkbox label.bx-checkbox').first());

  expect(button.height, `${context}: sm button height`).toBeGreaterThanOrEqual(24);
  expect(button.width, `${context}: sm button width`).toBeGreaterThanOrEqual(24);
  expect(input.height, `${context}: sm input matches sm button`).toBe(button.height);
  expect(input.width, `${context}: sm input width`).toBeGreaterThanOrEqual(24);
  expect(select.height, `${context}: sm select matches sm button`).toBe(button.height);
  expect(select.width, `${context}: sm select width`).toBeGreaterThanOrEqual(24);
  expect(checkbox.height, `${context}: sm checkbox row height`).toBeGreaterThanOrEqual(24);
  expect(checkbox.width, `${context}: sm checkbox row width`).toBeGreaterThanOrEqual(24);
  return button.height;
}

test('F-094-T03: sm input, select and button share one height, checkbox row is >= 24 px, bx-form-field works, axe clean in every theme', async ({
  page,
}) => {
  for (const theme of THEMES) {
    await openTheme(page, theme, 'date-time-and-checkbox,input-and-select');
    const section = page.locator(`section[data-bx-theme="${theme}"]`);
    const sample = section.getByTestId('compact-controls');
    await expect(sample).toBeVisible();

    const smHeight = await expectCompactSizes(sample, theme);

    // Default (md) controls stay taller than sm.
    const mdInput = await sizeOf(section.locator('bx-input input').first());
    expect(mdInput.height, `${theme}: md input stays taller than sm`).toBeGreaterThan(smHeight);

    // Clicking the compact checkbox row toggles it, and Space toggles it back.
    const row = sample.getByTestId('compact-row');
    const firstCheckbox = row.locator('bx-checkbox').first();
    const firstLabel = firstCheckbox.locator('label.bx-checkbox');
    const firstBox = firstCheckbox.locator('input[type="checkbox"]');
    await expect(firstBox).not.toBeChecked();
    await firstLabel.click();
    await expect(firstBox).toBeChecked();
    await firstBox.focus();
    await page.keyboard.press('Space');
    await expect(firstBox).not.toBeChecked();

    // Compact fields inside bx-form-field keep sm height and wire hint, error and required.
    const fields = sample.getByTestId('compact-form-fields');
    const [hintInput, errorInput] = [
      fields.locator('bx-input input').nth(0),
      fields.locator('bx-input input').nth(1),
    ];
    const hintSelect = fields.locator('bx-select select').first();
    expect((await sizeOf(hintInput)).height, `${theme}: form-field sm input`).toBe(smHeight);
    expect((await sizeOf(errorInput)).height, `${theme}: form-field error input`).toBe(smHeight);
    expect((await sizeOf(hintSelect)).height, `${theme}: form-field sm select`).toBe(smHeight);
    await expect(hintInput).toHaveAttribute('aria-describedby', /bx-form-field-\d+-hint/);
    await expect(errorInput).toHaveAttribute('aria-invalid', 'true');
    await expect(errorInput).toHaveAttribute('aria-required', 'true');
    await expect(errorInput).toHaveAttribute(
      'aria-describedby',
      /bx-form-field-\d+-hint bx-form-field-\d+-error/,
    );
    await expect(fields.getByRole('alert')).toContainText('Enter a number between 1 and 65535.');
    await expect(hintSelect).toHaveAttribute('aria-describedby', /bx-form-field-\d+-hint/);

    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="compact-controls"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      theme,
    ).toEqual([]);
  }
});

test('F-094-T03: compact controls pass axe and keep aligned heights in every theme and mode', async ({
  page,
}) => {
  await openTheme(page, 'variant', 'date-time-and-checkbox,input-and-select');
  const preview = page.locator('[data-testid="variant-preview"]');
  const sample = preview.getByTestId('compact-controls');
  await expect(sample).toBeVisible();

  for (const theme of VARIANT_THEMES) {
    for (const mode of MODES) {
      const at = `${theme}·${mode}`;
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);
      await preview.evaluate((el) =>
        Promise.all(
          el
            .getAnimations({ subtree: true })
            .filter((a) => a instanceof CSSTransition)
            .map((a) => a.finished.catch(() => undefined)),
        ),
      );

      await expectCompactSizes(sample, at);
      const results = await new AxeBuilder({ page })
        .include('[data-testid="variant-preview"] [data-testid="compact-controls"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        at,
      ).toEqual([]);
    }
  }
});

test('F-094-T03: compact controls fit 320 px with aligned heights and axe clean across layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const theme of LAYOUT_THEMES) {
    await openTheme(page, theme, 'date-time-and-checkbox,input-and-select');
    const sample = page.locator(
      `section[data-bx-theme="${theme}"] [data-testid="compact-controls"]`,
    );
    await expect(sample).toBeVisible();

    await expectCompactSizes(sample, `${theme} 320px`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${theme} 320px overflow`).toBeLessThanOrEqual(0);

    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] [data-testid="compact-controls"]`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      `${theme} 320px`,
    ).toEqual([]);
  }
});

test('F-094-T03: sm input, select, button and checkbox follow --bx-control-height-sm', async ({
  page,
}) => {
  await openTheme(page, 'base', 'date-time-and-checkbox,input-and-select');
  const sample = page.locator('section[data-bx-theme="base"] [data-testid="compact-controls"]');
  await expect(sample).toBeVisible();
  await sample.evaluate((el) =>
    (el as HTMLElement).style.setProperty('--bx-control-height-sm', '28px'),
  );
  const height = await expectCompactSizes(sample, 'custom --bx-control-height-sm');
  expect(height).toBe(28);
  const checkbox = await sizeOf(
    sample.getByTestId('compact-row').locator('bx-checkbox label.bx-checkbox').first(),
  );
  expect(checkbox.height).toBeGreaterThanOrEqual(28);
});
