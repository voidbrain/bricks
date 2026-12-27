import { expect, type Page } from '@playwright/test';

/**
 * B-084-T02: opens the catalogue with one theme's section alone (`variant`: the variant preview alone), a fraction of
 * the whole page's elements, so its load, each click and each axe pass cost that fraction on CI. A test in
 * catalogue.spec.ts that opens its themes this way carries @one-theme in its title. A test that checks every theme
 * opens each in turn, or is one test per theme when it runs axe; going through the themes on the whole page is refused
 * (B-084-T22, tools/theme-loops.mjs).
 *
 * B-084-T29: `only` draws nothing but the named sample sections (`cat-<name>-section`, commas between): a page of some
 * tens of elements instead of thousands. Name it in every test of one component, in catalogue.spec.ts too; the tests
 * there of the page as a whole leave it out (B-084-T30 lists them).
 */
export async function openTheme(page: Page, theme: string, only?: string): Promise<void> {
  await page.goto(`/?theme=${theme}${only ? `&only=${only}` : ''}`);
  const variant = theme === 'variant';
  await expect(page.locator('section.theme')).toHaveCount(variant ? 0 : 1);
  await expect(
    page.locator(
      variant ? '[data-testid="variant-preview"]' : `section.theme[data-bx-theme="${theme}"]`,
    ),
  ).toHaveCount(1);
  // A name that is no section's would leave an empty page, on which "nothing is wrong" passes.
  // The code view's section is a button until it is pressed (F-006-T11).
  for (const name of only?.split(',') ?? [])
    await expect(
      name === 'code-view'
        ? page.getByRole('button', { name: /Load the code view/ })
        : page.locator(`cat-${name}-section`),
    ).toHaveCount(1, { timeout: 30_000 });
}

/**
 * Until the last deferred sample of a page opened with `openTheme` stands (B-100-T01): for a check of the whole page,
 * such as "no control is light" or "nothing overflows", which a page still drawing passes unseen.
 */
export async function allDrawn(page: Page): Promise<void> {
  // WebKit on a busy CI runner needs more than the default 5 s for the whole page.
  await expect(page.locator('cat-status-card-in-the-pages-words-section')).toHaveCount(1, {
    timeout: 30_000,
  });
}
