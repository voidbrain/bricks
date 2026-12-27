import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

test("B-095: the board card's toolbar is one tab stop, moved in by ArrowRight, ArrowLeft, Home and End", async ({
  page,
}) => {
  await openTheme(page, 'base');
  const toolbar = page
    .locator('bx-board-card')
    .filter({ hasText: 'Map of parts' })
    .getByRole('toolbar', { name: 'Map of parts (base)' });
  const button = (name: string) => toolbar.getByRole('button', { name, exact: true });
  await button('Add box').focus();
  await page.keyboard.press('ArrowRight');
  await expect(button('Add note')).toBeFocused();
  await page.keyboard.press('End');
  await expect(button('Reset view')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(button('Add box')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(button('Reset view')).toBeFocused();
  await expect(toolbar.locator('button[tabindex="0"]')).toHaveCount(1);
});
