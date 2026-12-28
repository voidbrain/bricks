import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { MODES, THEMES } from '../projects/bricks/themes/themes';
import { LAYOUT_THEMES } from './layout-themes';
import { openTheme } from './open-theme';

/** Opens the variant preview alone, and gives a drawing a page's width, as in a host. */
async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await openTheme(page, 'variant', 'wiring-board');
  const demo = page.locator(
    `[data-testid="variant-preview"] [data-testid="wiring-drawing-${width < 800 ? 'phone' : 'wide'}"]`,
  );
  await expect(demo.locator('.bx-wiring-board-pad')).toHaveCount(82);
  if (width >= 800)
    await demo.evaluate((el) => (el.style.cssText = 'inline-size: 1408px; max-inline-size: none'));
  await demo.scrollIntoViewIfNeeded();
  return demo;
}

/** As wide as a card on a 390 px page: the preview's own frame leaves less. */
const asOnPhone = (el: HTMLElement | SVGElement) => {
  el.style.cssText = 'inline-size: 358px';
};

test.describe('bx-wiring-board, a read-only drawing (F-090)', () => {
  for (const width of [1440, 390])
    test(`F-090-T01: names clear of pads, the drawing's own height, labels readable at ${width} px`, async ({
      page,
    }) => {
      const demo = await open(page, width);
      const sideways = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (width < 800) await demo.evaluate(asOnPhone);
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
      if (width < 800) expect(sideways).toBeLessThanOrEqual(0);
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

  test('F-090-T02: every kind has its own line, and it, the warning and its mark read at 3:1 or more in every theme and mode', async ({
    page,
  }) => {
    const demo = await open(page, 1440);
    const kinds = demo.locator('.bx-wiring-board-legend li');
    await expect(kinds).toHaveText([
      'Plus',
      'Ground',
      'Signal and data',
      'Motor phase',
      'Not sure',
    ]);
    for (const theme of THEMES)
      for (const mode of MODES) {
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        const preview = page.locator('[data-testid="variant-preview"]');
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        const seen = await preview.evaluate((el) => {
          const g = document.createElement('canvas').getContext('2d', {
            willReadFrequently: true,
          })!;
          const light = (colour: string) => {
            g.fillStyle = colour;
            g.fillRect(0, 0, 1, 1);
            const [r, gr, b] = [...g.getImageData(0, 0, 1, 1).data].map((v) => {
              const c = v / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r! + 0.7152 * gr! + 0.0722 * b!;
          };
          const ground = light(
            getComputedStyle(el.querySelector('.bx-wiring-board-board')!).backgroundColor,
          );
          const line = (n: Element) => {
            const s = getComputedStyle(n);
            const l = light(s.stroke);
            const ratio = (Math.max(l, ground) + 0.05) / (Math.min(l, ground) + 0.05);
            return { look: `${s.strokeDasharray} ${s.strokeWidth}`, ratio };
          };
          const wide = el.querySelector('[data-testid="wiring-drawing-wide"]')!;
          return {
            kinds: ['plus', 'ground', 'signal', 'motor', 'unsure'].map((k) =>
              line(wide.querySelector(`path[data-kind="${k}"]`)!),
            ),
            warning: line(el.querySelector('[data-testid="wiring-warning"] path[data-warning]')!),
          };
        });
        const about = `${theme} ${mode}: ${JSON.stringify(seen)}`;
        expect.soft(new Set(seen.kinds.map((k) => k.look)).size, about).toBe(5);
        for (const l of [...seen.kinds, seen.warning])
          expect.soft(l.ratio, about).toBeGreaterThanOrEqual(3);
      }
  });

  test('F-043-T04: each tone draws in its token with its own sign, clear of labels and warnings, in every theme and mode', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, 'variant', 'wiring-board');
    const preview = page.locator('[data-testid="variant-preview"]');
    const demo = preview.locator('[data-testid="wiring-tones"]');
    await expect(demo.locator('.bx-wiring-board-tones li')).toHaveCount(4);
    for (const theme of THEMES)
      for (const mode of MODES) {
        await page.selectOption('#variant-theme', theme);
        await page.selectOption('#variant-mode', mode);
        await expect(preview).toHaveAttribute('data-bx-theme', theme);
        await expect(preview).toHaveAttribute('data-bx-mode', mode);
        const seen = await demo.evaluate((el) => {
          const probe = el.appendChild(document.createElement('i'));
          const token = (name: string) => {
            probe.style.color = `var(--bx-${name})`;
            return getComputedStyle(probe).color;
          };
          const marks = [
            ...el.querySelectorAll('.bx-wiring-board-tone-mark, .bx-wiring-board-pad[data-tone]'),
          ];
          const wrong = marks
            .filter(
              (m) =>
                getComputedStyle(m.querySelector('circle')!).fill !==
                token(m.getAttribute('data-tone')!),
            )
            .map((m) => m.outerHTML);
          const signs = [...el.querySelectorAll('.bx-wiring-board-tone-sign')].map((s) =>
            s.textContent!.trim(),
          );
          probe.remove();
          const boxes = marks.map((m) => m.querySelector('circle')!.getBoundingClientRect());
          const others = [
            ...el.querySelectorAll(
              '.bx-wiring-board-pad-label, .bx-wiring-board-part-label, .bx-wiring-board-warning-mark',
            ),
          ].map((n) => n.getBoundingClientRect());
          const covered = boxes.filter((a) =>
            others.some(
              (b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
            ),
          ).length;
          return { marks: marks.length, wrong, signs, covered };
        });
        expect.soft(seen, `${theme} ${mode}`).toEqual({
          marks: 12,
          wrong: [],
          signs: ['✓', '?', '×', 'i'],
          covered: 0,
        });
      }
  });

  for (const width of [1440, 390])
    test(`F-090-T03: every wire keeps its own lane, clear of parts and labels, at ${width} px`, async ({
      page,
    }) => {
      const demo = await open(page, width);
      if (width < 800) await demo.evaluate(asOnPhone);
      const seen = await demo.evaluate((el) => {
        const svg = el.querySelector<SVGSVGElement>('svg.bx-wiring-board-board')!;
        const m = svg.getScreenCTM()!;
        const wires = [...svg.querySelectorAll<SVGPathElement>('path.bx-wiring-board-wire')].map(
          (path) => {
            const length = path.getTotalLength();
            const count = Math.ceil(length / 2);
            return {
              id: path.dataset['wireId']!,
              points: Array.from({ length: count + 1 }, (_, n) => {
                const p = path.getPointAtLength((length * n) / count).matrixTransform(m);
                return [p.x, p.y] as const;
              }),
            };
          },
        );
        const boxes = (selector: string) =>
          [...svg.querySelectorAll(selector)].map((n) => n.getBoundingClientRect());
        const hits = (over: DOMRect[], inset: number) =>
          wires.filter((w) =>
            w.points.some(([x, y]) =>
              over.some(
                (b) =>
                  x > b.left + inset &&
                  x < b.right - inset &&
                  y > b.top + inset &&
                  y < b.bottom - inset,
              ),
            ),
          ).length;
        let least = { room: Infinity, pair: '' };
        wires.forEach((a, n) =>
          wires.slice(n + 1).forEach((b) => {
            for (const [x, y] of a.points)
              for (const [u, v] of b.points) {
                const room = Math.hypot(x - u, y - v);
                if (room < least.room) least = { room, pair: `${a.id} and ${b.id}` };
              }
          }),
        );
        return {
          wires: wires.length,
          inParts: hits(boxes('.bx-wiring-board-item rect'), 2),
          onLabels: hits(boxes('.bx-wiring-board-pad-label'), 0),
          least,
        };
      });
      expect(seen.wires).toBe(41);
      expect(seen.inParts).toBe(0);
      expect(seen.onLabels).toBe(0);
      expect(seen.least.room, seen.least.pair).toBeGreaterThanOrEqual(5);
    });

  test('F-090-T03: a tap picks the nearest wire, a tap on it again lets go, a swipe picks nothing', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 800 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const demo = await open(page, 390);
    // The theme with the widest letters: there the words of a wire take two lines.
    await page.selectOption('#variant-theme', 'simple');
    const wire = demo.locator('path[data-wire-id="fc-esc-3"]');
    const said = demo.locator('.bx-wiring-board-picked');
    /** The middle of the lane, brought to the middle of the screen. */
    const middle = () =>
      wire.evaluate((el: SVGPathElement) => {
        const at = el.getPointAtLength(el.getTotalLength() / 2);
        const before = at.matrixTransform(el.getScreenCTM()!);
        scrollBy({ top: before.y - innerHeight / 2, behavior: 'instant' });
        const { x, y } = at.matrixTransform(el.getScreenCTM()!);
        return { x, y };
      });
    const lane = await middle();
    const board = demo.locator('.bx-wiring-board-board');
    const top = (await board.boundingBox())!.y;
    await page.touchscreen.tap(lane.x + 1, lane.y);
    await expect(said).toHaveText('Flight controller M1 to 4-in-1 ESC M1: signal and data');
    await expect(wire).toHaveAttribute('aria-pressed', 'true');
    const shown = (id: string) =>
      demo
        .locator(`path[data-wire-id="${id}"]`)
        .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(await shown('fc-esc-3')).toBe(1);
    expect(await shown('fc-esc-4')).toBeLessThan(0.5);
    // The words take the hint's place: the drawing stays where it was.
    expect((await board.boundingBox())!.y).toBeCloseTo(top, 0);
    const colours = await demo.evaluate((el) => [
      getComputedStyle(el.querySelector('path[data-wire-id="fc-esc-3"]')!).stroke,
      getComputedStyle(el.querySelector('[data-pad="fc p22"] circle')!).fill,
    ]);
    expect(colours[1]).toBe(colours[0]);
    await page.touchscreen.tap(lane.x + 1, lane.y);
    await expect(wire).toHaveAttribute('aria-pressed', 'false');

    // A pad picks its own wire.
    const pad = demo.locator('[data-pad="rx p3"] circle');
    await pad.scrollIntoViewIfNeeded();
    await pad.tap({ force: true });
    await expect(said).toHaveText('Receiver TX to Flight controller R1: signal and data');
    await pad.tap({ force: true });

    const start = await middle();
    const touch = await context.newCDPSession(page);
    const point = (y: number) => [{ x: start.x, y }];
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: point(start.y),
    });
    for (let d = 20; d <= 200; d += 20)
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: point(start.y - d),
      });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(demo.locator('[data-wire-id][aria-pressed="true"]')).toHaveCount(0);
    await context.close();
  });

  test('F-090-T03: zoomed in, the view follows the wire, part or pad the keyboard is on, and a press moves nothing', async ({
    page,
  }) => {
    /** Whether the focused thing is in the board's frame: whole; a wire, or what is larger than the frame, by its middle. */
    const inView = (board: Locator) =>
      board.evaluate((svg: SVGSVGElement) => {
        const at = document.activeElement!;
        if (!svg.contains(at) || at === svg) return 'the focus is not in the board';
        const f = svg.getBoundingClientRect();
        let b: { left: number; right: number; top: number; bottom: number };
        if (at instanceof SVGPathElement) {
          const p = at
            .getPointAtLength(at.getTotalLength() / 2)
            .matrixTransform(at.getScreenCTM()!);
          b = { left: p.x, right: p.x, top: p.y, bottom: p.y };
        } else b = (at.querySelector('rect, circle') ?? at).getBoundingClientRect();
        const within = (low: number, high: number, from: number, to: number) =>
          high - low > to - from
            ? (low + high) / 2 >= from && (low + high) / 2 <= to
            : low >= from - 1 && high <= to + 1;
        const seen =
          within(b.left, b.right, f.left, f.right) && within(b.top, b.bottom, f.top, f.bottom);
        return seen ? 'seen' : `${at.getAttribute('aria-label')} is out of view`;
      });
    const wide = await open(page, 1440);
    const drawing = wide.locator('svg.bx-wiring-board-board');
    for (let n = 0; n < 3; n++) await wide.getByRole('button', { name: 'Zoom in' }).click();
    await wide.getByRole('button', { name: 'Reset view' }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    for (let n = 0; n < 41; n++) {
      await expect.soft.poll(() => inView(drawing), { timeout: 2_000 }).toBe('seen');
      await page.keyboard.press('ArrowDown');
    }

    // On a board the owner edits, up and down too.
    const demo = page.locator('[data-testid="variant-preview"] [data-testid="wiring-board"]');
    const board = demo.locator('svg.bx-wiring-board-board');
    await demo.scrollIntoViewIfNeeded();
    for (let n = 0; n < 4; n++) await demo.getByRole('button', { name: 'Zoom in' }).click();
    await demo.getByRole('button', { name: 'Reset view' }).focus();
    await page.keyboard.press('Tab');
    const stops = await board.locator('[tabindex="0"]').count();
    expect(stops).toBeGreaterThan(5);
    for (let n = 0; n < stops; n++) {
      await page.keyboard.press('Tab');
      await expect.soft.poll(() => inView(board), { timeout: 2_000 }).toBe('seen');
    }

    // A press on what is in view moves nothing under the pointer.
    const view = await board.getAttribute('viewBox');
    const pad = await board.evaluate((svg) => {
      const f = svg.getBoundingClientRect();
      const c = [...svg.querySelectorAll('.bx-wiring-board-pad circle')]
        .map((n) => n.getBoundingClientRect())
        .find((b) => b.left > f.left && b.right < f.right && b.top > f.top && b.bottom < f.bottom)!;
      return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
    });
    await page.mouse.click(pad.x, pad.y);
    expect(await board.getAttribute('viewBox')).toBe(view);
  });

  test('F-090-T03: no wire runs through a name on parts with pads on top', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openTheme(page, 'variant', 'wiring-board');
    const demo = page.locator('[data-testid="variant-preview"] [data-testid="wiring-top-pads"]');
    await expect(demo.locator('.bx-wiring-board-part-label')).toHaveCount(4);
    for (const theme of LAYOUT_THEMES) {
      await page.selectOption('#variant-theme', theme);
      const hit = await demo.evaluate((el) => {
        const names = [...el.querySelectorAll('.bx-wiring-board-part-label')].map((n) => ({
          name: n.textContent!.trim(),
          b: n.getBoundingClientRect(),
        }));
        const m = el.querySelector<SVGSVGElement>('svg.bx-wiring-board-board')!.getScreenCTM()!;
        return [
          ...el.querySelectorAll<SVGPathElement>('path.bx-wiring-board-wire[data-wire-id]'),
        ].flatMap((path) => {
          const length = path.getTotalLength();
          const points = Array.from({ length: Math.ceil(length) + 1 }, (_, n) =>
            path.getPointAtLength(n).matrixTransform(m),
          );
          return names
            .filter(({ b }) =>
              points.some((p) => p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom),
            )
            .map(({ name }) => `${path.dataset['wireId']} through ${name}`);
        });
      });
      expect(hit, theme).toEqual([]);
    }
  });

  for (const theme of LAYOUT_THEMES)
    test(`axe passes on the drawing, wide and phone, and its marks (F-043-T04), in ${theme}, light and dark`, async ({
      page,
    }) => {
      await openTheme(page, 'variant', 'wiring-board');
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
          .include('[data-testid="variant-preview"] [data-testid="wiring-warning"]')
          .include('[data-testid="variant-preview"] [data-testid="wiring-tones"]')
          .analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes[0]!.target.join(' ')}`),
          mode,
        ).toEqual([]);
      }
    });
});
