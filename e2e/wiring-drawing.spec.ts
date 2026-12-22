import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { MODES } from '../projects/bricks/themes/themes';
import { LAYOUT_THEMES } from './layout-themes';

/** Opens the variant preview alone, and gives a drawing a page's width, as in a host. */
async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/?theme=variant');
  const demo = page.locator(
    `[data-testid="variant-preview"] [data-testid="wiring-drawing-${width < 800 ? 'phone' : 'wide'}"]`,
  );
  await expect(demo.locator('.bx-wiring-board-pad')).toHaveCount(82);
  if (width >= 800)
    await demo.evaluate((el) => (el.style.cssText = 'inline-size: 1408px; max-inline-size: none'));
  await demo.scrollIntoViewIfNeeded();
  return demo;
}

test.describe('bx-wiring-board, a read-only drawing (F-090)', () => {
  for (const width of [1440, 390])
    test(`F-090-T01: names clear of pads, the drawing's own height, labels readable at ${width} px`, async ({
      page,
    }) => {
      const demo = await open(page, width);
      const seen = await demo.evaluate((el) => {
        const svg = el.querySelector('svg.bx-wiring-board-board')!;
        const frame = svg.getBoundingClientRect();
        const boxes = (selector: string) =>
          [...svg.querySelectorAll(selector)].map((n) => n.getBoundingClientRect());
        const names = boxes('.bx-wiring-board-part-label');
        const pads = boxes('.bx-wiring-board-pad circle, .bx-wiring-board-pad-label');
        const parts = boxes('.bx-wiring-board-item rect');
        const meet = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const all = [...names, ...pads, ...parts];
        return {
          names: names.length,
          covered: names.filter((n) => [...pads, ...parts].some((p) => meet(n, p))).length,
          above: Math.round(Math.min(...all.map((b) => b.top)) - frame.top),
          below: Math.round(frame.bottom - Math.max(...all.map((b) => b.bottom))),
          sides: Math.round(
            Math.min(
              Math.min(...all.map((b) => b.left)) - frame.left,
              frame.right - Math.max(...all.map((b) => b.right)),
            ),
          ),
          label: Math.min(...boxes('.bx-wiring-board-pad-label').map((b) => b.height)),
          page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(seen.names).toBe(12);
      expect(seen.covered).toBe(0);
      // Neither cut nor padded.
      for (const room of [seen.above, seen.below]) {
        expect(room).toBeGreaterThanOrEqual(2);
        expect(room).toBeLessThan(24);
      }
      expect(seen.sides).toBeGreaterThanOrEqual(2);
      expect(seen.label).toBeGreaterThan(11);
      if (width < 800) expect(seen.page).toBeLessThanOrEqual(0);
    });

  test('F-090-T01: a finger on a read-only drawing scrolls the page; an editable board keeps its own drag', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const demo = await open(page, 390);
    const swipe = async (at: string) => {
      const board = page.locator(`[data-testid="variant-preview"] ${at} svg.bx-wiring-board-board`);
      await board.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      const box = (await board.boundingBox())!;
      const before = await page.evaluate(() => scrollY);
      const touch = await context.newCDPSession(page);
      const point = (y: number) => [{ x: box.x + box.width / 2, y: box.y + y }];
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(300) });
      for (let y = 280; y >= 60; y -= 20)
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(y) });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      return (await page.evaluate(() => scrollY)) - before;
    };
    await expect(demo).toBeVisible();
    expect(await swipe('[data-testid="wiring-board"]')).toBe(0);
    expect(await swipe('[data-testid="wiring-drawing-phone"]')).toBeGreaterThan(100);
    await context.close();
  });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes on the drawing, wide and phone, in ${theme}, light and dark`, async ({
      page,
    }) => {
      await page.goto('/?theme=variant');
      await page.selectOption('#variant-theme', theme);
      for (const mode of MODES) {
        await page.selectOption('#variant-mode', mode);
        await expect(page.locator('[data-testid="variant-preview"]')).toHaveAttribute(
          'data-bx-mode',
          mode,
        );
        const results = await new AxeBuilder({ page })
          .include('[data-testid="variant-preview"] [data-testid="wiring-drawing-wide"]')
          .include('[data-testid="variant-preview"] [data-testid="wiring-drawing-phone"]')
          .analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes[0]!.target.join(' ')}`),
          mode,
        ).toEqual([]);
      }
    });
});
