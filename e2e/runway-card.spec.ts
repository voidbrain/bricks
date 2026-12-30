import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

test('runway surface (F-021-T01): projects, blocks and idle ones in every theme, axe clean @one-theme', async ({
  page,
}) => {
  for (const theme of LAYOUT_THEMES) {
    await openTheme(page, theme, 'surfaces');
    const cards = page.locator(`section[data-bx-theme="${theme}"] bx-runway-card`);
    await expect(cards).toHaveCount(3);
    const card = cards.first();
    await expect(card.locator('.bx-runway-card-project')).toHaveCount(2);
    await expect(card.locator('.bx-runway-card-hours').first()).toHaveText('at least 6.5 h agent');
    await expect(card.locator('.bx-runway-card-idle')).toContainText('Docs');
    // F-006-T36: the second one says what has no estimate and which source failed; a block it can open is a button.
    const facts = cards.nth(1);
    await expect(facts.locator('.bx-runway-card-unestimated').first()).toBeVisible();
    await expect(facts.locator('.bx-runway-card-problems')).toBeVisible();
    await expect(facts.getByRole('button').first()).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include(`section[data-bx-theme="${theme}"] bx-runway-card`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(
      results.violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
      ),
      theme,
    ).toEqual([]);
  }
});
