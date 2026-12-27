import { expect, test } from '@playwright/test';
import { THEMES } from '../projects/bricks/themes/themes';
import { openTheme } from './open-theme';

test('B-108: a dragged window covers the windows under it, also their parts with a z-index, in every theme @one-theme', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const theme of THEMES) {
    await openTheme(page, theme, 'window-layout');
    const demo = page.locator(`section[data-bx-theme="${theme}"] [data-testid="window-layout"]`);
    await demo.scrollIntoViewIfNeeded();
    const win = (id: string) => demo.locator(`.bx-wl-window[data-window-id="${id}"]`);
    // A part like a terminal's text or an alert: it has a layer of its own.
    await win('notes')
      .locator('.bx-wl-body')
      .evaluate((body) => {
        const part = document.createElement('div');
        part.style.cssText = 'position: absolute; inset: 0; z-index: 10';
        body.append(part);
      });
    /** The window that shows at the middle of `id`'s box. */
    const shownAt = (id: string) =>
      win(id).evaluate((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return hit?.closest('.bx-wl-window')?.getAttribute('data-window-id');
      });
    /** Each window's layer: its z-index and whether it keeps its content's layers to itself. */
    const layers = () =>
      demo.locator('.bx-wl-window').evaluateAll((all) =>
        all.map((el) => {
          const { zIndex, isolation } = getComputedStyle(el);
          return `${el.getAttribute('data-window-id')} ${zIndex} ${isolation}`;
        }),
      );
    const atRest = await layers();
    expect(await shownAt('notes'), theme).toBe('notes');
    // Build is the first in the list, so without a layer of its own it would be the lowest.
    const [build, notes] = [
      (await win('build').boundingBox())!,
      (await win('notes').boundingBox())!,
    ];
    const [x, y] = [build.x + 40, build.y + 10];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + notes.x - build.x, y + notes.y - build.y, { steps: 4 });
    await expect.poll(() => shownAt('notes'), theme).toBe('build');
    expect(await layers(), theme).toContain('build 1 isolate');
    await page.mouse.up();
    // After the drop nothing overlaps, and every window is an equal again.
    await expect.poll(() => shownAt('notes'), theme).toBe('notes');
    // The layers go too, so a menu open in a window at rest shows above its neighbours.
    expect(
      atRest.every((l) => l.endsWith(' auto auto')),
      atRest.join(', '),
    ).toBe(true);
    expect(await layers(), theme).toEqual(atRest);
  }
});
