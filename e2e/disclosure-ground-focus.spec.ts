import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

// F-006-T32: the focus ring stays visible on the ground an open row is given by --bx-disclosure-open-bg.
for (const theme of THEMES)
  test(`the focus ring shows on an open row's ground in the ${theme} theme`, async ({ page }) => {
    await openTheme(page, theme, 'disclosure');
    const section = page.locator(`section.theme[data-bx-theme="${theme}"]`);
    const summary = section.locator('[data-testid="disclosure-ground"] summary');
    await expect(summary).toHaveCSS('background-color', /^(?!rgba\(0, 0, 0, 0\))/);
    // Keyboard modality, so :focus-visible applies.
    await summary.focus();
    await summary.press('Shift+Tab');
    await summary.focus();
    await expect(summary).toHaveCSS('outline-style', 'solid');
    await expect(summary).not.toHaveCSS('outline-width', '0px');
    const [outline, ground] = await summary.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.outlineColor, style.backgroundColor];
    });
    expect(outline).not.toBe(ground);
  });
