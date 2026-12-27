import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { MODES, THEMES, VARIANT_THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

const token = (at: Locator, name: string) =>
  at.evaluate((el, prop) => {
    const probe = document.createElement('span');
    el.append(probe);
    probe.style.color = `var(${prop})`;
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  }, name);

test('F-094-T05: bx-range shows its label and value, uses theme tokens, keeps a 24 px target and visible focus, updates live and on commit, and passes axe in every theme', async ({
  page,
}) => {
  for (const theme of THEMES) {
    await openTheme(page, theme, 'range,mock-compare');
    const scope = `section[data-bx-theme="${theme}"] [data-testid="range-demo"]`;
    const demo = page.locator(scope);
    const slider = demo.getByRole('slider', { name: 'Throttle limit' });
    await expect(slider).toBeVisible();
    await expect(slider).toHaveAttribute('aria-valuetext', '75 %');
    await expect(demo.locator('bx-range .bx-range-value').first()).toHaveText('75 %');

    const box = (await slider.boundingBox())!;
    expect(box.height, theme).toBeGreaterThanOrEqual(24);
    const accent = await slider.evaluate((el) => getComputedStyle(el).accentColor);
    expect(accent, theme).toBe(await token(demo, '--bx-accent'));

    await slider.focus();
    await page.keyboard.press('ArrowRight');
    const outline = await slider.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline, theme).not.toBe('none');
    await expect(slider).toHaveAttribute('aria-valuetext', '80 %');
    await expect(demo.getByTestId('range-values')).toHaveText('live 80 % · committed 80 %');

    const results = await new AxeBuilder({ page })
      .include(scope)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(
      results.violations.map((v) => v.id),
      theme,
    ).toEqual([]);
  }
});

test('F-094-T05: bx-range passes axe in every theme and mode and fits 320 px without overflow', async ({
  page,
}) => {
  await openTheme(page, 'variant', 'range,mock-compare');
  const preview = page.locator('[data-testid="variant-preview"]');
  const scope = '[data-testid="variant-preview"] [data-testid="range-demo"]';
  await expect(page.locator(scope)).toBeVisible();

  for (const theme of VARIANT_THEMES) {
    for (const mode of MODES) {
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);
      const results = await new AxeBuilder({ page })
        .include(scope)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        `${theme}·${mode}`,
      ).toEqual([]);
    }
  }

  await openTheme(page, 'base', 'range,mock-compare');
  await page.setViewportSize({ width: 320, height: 800 });
  const demo = page.locator('[data-testid="range-demo"]').first();
  await expect(demo).toBeVisible();
  const overflow = await demo.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('F-094-T05: bx-mock-compare uses bx-range for its fade slider', async ({ page }) => {
  await openTheme(page, 'base', 'range,mock-compare');
  const compare = page.locator('[data-testid="mock-compare"]');
  await compare.getByRole('button', { name: 'Over' }).click();
  const slider = compare.locator('bx-range').getByRole('slider', { name: 'Screenshot' });
  await expect(slider).toBeVisible();
  await expect(slider).toHaveAttribute('aria-valuetext', '50 %');
  const box = (await slider.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(24);
});
