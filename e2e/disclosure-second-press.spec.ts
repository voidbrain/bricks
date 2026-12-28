import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

// B-143-T01: a press that comes before the component has drawn the one before it is not lost.
for (const { name, second } of [
  { name: 'inside the first toggle event', second: 'toggle' },
  { name: 'in the same turn', second: 'turn' },
] as const) {
  test(`a disclosure keeps a second press ${name}`, async ({ page }) => {
    await openTheme(page, 'plain', 'disclosure');
    const section = page.locator('section[data-bx-theme="plain"]');
    const disclosure = section.locator('[data-testid="disclosure"]');
    const details = disclosure.locator('details');
    const told = section.locator('[data-testid="disclosure-told"]');
    await expect(told).toHaveText('The brief is folded.');
    await disclosure.locator('summary').click();
    await expect(told).toHaveText('The brief is shown.');

    // The listener is added after the component's own, so it runs after it and before the drawing.
    await details.evaluate(async (element, when) => {
      const summary = element.querySelector('summary')!;
      if (when === 'toggle')
        element.addEventListener('toggle', () => summary.click(), { once: true });
      summary.click();
      if (when === 'turn') summary.click();
      // Long enough for every toggle event and drawing that follows.
      await new Promise((done) => setTimeout(done, 300));
    }, second);

    await expect(details).toHaveAttribute('open', '');
    await expect(told).toHaveText('The brief is shown.');

    await disclosure.locator('summary').click();
    await expect(details).not.toHaveAttribute('open', '');
    await expect(told).toHaveText('The brief is folded.');
  });
}
