import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { MODES, THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

/** Axe on one part of the variant preview, best practices included. */
async function axe(page: Page, selector: string): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(`[data-testid="variant-preview"] ${selector}`)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

test.describe('the error lines of bx-model-viewer and bx-code-view (F-043-T06)', () => {
  for (const theme of THEMES) {
    test(`bx-model-viewer: English and Italian, axe in ${theme}, light and dark`, async ({
      page,
    }) => {
      await openTheme(page, 'variant', 'model-viewer');
      await page.selectOption('#variant-theme', theme);
      const demo = page.locator('[data-testid="variant-preview"] [data-testid="model-viewer"]');
      const italian = demo.getByTestId('model-viewer-italian');
      for (const mode of MODES) {
        await page.selectOption('#variant-mode', mode);
        await expect(demo.locator('bx-model-viewer').nth(1).getByRole('alert')).toContainText(
          'broken.glb: cannot read it as GLB',
        );
        await expect(italian.getByRole('alert')).toHaveText(
          'rotta.stl: impossibile leggerlo come STL (nessuna geometria)',
        );
        await expect(italian.getByRole('button', { name: 'Vista iniziale' })).toBeVisible();
        expect(await axe(page, '[data-testid="model-viewer"]'), `${theme} ${mode}`).toEqual([]);
      }
    });

    test(`bx-code-view: English and Italian, axe in ${theme}, light and dark`, async ({ page }) => {
      // Monaco fails to load: the view's look for its stylesheet, a part of that load, throws.
      await page.addInitScript(() => {
        const find = Document.prototype.querySelector;
        Document.prototype.querySelector = function (this: Document, selector: string) {
          if (selector.includes('monaco-editor.css')) throw new Error('offline');
          return find.call(this, selector);
        } as typeof find;
      });
      await openTheme(page, 'variant', 'code-view');
      await page.selectOption('#variant-theme', theme);
      const preview = page.locator('[data-testid="variant-preview"]');
      await preview.getByRole('button', { name: /Load the code view/ }).click();
      const demo = preview.locator('[data-testid="code-view"]');
      for (const mode of MODES) {
        await page.selectOption('#variant-mode', mode);
        await expect(demo.locator('bx-code-view').first().getByRole('alert')).toHaveText(
          'The code view could not load (offline).',
        );
        await expect(demo.getByTestId('code-view-italian').getByRole('alert')).toHaveText(
          'Impossibile caricare la vista del codice (offline).',
        );
        expect(await axe(page, '[data-testid="code-view"]'), `${theme} ${mode}`).toEqual([]);
      }
    });
  }
});
