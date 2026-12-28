import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

for (const theme of THEMES)
  test(`a picture on the board is drawn beside the cards, moves by keyboard and has no label editor; axe clean (F-080-T01) in ${theme}`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'surfaces');
    const section = page.locator(`section.theme[data-bx-theme="${theme}"]`);
    const board = section
      .locator('bx-board-card')
      .filter({ has: page.getByText(`Relay network (${theme})`, { exact: true }) })
      .first();
    const photo = board.locator('[data-board-id="photo"]');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveAccessibleName('Image: Photo of the garden bed');

    // The picture loads, and covers no card.
    const image = photo.locator('image');
    const href = await image.getAttribute('href');
    expect(
      await page.evaluate(
        (src) =>
          new Promise<number>((done) => {
            const i = new Image();
            i.onload = () => done(i.naturalWidth);
            i.onerror = () => done(0);
            i.src = src;
          }),
        href!,
      ),
    ).toBeGreaterThan(0);
    const place = (el: Element) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      return { left, right, top, bottom };
    };
    const p = await image.evaluate(place);
    for (const id of ['hub', 'garden', 'weather']) {
      const c = await board
        .locator(`[data-board-id="${id}"] :is(rect, ellipse)`)
        .first()
        .evaluate(place);
      const apart =
        p.left >= c.right || p.right <= c.left || p.top >= c.bottom || p.bottom <= c.top;
      expect(apart, id).toBe(true);
    }

    await photo.focus();
    const fields = await board.locator('input').count();
    await page.keyboard.press('Enter');
    expect(await board.locator('input').count()).toBe(fields);
    await page.keyboard.press('Shift+ArrowRight');
    await expect(image).toHaveAttribute('x', '530');

    const results = await new AxeBuilder({ page })
      .include(`section.theme[data-bx-theme="${theme}"] bx-board-card:has([data-board-id="photo"])`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

for (const theme of THEMES)
  test(`the owner takes a picture off the board with Delete, or with its button in the Connections list; axe clean (F-080-T02) in ${theme}`, async ({
    page,
  }) => {
    await openTheme(page, theme, 'surfaces');
    const card = (title: string) =>
      page
        .locator(`section.theme[data-bx-theme="${theme}"] bx-board-card`)
        .filter({ has: page.getByText(`${title} (${theme})`, { exact: true }) });

    const relay = card('Relay network');
    await relay.locator('[data-board-id="photo"]').focus();
    await page.keyboard.press('Delete');
    await expect(relay.locator('[data-board-id="photo"]')).toHaveCount(0);
    await expect(relay.locator('svg.bx-board-card-board')).toBeFocused();

    // In Italian, by a press on the button; the picture's arrow goes with it.
    const garden = card('Orto in primavera');
    await garden.locator('summary').click();
    const remove = garden.getByRole('button', { name: "Togli immagine: Foto dell'aiuola" });
    await expect(remove).toBeVisible();
    await expect(garden.locator('.bx-board-card-link')).toHaveCount(1);
    const results = await new AxeBuilder({ page })
      .include(`section.theme[data-bx-theme="${theme}"] bx-board-card:has([data-board-id="foto"])`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await remove.click();
    await expect(garden.locator('[data-board-id="foto"]')).toHaveCount(0);
    await expect(garden.locator('.bx-board-card-link')).toHaveCount(0);
    await expect(remove).toHaveCount(0);
    await expect(garden.locator('svg.bx-board-card-board')).toBeFocused();
  });
