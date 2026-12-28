import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { MODES } from '../projects/bricks/themes/themes';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** Axe on one sample only: section-wide runs are slow under load (B-036). */
async function axe(page: Page, selector: string): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(selector)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

/** Opens the wiring list, so axe also checks its forms. */
async function openList(demo: Locator): Promise<void> {
  await demo.locator('.bx-wiring-board-wiring-panel details > summary').click();
  await expect(demo.locator('.bx-wiring-board-wiring-panel details')).toHaveAttribute('open', '');
}

test.describe('bx-wiring-board (F-043-T03)', () => {
  test('pads and wires work by keyboard and the wiring list works without the board', async ({
    page,
  }) => {
    await openTheme(page, 'base', 'wiring-board');
    const demo = page.locator('section[data-bx-theme="base"] [data-testid="wiring-board"]');
    const event = demo.locator('p.hint');
    const wires = demo.locator('path.bx-wiring-board-wire');
    await expect(wires).toHaveCount(5);
    const pad = (name: string) => demo.getByRole('button', { name, exact: true });

    // A pad of the flight controller, then a free pad of the battery lead: Enter on each wires them.
    await pad('Pad VBAT of Flight controller, south').focus();
    await page.keyboard.press('Enter');
    await expect(pad('Pad VBAT of Flight controller, south')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // The + pad is wired already; a pad may take several wires.
    await pad('Pad + of Battery lead, north').focus();
    await page.keyboard.press('Enter');
    await expect(event).toHaveText('Last edit: connect');
    await expect(wires).toHaveCount(6);

    // A part moves by arrow keys and its wires follow.
    const before = await wires.first().getAttribute('d');
    await demo.getByRole('button', { name: 'Part: Flight controller, 4 pads' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(event).toHaveText('Last edit: move');
    expect(await wires.first().getAttribute('d')).not.toBe(before);

    await openList(demo);
    await demo.locator('select[name="pad-part"]').selectOption({ label: 'Battery lead' });
    await demo.locator('select[name="pad-side"]').selectOption({ label: 'west' });
    await demo.locator('input[name="pad-label"]').fill('SENSE');
    await demo.getByRole('button', { name: 'Add pad', exact: true }).click();
    await expect(event).toHaveText('Last edit: pad');
    await expect(pad('Pad SENSE of Battery lead, west')).toBeVisible();
    await demo
      .getByRole('button', { name: 'Remove wire Battery lead - → ESC 4-in-1 BAT-', exact: true })
      .click();
    await expect(event).toHaveText('Last edit: disconnect');
    await expect(wires).toHaveCount(5);

    // F-043-T04: a part is marked damaged from the list, in words too.
    await demo.locator('select[name="tone-of"]').selectOption({ label: 'Battery lead' });
    await demo.locator('select[name="tone"]').selectOption({ label: 'Damaged' });
    await demo.getByRole('button', { name: 'Set mark', exact: true }).click();
    await expect(event).toHaveText('Last edit: tone');
    await expect(
      demo.getByRole('button', { name: /^Part: Battery lead, .*, damaged$/ }),
    ).toBeVisible();
    await expect(demo.locator('.bx-wiring-board-tones')).toContainText('Damaged');
  });

  for (const theme of LAYOUT_THEMES)
    for (const mode of MODES)
      test(`axe passes on the wiring board, its list open, in ${theme}·${mode}`, async ({
        page,
      }) => {
        await openTheme(page, 'variant', 'wiring-board');
        const preview = page.locator('[data-testid="variant-preview"]');
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        await preview.evaluate((el) =>
          Promise.all(
            el
              .getAnimations({ subtree: true })
              .filter((a) => a instanceof CSSTransition)
              .map((a) => a.finished.catch(() => undefined)),
          ),
        );
        await openList(preview.locator('[data-testid="wiring-board"]'));
        expect(
          await axe(page, '[data-testid="variant-preview"] [data-testid="wiring-board"]'),
        ).toEqual([]);
      });
});
