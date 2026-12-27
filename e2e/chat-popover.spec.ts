import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test.describe('bx-chat-popover on a phone (B-102)', () => {
  test('a tap on Close closes the panel over the round button; none shows from 480 px on', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await openTheme(page, 'base', 'chat-inline-and-in-a-floating-popover');
    for (const [box, name, close] of [
      ['chat-popover-base', 'Chat with the assistant', 'Close'],
      ['chat-inset-base', "Chatta con l'assistente", 'Chiudi'],
    ] as const) {
      const demo = page.getByTestId(box);
      const fab = demo.getByRole('button', { name });
      const panel = demo.getByRole('dialog', { name });
      await fab.tap();
      await expect(panel.getByRole('textbox')).toBeFocused();
      const button = panel.getByRole('button', { name: close, exact: true });
      const size = (await button.boundingBox())!;
      expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);
      // A long chat scrolls under it: it stays in reach.
      await panel.evaluate((el) => {
        const long = document.createElement('p');
        long.style.blockSize = '2000px';
        el.append(long);
        // The sample's box is lower than a phone and would cut a full sheet.
        el.style.maxBlockSize = '300px';
        el.scrollTop = el.scrollHeight;
      });
      await expect(button).toBeInViewport({ ratio: 1 });
      // No text shows above its row: that starts at the sheet's top edge, inside the border.
      const gap = await panel.evaluate((el) => {
        const row = el.querySelector('.bx-chat-close-row')!.getBoundingClientRect();
        return row.top - el.getBoundingClientRect().top - el.clientTop;
      });
      expect(Math.abs(gap)).toBeLessThanOrEqual(0.5);
      await button.tap();
      await expect(panel).toHaveCount(0);
      await expect(fab).toBeFocused();
    }

    await page.setViewportSize({ width: 480, height: 844 });
    const demo = page.getByTestId('chat-popover-base');
    await demo.getByRole('button', { name: 'Chat with the assistant' }).tap();
    await expect(demo.getByRole('dialog')).toBeVisible();
    await expect(demo.getByRole('button', { name: 'Close', exact: true })).toHaveCount(0);
    await context.close();
  });

  for (const theme of LAYOUT_THEMES)
    test(`axe on the open sheet in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openTheme(page, theme, 'chat-inline-and-in-a-floating-popover');
      const demo = page.getByTestId(`chat-popover-${theme}`);
      await demo.getByRole('button', { name: 'Chat with the assistant' }).click();
      await expect(demo.getByRole('button', { name: 'Close', exact: true })).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include(`[data-testid="chat-popover-${theme}"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
});
