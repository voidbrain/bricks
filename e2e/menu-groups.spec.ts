import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { MODES, VARIANT_THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

const tokenColor = (at: Locator, name: string) =>
  at.evaluate((el, token) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${token})`;
    el.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);

test('F-094-T07: bx-menu headings, separators, danger colour and shadow token in every theme and mode, axe clean', async ({
  page,
}) => {
  await openTheme(page, 'variant', 'menu');
  const preview = page.locator('[data-testid="variant-preview"]');
  const plain = preview.getByTestId('menu-demo');
  const demo = preview.getByTestId('menu-groups-demo');

  for (const theme of VARIANT_THEMES) {
    for (const mode of MODES) {
      const at = `${theme}·${mode}`;
      await page.selectOption('#variant-theme', theme);
      await page.selectOption('#variant-mode', mode);
      await expect(preview).toHaveAttribute('data-bx-theme', theme);
      await expect(preview).toHaveAttribute('data-bx-mode', mode);

      // Without the new inputs or shadow token, the plain menu has no shadow, group, separator or danger item.
      await plain.getByRole('button', { name: 'Step actions' }).click();
      const plainMenu = plain.getByRole('menu');
      await expect(plainMenu).toBeVisible();
      expect(await plainMenu.evaluate((el) => getComputedStyle(el).boxShadow), at).toBe('none');
      await expect(plainMenu.getByRole('group')).toHaveCount(0);
      await expect(plainMenu.getByRole('separator')).toHaveCount(0);
      await expect(plainMenu.locator('[data-danger]')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(plainMenu).toBeHidden();

      // With headings, a separator, a danger item and --bx-menu-shadow.
      await demo.getByRole('button', { name: 'Layer actions' }).click();
      const menu = demo.getByRole('menu');
      await expect(menu).toBeVisible();
      await expect(menu.getByRole('group', { name: 'Arrange' })).toBeVisible();
      await expect(menu.getByRole('group', { name: 'Remove' })).toBeVisible();
      await expect(menu.getByRole('separator')).toHaveCount(1);
      await expect(menu.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();

      const danger = menu.getByRole('menuitem', { name: 'Delete layer' });
      expect(await danger.evaluate((el) => getComputedStyle(el).color), at).toBe(
        await tokenColor(demo, '--bx-danger'),
      );
      expect(await menu.evaluate((el) => getComputedStyle(el).boxShadow), at).not.toBe('none');

      // Axe clean open, and with the danger item focused (tinted hover/focus surface contrast included).
      await page.keyboard.press('End');
      await expect(danger).toBeFocused();
      const results = await new AxeBuilder({ page })
        .include('[data-testid="variant-preview"] [data-testid="menu-groups-demo"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        results.violations.map((v) => v.id),
        at,
      ).toEqual([]);

      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
    }
  }
});

test('F-094-T07: arrow keys skip headings and separators, point menu uses the shadow token, and 320 px fits without overflow', async ({
  page,
}) => {
  await openTheme(page, 'base', 'menu');
  const demo = page.locator('section[data-bx-theme="base"] [data-testid="menu-groups-demo"]');
  const opener = demo.getByRole('button', { name: 'Layer actions' });
  await opener.click();
  const menu = demo.getByRole('menu');
  await expect(menu.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Delete layer' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Duplicate' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(menu.getByRole('menuitem', { name: 'Delete layer' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(demo.getByTestId('menu-groups-chosen')).toHaveText('chosen: delete');

  // Opened at a point by right click: also uses --bx-menu-shadow.
  const area = demo.getByTestId('menu-groups-area');
  await area.scrollIntoViewIfNeeded();
  await area.click({ button: 'right' });
  await expect(menu).toBeVisible();
  expect(await menu.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();

  // At 320 px: anchored and point menus stay inside the viewport with no horizontal page overflow.
  await page.setViewportSize({ width: 320, height: 800 });
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  await expect(menu).toBeVisible();
  const box = (await menu.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const results = await new AxeBuilder({ page })
    .include('section[data-bx-theme="base"] [data-testid="menu-groups-demo"]')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();

  await area.scrollIntoViewIfNeeded();
  await area.click({ button: 'right' });
  await expect(menu).toBeVisible();
  const pointBox = (await menu.boundingBox())!;
  expect(pointBox.x).toBeGreaterThanOrEqual(0);
  expect(pointBox.x + pointBox.width).toBeLessThanOrEqual(320);
  expect(await menu.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});
