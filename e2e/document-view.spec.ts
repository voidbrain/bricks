import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openTheme } from './open-theme';

// F-109-T01: a document as a page; one theme at a time (e2e/open-theme.ts).
for (const theme of ['base', 'eva', 'simple', 'plain'])
  test(`a document's text scrolls in itself, its links go to the host, its page is shut in; axe, in ${theme} (F-109-T01) @one-theme`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'document-view');
    const at = `section[data-bx-theme="${theme}"]`;
    const text = page.locator(`${at} [data-testid="document-text"]`);
    await text.scrollIntoViewIfNeeded();
    await text.getByRole('link', { name: 'The notes' }).click();
    await expect(page.locator(`${at} [data-testid="document-link"]`)).toHaveText('notes.md');
    await text.getByRole('link', { name: 'The last part' }).press('Enter');
    await expect(text.getByRole('heading', { name: 'The last part' })).toBeInViewport();
    expect(await text.getByRole('document').evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    const frame = page.frameLocator(`${at} [data-testid="document-page"] iframe`);
    await expect(frame.locator('#says')).toHaveText(
      'It runs, and the page around it is closed to it',
    );
    const axe = await new AxeBuilder({ page })
      .include(`${at} [data-testid="document-text"]`)
      .include(`${at} [data-testid="document-picture"]`)
      .analyze();
    expect(axe.violations).toEqual([]);
  });
